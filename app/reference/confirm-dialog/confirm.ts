import { shallowReactive } from "vue";

export interface ConfirmDialogOptions {
  /** The question, about the thing by name, like "Delete Atlas?". */
  title: string;
  /** What happens if people say yes, in a sentence or two, like what will be lost. */
  description?: string;
  /** The button that says yes, named by what it does, like "Delete project". */
  confirmLabel: string;
  /** The button that changes nothing, like "Keep project". The Confirm Dialog's own is "Cancel". */
  cancelLabel?: string;
  /** For an action that destroys something. The yes button is drawn in the error color. */
  destructive?: boolean;
  /** The action. The question stays open until it's done, and shows an error when it throws or rejects. */
  onConfirm?: () => unknown;
  /** What to say when `onConfirm` fails: text, or a function that takes the error. */
  errorMessage?: string | ((error: unknown) => string);
  /** Where focus goes when the control that asked is gone, like the next row's button. */
  returnFocus?: () => HTMLElement | null | undefined;
  /** Takes the question back, like when people leave the page it's about. The answer is then `false`. */
  signal?: AbortSignal;
}

/** Where a question was asked from, for focus to go back to. */
export interface Asker {
  element: Element | null;
  /** What was around it, nearest first, for when it's gone. */
  around: Array<Element>;
}

export interface Question {
  options: ConfirmDialogOptions;
  asker: Asker;
  /** Its action is running. */
  busy: boolean;
  /** Its action failed, and people can try again. */
  failed: boolean;
  /** What `errorMessage` gave for the failure, or nothing. */
  error: string;
  /** Settles the promise that `confirmDialog()` gave. */
  answer: (yes: boolean) => void;
}

/** Every question that waits for an answer, in the order they show. It's outside any component, so anything can ask. */
export const questions = shallowReactive<Array<Question>>([]);

/** The Confirm Dialogs in the page. The first one shows the questions, and the next takes over when it leaves. */
export const hosts = shallowReactive<Array<HTMLElement>>([]);

// Safari doesn't focus a button that's clicked, so there, what asked is what people pressed last.
let lastPressed: Element | null = null;
// A question asked from inside a Confirm Dialog, or as one closes, was asked from where the last one was.
let lastShown: Question | null = null;

function notePress(event: Event) {
  lastPressed = (event.target as Element).closest("button, a[href], [tabindex]");
}

/** A Confirm Dialog says when it's in the page. Once the last one leaves, nobody can answer, so every question is a no. */
export function addHost(element: HTMLElement) {
  if (!hosts.length) {
    document.addEventListener("click", notePress, { capture: true });
  }
  hosts.push(element);
  return () => {
    hosts.splice(hosts.indexOf(element), 1);
    if (hosts.length) {
      return;
    }
    document.removeEventListener("click", notePress, { capture: true });
    lastPressed = null;
    lastShown = null;
    for (const question of questions.slice()) {
      withdraw(question);
    }
  };
}

/** A Confirm Dialog says which question it shows. */
export function questionShown(question: Question) {
  lastShown = question;
}

function findAsker(): Asker {
  const { activeElement, body } = document;
  const element = activeElement && activeElement !== body ? activeElement : lastPressed;
  if (lastShown && hosts.some((host) => host.contains(element))) {
    return lastShown.asker;
  }
  const around: Array<Element> = [];
  for (let el = element?.parentElement; el && el !== body; el = el.parentElement) {
    around.push(el);
  }
  return { element, around };
}

function close(question: Question) {
  const index = questions.indexOf(question);
  if (index !== -1) {
    questions.splice(index, 1);
  }
}

/** Closes the question with a no. An action that's running can't be taken back, so then the answer is how it ends. */
export function withdraw(question: Question) {
  close(question);
  if (!question.busy) {
    question.answer(false);
  }
}

/** People said no. It does nothing while the action runs, since a no would be untrue by then. */
export function decline(question: Question) {
  if (!question.busy) {
    withdraw(question);
  }
}

/** People said yes. The action runs once, and the question closes when it's done. */
export async function accept(question: Question) {
  if (question.busy) {
    return;
  }
  const { onConfirm, errorMessage } = question.options;
  if (onConfirm) {
    question.busy = true;
    question.failed = false;
    try {
      await onConfirm();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("[ConfirmDialog] onConfirm failed:", error);
      }
      question.busy = false;
      question.failed = true;
      question.error = messageFor(errorMessage, error);
      if (!questions.includes(question)) {
        // It was withdrawn as its action ran, so nobody can try again.
        question.answer(false);
      }
      return;
    }
    question.busy = false;
  }
  close(question);
  question.answer(true);
}

// A function that throws leaves the message to the Confirm Dialog's own words, so people still get one.
function messageFor(message: ConfirmDialogOptions["errorMessage"], error: unknown): string {
  if (typeof message !== "function") {
    return message ?? "";
  }
  try {
    return message(error);
  } catch (error_) {
    if (import.meta.env.DEV) {
      console.error("[ConfirmDialog] errorMessage failed:", error_);
    }
    return "";
  }
}

// Plain JavaScript doesn't check that they're there.
const isBlank = (text: string | undefined) => !text?.trim();

const VAGUE_LABEL = /^(yes|ok|okay)$/i;

function warn({ title, confirmLabel }: ConfirmDialogOptions) {
  if (isBlank(title)) {
    console.warn("[ConfirmDialog] has no title: give it one that asks the question, like “Delete Atlas?”.");
  }
  if (isBlank(confirmLabel)) {
    console.warn("[ConfirmDialog] has no confirmLabel: name the action, like “Delete project”.");
  }
  if (VAGUE_LABEL.test(confirmLabel?.trim())) {
    console.warn(`[ConfirmDialog] “${confirmLabel}” doesn't say what happens: name the action, like “Delete project”.`);
  }
}

/**
 * Asks a yes or no question, and gives `true` once people say yes and `onConfirm`, if any, is done.
 * Everything else is `false`: a no, `Escape`, a question that's withdrawn, a server, and a page with
 * no Confirm Dialog. It never rejects, so `if (await confirmDialog({ … }))` is safe as it is.
 */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  // A server has nobody to ask, and a question kept there would reach the next request.
  if (typeof document === "undefined") {
    return Promise.resolve(false);
  }
  if (import.meta.env.DEV) {
    warn(options);
  }
  if (!hosts.length) {
    if (import.meta.env.DEV) {
      console.warn("[ConfirmDialog] none is in the page, so nobody was asked and the answer is no: add one to your app's layout.");
    }
    return Promise.resolve(false);
  }
  const { signal } = options;
  if (signal?.aborted) {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    const onAbort = () => withdraw(question);
    const question: Question = shallowReactive({
      options,
      asker: findAsker(),
      busy: false,
      failed: false,
      error: "",
      answer(yes: boolean) {
        signal?.removeEventListener("abort", onAbort);
        resolve(yes);
      },
    });
    signal?.addEventListener("abort", onAbort);
    // One asked while an action runs goes ahead of it, since the action may be waiting for the
    // answer. Behind it, each would wait for the other for good.
    const running = questions.findIndex(({ busy }) => busy);
    questions.splice(running === -1 ? questions.length : running, 0, question);
  });
}
