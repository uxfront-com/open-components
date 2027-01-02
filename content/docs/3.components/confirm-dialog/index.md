---
title: Confirm Dialog
description: How to build a confirm dialog that asks before harm people can't undo, from one line of code, and only takes a clear yes for a yes.
seo:
  title: "Accessible Confirm Dialog - Guidelines"
navigation:
  title: Overview
  category: Overlays
---

Confirm dialogs ask people a yes or no question before something they can't undo, like deleting a project or sending an invoice. Until they say yes, nothing happens.

Most of the time, you don't need one. People press through a question they see every day, so it stops protecting them. If an action can be undone, do it at once and offer an Undo in a [Toast](/docs/components/toast/ux#toast-or-something-else). [Ask only when it matters](/docs/components/confirm-dialog/ux#ask-only-when-it-matters) says how to tell.

The questions that are left are easy to get wrong. Think of a quick `Enter` that deletes the project, a "Yes" and a "No" that nobody can match to the question, or a delete that fails after the dialog has already closed.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/confirm-dialog/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a confirm dialog looks, from its parts and its two buttons to a dangerous action, a busy one, one that failed and its tokens.
:::

:::card{to="/docs/components/confirm-dialog/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a confirm dialog behaves for every person and input, from when to ask and which words to use to slow actions and where focus goes afterwards.
:::

:::card{to="/docs/components/confirm-dialog/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Confirm Dialog, with one in the app's layout and one function that asks from anywhere and gives a yes or a no.
:::

:::card{to="/docs/components/confirm-dialog/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, answer and check a question, from its accessibility tree to its contract, its DOM and the tests that try to break it.
:::
::

## At a glance

The examples on these pages run on the Confirm Dialog from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can ask, answer and press `Escape` as you read. Each question opens inside its example's frame, which stands for the screen.

Inkline's Confirm Dialog has the standard's names for its options and props. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Confirm Dialog with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/confirm-dialog/ax#deterministic).

With Astro picked, the examples show their buttons and a closed dialog. Pressing a button does nothing, since Inkline's Astro preview runs no client code, and `@inkline/astro` has no `confirmDialog()`. The code for Astro shows [the page that asks](/docs/components/confirm-dialog/ux#ask-with-a-page-when-no-script-runs) instead, and that example looks the same in every framework. The playground shows React there.

The Confirm Dialog is built on the [Dialog](/docs/components/dialog). That page covers how a modal looks and behaves, and its rules hold here too. These pages cover asking from code: the answer, the queue, slow actions and lost focus.

The playground's question names its own no button and runs no action. Of the Confirm Dialog's props, `size` is the one you'll see change. On a narrow screen, its controls go under the example and the question opens further down, among them.

::inkline-example{example="confirm-dialog/ConfirmDialogPlayground" title="Confirm Dialog playground" controls :height="448"}
::

| Aspect    | Confirm Dialog |
| --------- | -------------- |
| Element   | A `<dialog>`, opened with `showModal()`. One sits in the app's layout, closed until something asks |
| Role      | `alertdialog` |
| Name      | The question's `title`, and its `description` with `aria-describedby` |
| Asking    | `await confirmDialog({ title, confirmLabel })`, from anywhere |
| Answer    | `true` once people say yes and the action is done, and `false` for everything else |
| Keyboard  | `Tab` moves between the two buttons, `Enter` and `Space` press one, and `Escape` answers no |
| Focus     | Starts on the button that changes nothing, and goes back to what asked, or to the nearest thing left around it |
| Slow      | The question stays open with a busy button, and shows an error if the action fails |
| Several   | One shows at a time, in the order they were asked |
| No script | A page of its own asks, with a form and a link back |
| Pattern   | [WAI-ARIA APG Alert and Message Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) |
| WCAG 2.2  | 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.2, 2.4.3, 2.4.6, 2.4.7, 2.5.8, 3.3.4, 4.1.2 and 4.1.3 |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A confirm dialog meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it. The [Dialog's rules](/docs/components/dialog#checklist) hold for it too, and we don't repeat them.

The scope says who meets a rule. **Component** rules are met by the Confirm Dialog, so they're the ones to check when you build or review one. **Usage** rules are met by the code that asks, like naming the button by what it does, so they're the ones to check when you review a screen.

**Both** rules need the two to work together. For example, the Confirm Dialog gives focus back, and only your page knows which row comes next.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. A few come from **WAI-ARIA**, the **APG** and **HTML**. The rest are our own **Open Components** rules, like an answer that never rejects.

A rule that asks for more than its criterion says **beyond** in its basis. WCAG is met by a question before every delete for example, and `confirm-dialog/undo-first` asks for Undo instead.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/confirm-dialog/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/confirm-dialog/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/confirm-dialog/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/confirm-dialog/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It has three files:

- `ConfirmDialog.vue` goes once in your app's layout, and shows the questions.
- `confirm.ts` has `confirmDialog()`, which you call from anywhere, and the list of questions that wait.
- `focus.ts` finds focus a place when what asked is gone.

It's drawn with the [Dialog](/docs/components/dialog#reference-implementation), the [Button](/docs/components/button#reference-implementation) and the [Alert](/docs/components/alert#reference-implementation), so copy those and the Button's `tokens.css` into your theme too.

The tests are in `ConfirmDialog.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. jsdom doesn't have `showModal()` or `close()`, so the tests stand in for them, at the top of the file.

::code-collapse
:::code-group
```vue [ConfirmDialog.vue]
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import Alert from "../alert/Alert.vue";
import Button from "../button/Button.vue";
import Dialog from "../dialog/Dialog.vue";
import type { DialogCloseReason } from "../dialog/Dialog.vue";
import { accept, addHost, decline, hosts, questions, questionShown, withdraw } from "./confirm";
import type { ConfirmDialogOptions, Question } from "./confirm";
import { dialogClosed, keepFocus } from "./focus";

export interface ConfirmDialogProps {
  /** The dialog's ID, which its title's and description's start with. */
  id?: string;
  /** The button that changes nothing, for a question that doesn't name its own. */
  cancelLabel?: string;
  /** What screen readers hear as an action starts. */
  busyLabel?: string;
  /** Shown when an action fails, for a question that doesn't bring its own message. */
  errorMessage?: string;
  /** How wide it gets, at most. */
  size?: "sm" | "md" | "lg";
}

const {
  id = "confirm-dialog",
  cancelLabel = "Cancel",
  busyLabel = "Working",
  errorMessage = "That didn't work. Try again.",
  size = "sm",
} = defineProps<ConfirmDialogProps>();

// Attributes go on the Dialog first, so a `title` or an `open` from outside can't replace the question's.
defineOptions({ inheritAttrs: false });

// Nobody meets these. The dialog is in the page from the start, closed, and its title and its button need a name.
const CLOSED: ConfirmDialogOptions = { title: "Question", confirmLabel: "Confirm" };

const dialog = useTemplateRef<InstanceType<typeof Dialog>>("dialog");
const element = () => dialog.value?.$el as HTMLDialogElement;

const open = ref(false);
// The question that shows, or the last one that did, so its text doesn't change as it closes.
const question = shallowRef<Question>();
const content = computed(() => question.value?.options ?? CLOSED);
const error = computed(() => (question.value?.failed ? question.value.error || errorMessage : ""));

// Only the first Confirm Dialog in the page shows questions.
const next = computed(() => (hosts[0] && hosts[0] === element() ? questions[0] : undefined));

// Whether a press began while the question showed. The second click of a double-click on the control
// that asked lands on a button here, and nobody has read the question by then. `detail` counts the
// clicks, and it's 0 from a keyboard.
let pressed = false;

// One question closes before the next one opens. In between, the code that asked runs, and focus finds
// its place, so the next one gives it back to the right thing.
let changing = false;
async function showNext() {
  if (changing) {
    return;
  }
  if (open.value && question.value && question.value !== next.value) {
    changing = true;
    open.value = false;
    await dialogClosed(element());
    void keepFocus(question.value);
    changing = false;
  }
  if (next.value) {
    pressed = false;
    question.value = next.value;
    open.value = true;
    questionShown(next.value);
  }
}
watch(next, showNext);

function onMousedown(event: MouseEvent) {
  pressed ||= event.detail <= 1;
}
// The key that asked, `Enter` on a button or `Escape` in a form, goes on repeating here as long as it's held
// down. Each repeat would answer no, land back on what asked and ask again. This listens in the capture
// phase, since the Dialog answers `Escape` on the same element and leaves one that's prevented alone.
function onKeydown(event: KeyboardEvent) {
  if (event.repeat && (event.key === "Enter" || event.key === "Escape")) {
    event.preventDefault();
  }
}
function answer(event: MouseEvent, how: (question: Question) => void) {
  if (question.value && open.value && (event.detail <= 1 || pressed)) {
    how(question.value);
  }
}

// `closed` means the browser has already closed it, like after a second back gesture on Android.
function onClose(reason: DialogCloseReason) {
  if (question.value && open.value) {
    (reason === "closed" ? withdraw : decline)(question.value);
  }
}

let leave: (() => void) | undefined;
onMounted(() => {
  leave = addHost(element());
});
onBeforeUnmount(() => {
  const el = element();
  leave?.();
  if (open.value && question.value && !hosts.length) {
    const last = question.value;
    void dialogClosed(el).then(() => keepFocus(last));
  }
});
</script>

<template>
  <Dialog
    v-bind="$attrs"
    :id="id"
    ref="dialog"
    class="confirm-dialog"
    role="alertdialog"
    :size="size"
    :open="open"
    :title="content.title"
    :description="content.description"
    :data-destructive="content.destructive ? '' : undefined"
    @mousedown.capture="onMousedown"
    @keydown.capture="onKeydown"
    @close="onClose"
  >
    <template v-if="error" #default>
      <Alert data-slot="error" type="error" announce="assertive">{{ error }}</Alert>
    </template>
    <template #actions>
      <Button
        data-slot="cancel"
        data-autofocus
        variant="outline"
        :label="content.cancelLabel || cancelLabel"
        @click="answer($event, decline)"
      />
      <Button
        data-slot="confirm"
        :color="content.destructive ? 'error' : 'primary'"
        :label="content.confirmLabel"
        :loading="question?.busy"
        :loading-label="busyLabel"
        @click="answer($event, accept)"
      />
    </template>
  </Dialog>
</template>

<style scoped>
/* The Dialog, the Buttons and the Alert draw the rest, so their variables tune this one too. */
@layer theme, base, components, utilities;

@layer components {
  /* A long word in a label, like a file's name, wraps before the button gets wider than the panel. */
  .confirm-dialog :deep([data-slot="actions"] > .button) {
    max-width: 100%;
    overflow-wrap: anywhere;
  }
}
</style>
```
```ts [confirm.ts]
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
```
```ts [focus.ts]
import type { Question } from "./confirm";

// The row that asked often leaves after the answer, in the code that waited for it, so this looks again for a while.
const WATCH = 1000;

// Where focus went last when its asker was gone, so a question asked right after can still choose its own place.
let stoodIn: Element | null = null;

const nextFrame = () =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });

/** Resolves once the dialog has closed, given focus back and let the code that asked run. */
export async function dialogClosed(dialog: HTMLDialogElement) {
  while (dialog.isConnected && dialog.open) {
    await nextFrame();
  }
  await nextFrame();
}

/**
 * Keeps focus from falling to the top of the page after a question. The Dialog gives it back to what
 * asked. When that's gone, or goes within a second, it moves to what `returnFocus` gives, or the
 * nearest thing left around it. It stops as soon as people press or type, since focus is then theirs.
 */
export async function keepFocus(question: Question) {
  const moved = new AbortController();
  for (const type of ["pointerdown", "keydown"]) {
    document.addEventListener(type, () => moved.abort(), { capture: true, signal: moved.signal });
  }
  const { element } = question.asker;
  for (const until = performance.now() + WATCH; performance.now() < until && !moved.signal.aborted; await nextFrame()) {
    const { activeElement, body } = document;
    if (element && activeElement === element) {
      continue;
    }
    // Chrome leaves focus on the button people pressed for a frame after the dialog hides it.
    const hidden = activeElement?.closest("dialog:not([open])");
    const lost = !activeElement || activeElement === body || activeElement === stoodIn || hidden;
    if (!lost) {
      break;
    }
    // Safari's Dialog had nothing to give focus back to, so what asked may still be there to take it.
    if (!takesFocus(element)) {
      standIn(question);
      break;
    }
  }
  moved.abort();
}

function standIn({ options, asker }: Question) {
  const chosen = chosenPlace(options.returnFocus);
  if (takesFocus(chosen)) {
    stoodIn = chosen;
    return;
  }
  // These hold what asked, which people could see, so the page stays where it was.
  const places = [...asker.around, document.querySelector("main"), document.querySelector("h1")];
  stoodIn = places.find((place) => takesFocus(place, { preventScroll: true })) ?? null;
}

function chosenPlace(returnFocus: Question["options"]["returnFocus"]): Element | null {
  try {
    return returnFocus?.() ?? null;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error("[ConfirmDialog] returnFocus failed:", error);
    }
    return null;
  }
}

/**
 * Focuses an element, and says whether it worked. One that has left the page or doesn't show takes no
 * focus. One that people can't tab to, like a list, gets a `tabindex` until focus moves on.
 */
function takesFocus(element: Element | null, options?: FocusOptions): boolean {
  const target = element as HTMLElement | null;
  if (!target?.isConnected) {
    return false;
  }
  target.focus(options);
  if (document.activeElement === target) {
    return true;
  }
  if (target.hasAttribute("tabindex")) {
    return false;
  }
  target.setAttribute("tabindex", "-1");
  target.focus(options);
  if (document.activeElement !== target) {
    target.removeAttribute("tabindex");
    return false;
  }
  target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  return true;
}
```
```ts [ConfirmDialog.test.ts]
import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Dialog from "../dialog/Dialog.vue";
import { confirmDialog, hosts, questions } from "./confirm";
import type { ConfirmDialogOptions } from "./confirm";
import ConfirmDialog from "./ConfirmDialog.vue";

// jsdom has <dialog> and its `open`, but not showModal() or close(), so these stand in for
// them. Like the browser's, close() hides the dialog at once and fires `close` a little later.
// They can't put it in the top layer, make the page inert or hide a closed dialog's buttons
// from focus, so check those in a browser.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    queueMicrotask(() => this.dispatchEvent(new Event("close")));
  };
});

let warn: ReturnType<typeof vi.spyOn>;
let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(questions).toHaveLength(0);
  vi.restoreAllMocks();
});

const DELETE = {
  title: "Delete Atlas?",
  description: "This deletes the project and its 12 files. You can't undo it.",
  confirmLabel: "Delete project",
  cancelLabel: "Keep project",
  destructive: true,
} satisfies ConfirmDialogOptions;

const ask = (options: Partial<ConfirmDialogOptions> = {}) => confirmDialog({ ...DELETE, ...options });
const asked = (name: string | RegExp = "Delete Atlas?") => screen.findByRole("alertdialog", { name });
const noQuestion = () => waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
const yes = (name = "Delete project") => screen.getByRole("button", { name });
const no = (name = "Keep project") => screen.getByRole("button", { name });
const pause = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/** What a promise gave, or "waiting" when it hasn't yet. */
const soFar = (answer: Promise<boolean>) => Promise.race([answer, pause(30).then(() => "waiting")]);

/** An action that ends when the test says so. */
function slowAction() {
  const { promise, resolve, reject } = Promise.withResolvers<void>();
  return { run: vi.fn(() => promise), works: () => resolve(), fails: (error: unknown = new Error("503")) => reject(error) };
}

const layout = (props: Record<string, unknown> = {}) => render(ConfirmDialog, { props });

/** A list of files, each with a Delete button, above the Confirm Dialog, the way you'd lay out an app. */
function files(remove: (name: string, drop: () => void) => unknown) {
  const names = reactive(["a.txt", "b.txt", "c.txt"]);
  const drop = (name: string) => names.splice(names.indexOf(name), 1);
  render({
    render: () => [
      h("main", [
        h("ul", { "aria-label": "Files" }, names.map((name) =>
          h("li", { key: name }, [
            h("button", { type: "button", onClick: () => remove(name, () => drop(name)) }, `Delete ${name}`),
          ]),
        )),
      ]),
      h(ConfirmDialog),
    ],
  });
  return { names, drop };
}
const fileButton = (name: string) => screen.getByRole("button", { name: `Delete ${name}` });

describe("ConfirmDialog", () => {
  describe("confirm-dialog/one-call", () => {
    it("asks from anywhere with one call, and gives a promise of the answer", async () => {
      const user = userEvent.setup();
      layout();

      const answer = ask();
      expect(answer).toBeInstanceOf(Promise);
      const dialog = await asked();
      expect(dialog).toHaveAttribute("open");
      await user.click(yes());
      expect(await answer).toBe(true);
      await noQuestion();
    });
  });

  describe("confirm-dialog/only-yes-is-true", () => {
    it("is true for the yes button, and false for the no button and Escape", async () => {
      const user = userEvent.setup();
      layout();

      const ways: Array<[() => Promise<void>, boolean]> = [
        [() => user.click(yes()), true],
        [() => user.click(no()), false],
        [() => user.keyboard("{Escape}"), false],
      ];
      for (const [act, expected] of ways) {
        const answer = ask();
        await asked();
        await act();
        expect(await answer).toBe(expected);
        await noQuestion();
      }
    });

    it("is false when the browser closes it", async () => {
      layout();
      const answer = ask();
      (await asked() as HTMLDialogElement).close();
      expect(await answer).toBe(false);
      await noQuestion();
    });

    it("is true only once the action is done, and never rejects", async () => {
      const user = userEvent.setup();
      layout();
      const action = slowAction();
      const answer = ask({ onConfirm: action.run });
      await asked();
      await user.click(yes());
      expect(await soFar(answer)).toBe("waiting");
      action.works();
      expect(await answer).toBe(true);
      await noQuestion();

      const failing = ask({ onConfirm: () => { throw new Error("at once"); } });
      await asked();
      await user.click(yes());
      expect(await soFar(failing)).toBe("waiting");
      await user.keyboard("{Escape}");
      expect(await failing).toBe(false);
      await noQuestion();
    });
  });

  describe("confirm-dialog/way-out", () => {
    it("answers no with Escape after a failure too", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
      await asked();
      await user.click(yes());
      await screen.findByRole("alert");
      await user.keyboard("{Escape}");
      expect(await answer).toBe(false);
    });
  });

  describe("confirm-dialog/backdrop-waits", () => {
    it("still waits after a press on the backdrop", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask();
      const dialog = await asked();
      dialog.getBoundingClientRect = () => new DOMRect(100, 100, 400, 300);
      await fireEvent.mouseDown(dialog, { clientX: 2, clientY: 2, detail: 1 });
      await fireEvent.click(dialog, { clientX: 2, clientY: 2, detail: 1 });
      expect(await soFar(answer)).toBe("waiting");
      expect(dialog).toHaveAttribute("open");
      await user.click(no());
    });
  });

  describe("confirm-dialog/safe-focus", () => {
    it.each([true, false])("starts on the button that changes nothing, with destructive %s", async (destructive) => {
      const user = userEvent.setup();
      layout();
      const onConfirm = vi.fn();
      const answer = ask({ destructive, onConfirm });
      await asked();
      expect(no()).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(await answer).toBe(false);
      expect(onConfirm).not.toHaveBeenCalled();
    });
  });

  describe("confirm-dialog/no-stray-press", () => {
    it("ignores the second click of a double-click that began before it opened", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask();
      await asked();
      for (const button of [yes(), no()]) {
        await fireEvent.mouseDown(button, { detail: 2 });
        await fireEvent.click(button, { detail: 2 });
      }
      expect(await soFar(answer)).toBe("waiting");
      // A double-click that began here counts, since people meant this button.
      await user.dblClick(yes());
      expect(await answer).toBe(true);
    });

    it.each(["Enter", "Escape"])("ignores %s when it's still held down from what asked, and takes the next one", async (key) => {
      const user = userEvent.setup();
      layout();
      const answer = ask();
      await asked();
      const held = new KeyboardEvent("keydown", { key, repeat: true, bubbles: true, cancelable: true });
      no().dispatchEvent(held);
      expect(held.defaultPrevented).toBe(true);
      expect(await soFar(answer)).toBe("waiting");
      await user.keyboard(`{${key}}`);
      expect(await answer).toBe(false);
    });

    it("ignores it for the next question in line too", async () => {
      layout();
      const first = ask();
      const second = ask({ title: "Delete Borealis?" });
      await asked();
      await fireEvent.mouseDown(yes(), { detail: 1 });
      await fireEvent.click(yes(), { detail: 1 });
      expect(await first).toBe(true);
      await asked("Delete Borealis?");
      await fireEvent.mouseDown(yes(), { detail: 2 });
      await fireEvent.click(yes(), { detail: 2 });
      expect(await soFar(second)).toBe("waiting");
      await fireEvent.click(no());
      expect(await second).toBe(false);
    });
  });

  describe("confirm-dialog/runs-once", () => {
    it("runs the action once, and no button or key does anything until it ends", async () => {
      const user = userEvent.setup();
      layout();
      const action = slowAction();
      const answer = ask({ onConfirm: action.run });
      const dialog = await asked();
      yes().focus();
      await user.keyboard("{Enter}{Enter}");
      await user.click(yes());
      await user.click(no());
      await user.keyboard("{Escape}");
      expect(action.run).toHaveBeenCalledTimes(1);
      expect(dialog).toHaveAttribute("open");
      expect(await soFar(answer)).toBe("waiting");
      action.works();
      expect(await answer).toBe(true);
    });

    it("runs it once for two presses that come before the button is drawn busy", async () => {
      layout();
      const action = slowAction();
      const answer = ask({ onConfirm: action.run });
      await asked();
      const button = yes();
      button.click();
      button.click();
      expect(action.run).toHaveBeenCalledTimes(1);
      action.works();
      expect(await answer).toBe(true);
    });
  });

  describe("confirm-dialog/says-busy", () => {
    it("shows and says that it's busy, and keeps the button's focus and name", async () => {
      const user = userEvent.setup();
      layout({ busyLabel: "Einen Moment" });
      const action = slowAction();
      const answer = ask({ onConfirm: action.run });
      const dialog = await asked();
      await user.click(yes());
      expect(yes()).toHaveFocus();
      expect(yes()).toHaveAttribute("aria-disabled", "true");
      expect(yes()).toHaveAttribute("data-loading");
      await waitFor(() => expect(within(dialog).getByRole("status")).toHaveTextContent("Einen Moment"));
      action.works();
      await answer;
    });
  });

  describe("confirm-dialog/error-in-place", () => {
    it("shows a failure in the question, where people can try again", async () => {
      const user = userEvent.setup();
      layout();
      const onConfirm = vi.fn(() => Promise.resolve()).mockRejectedValueOnce(new Error("503"));
      const answer = ask({ onConfirm });
      const dialog = await asked();
      await user.click(yes());
      expect(await within(dialog).findByRole("alert")).toHaveTextContent("Error: That didn't work. Try again.");
      expect(yes()).toHaveFocus();
      expect(yes()).not.toHaveAttribute("aria-disabled");
      expect(logged).toHaveBeenCalledWith("[ConfirmDialog] onConfirm failed:", expect.any(Error));

      await user.keyboard("{Enter}");
      expect(await answer).toBe(true);
      expect(onConfirm).toHaveBeenCalledTimes(2);
    });

    it("shows the question's own message, or its Confirm Dialog's when that gives nothing", async () => {
      const user = userEvent.setup();
      layout({ errorMessage: "Das hat nicht geklappt." });
      const messages: Array<[ConfirmDialogOptions["errorMessage"], string]> = [
        ["Atlas is still here.", "Atlas is still here."],
        [(error) => `Atlas is still here (${(error as Error).message}).`, "Atlas is still here (503)."],
        [() => "", "Das hat nicht geklappt."],
        [() => { throw new Error("no message"); }, "Das hat nicht geklappt."],
        [undefined, "Das hat nicht geklappt."],
      ];
      for (const [errorMessage, expected] of messages) {
        const answer = ask({ errorMessage, onConfirm: () => Promise.reject(new Error("503")) });
        await asked();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        await user.click(yes());
        expect(await screen.findByRole("alert")).toHaveTextContent(expected);
        await user.click(no());
        expect(await answer).toBe(false);
        await noQuestion();
      }
    });

    it("announces a second failure too, with a new alert", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
      await asked();
      await user.click(yes());
      const first = await screen.findByRole("alert");
      await user.click(yes());
      await waitFor(() => expect(first).not.toBeInTheDocument());
      expect(await screen.findByRole("alert")).not.toBe(first);
      await user.keyboard("{Escape}");
      await answer;
    });
  });

  describe("confirm-dialog/error-look", () => {
    it("draws an icon beside the words", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
      const dialog = await asked();
      await user.click(yes());
      const alert = await screen.findByRole("alert");
      const error = dialog.querySelector('[data-slot="error"]');
      expect(error).toContainElement(alert);
      expect(error?.querySelector('svg[data-slot="icon"]')).toBeInTheDocument();
      expect(alert).toHaveTextContent(/^Error:/);
      await user.click(no());
      await answer;
    });
  });

  describe("confirm-dialog/destructive-look", () => {
    it("draws the yes button in the error color, with its words saying what goes", async () => {
      const user = userEvent.setup();
      layout();
      for (const [destructive, color] of [[true, "error"], [false, "primary"]] as const) {
        const answer = ask({ destructive });
        await asked();
        expect(yes()).toHaveAttribute("data-color", color);
        expect(yes()).toHaveTextContent("Delete project");
        await user.click(no());
        await answer;
        await noQuestion();
      }
    });
  });

  describe("confirm-dialog/target-size", () => {
    it("uses the md Button, 36px tall, for both answers", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask();
      await asked();
      for (const button of [yes(), no()]) {
        expect(button).toHaveClass("button");
        expect(button).toHaveAttribute("data-size", "md");
      }
      await user.click(no());
      await answer;
    });
  });

  describe("confirm-dialog/one-at-a-time", () => {
    it("shows questions one by one, in the order they were asked", async () => {
      const user = userEvent.setup();
      layout();
      const answers = ["A?", "B?", "C?"].map((title) => ask({ title }));
      for (const [index, title] of ["A?", "B?", "C?"].entries()) {
        await asked(title);
        expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
        expect(no()).toHaveFocus();
        await user.click(index === 1 ? no() : yes());
      }
      expect(await Promise.all(answers)).toEqual([true, false, true]);
    });

    it.each([true, false])("puts one asked inside onConfirm first, and comes back to the rest, for an answer of %s", async (first) => {
      const user = userEvent.setup();
      layout();
      let inner: unknown;
      const outer = ask({
        title: "Leave?",
        onConfirm: async () => {
          inner = await Promise.all([ask({ title: "Third?" }), ask({ title: "Discard?" })]);
        },
      });
      const last = ask({ title: "Last?" });
      await asked("Leave?");
      await user.click(yes());
      await asked("Third?");
      await user.click(first ? yes() : no());
      await asked("Discard?");
      await user.click(no());
      expect(await outer).toBe(true);
      expect(inner).toEqual([first, false]);
      await asked("Last?");
      await user.click(no());
      expect(await last).toBe(false);
    });

    it("shows the running question again, still busy or with its error, once the inner one is answered", async () => {
      const user = userEvent.setup();
      layout();
      const action = slowAction();
      const outer = ask({
        title: "Leave?",
        onConfirm: async () => {
          await ask({ title: "Discard?" });
          await action.run();
        },
      });
      await asked("Leave?");
      await user.click(yes());
      await asked("Discard?");
      await user.click(yes());
      await asked("Leave?");
      expect(yes()).toHaveAttribute("aria-disabled", "true");
      action.fails();
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      await user.click(no());
      expect(await outer).toBe(false);
    });

    it("shows a question once with two Confirm Dialogs, and the second takes over when the first leaves", async () => {
      const user = userEvent.setup();
      const one = layout({ id: "one" });
      layout({ id: "two" });
      const answer = ask();
      expect(await asked()).toHaveAttribute("id", "one");
      expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
      one.unmount();
      expect(await asked()).toHaveAttribute("id", "two");
      await user.click(yes());
      expect(await answer).toBe(true);
    });
  });

  describe("confirm-dialog/over-a-dialog", () => {
    it("opens on top of a Dialog, which stays open and gets focus back", async () => {
      const user = userEvent.setup();
      const open = ref(false);
      const onClose = async () => {
        open.value = !(await ask({ title: "Discard changes?", confirmLabel: "Discard changes", cancelLabel: "Keep editing" }));
      };
      render({
        render: () => [
          h(Dialog, { id: "rename", title: "Rename project", open: open.value, onClose }, { default: () => h("input", { "aria-label": "Name" }) }),
          h(ConfirmDialog),
        ],
      });
      open.value = true;
      await waitFor(() => expect(screen.getByLabelText("Name")).toHaveFocus());

      await user.keyboard("{Escape}");
      await asked("Discard changes?");
      await user.keyboard("{Escape}");
      await noQuestion();
      expect(screen.getByRole("dialog", { name: "Rename project" })).toBeInTheDocument();
      await waitFor(() => expect(screen.getByLabelText("Name")).toHaveFocus());

      await user.keyboard("{Escape}");
      await asked("Discard changes?");
      await user.click(yes("Discard changes"));
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Rename project" })).not.toBeInTheDocument());
    });
  });

  describe("confirm-dialog/always-answers", () => {
    it("answers no to every question when the last Confirm Dialog leaves", async () => {
      const { unmount } = layout();
      const open = ask({ title: "A?" });
      const waiting = ask({ title: "B?" });
      await asked("A?");
      unmount();
      expect(await Promise.all([open, waiting])).toEqual([false, false]);
      expect(hosts).toHaveLength(0);
    });

    it("answers no when signal withdraws it, open, waiting or before it's asked", async () => {
      layout();
      const controllers = [new AbortController(), new AbortController()];
      const [open, waiting] = controllers.map(({ signal }, index) => ask({ title: `Question ${index}?`, signal }));
      await asked("Question 0?");
      controllers[1]!.abort();
      expect(await waiting).toBe(false);
      controllers[0]!.abort();
      expect(await open).toBe(false);
      await noQuestion();
      expect(await ask({ signal: controllers[0]!.signal })).toBe(false);
    });

    it.each([["works", true], ["fails", false]] as const)("gives what really happened when it's withdrawn as its action runs, and that %s", async (end, expected) => {
      const user = userEvent.setup();
      layout();
      const action = slowAction();
      const controller = new AbortController();
      const answer = ask({ onConfirm: action.run, signal: controller.signal });
      await asked();
      await user.click(yes());
      controller.abort();
      await noQuestion();
      expect(await soFar(answer)).toBe("waiting");
      action[end]();
      expect(await answer).toBe(expected);
    });

    it("gives what really happened when the browser closes it as its action runs", async () => {
      layout();
      const action = slowAction();
      const answer = ask({ onConfirm: action.run });
      const next = ask({ title: "Delete Borealis?" });
      const dialog = (await asked()) as HTMLDialogElement;
      await fireEvent.click(yes());
      dialog.close();
      // It can't come back, so the next question gets its turn.
      await asked("Delete Borealis?");
      expect(await soFar(answer)).toBe("waiting");
      action.works();
      expect(await answer).toBe(true);
      await fireEvent.click(no());
      expect(await next).toBe(false);
    });

    it("lets go of the signal once it's answered", async () => {
      const user = userEvent.setup();
      layout();
      const { signal } = new AbortController();
      const removed = vi.spyOn(signal, "removeEventListener");
      const answer = ask({ signal });
      await asked();
      await user.click(no());
      await answer;
      expect(removed).toHaveBeenCalledWith("abort", expect.any(Function));
    });
  });

  describe("confirm-dialog/return-focus", () => {
    it("goes back to the control that asked", async () => {
      const user = userEvent.setup();
      files(() => ask());
      await user.click(fileButton("a.txt"));
      await asked();
      await user.click(no());
      await waitFor(() => expect(fileButton("a.txt")).toHaveFocus());
    });

    it("goes to the list when the row leaves, after the answer or in onConfirm", async () => {
      const user = userEvent.setup();
      files((name, drop) => {
        if (name === "a.txt") {
          return ask().then((answer) => answer && setTimeout(drop, 100));
        }
        return ask({ onConfirm: () => pause(20).then(drop) });
      });
      for (const name of ["a.txt", "b.txt"]) {
        await user.click(fileButton(name));
        await asked();
        await user.click(yes());
        await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
      }
      // Its tabindex goes once focus moves on, so nobody tabs to a list.
      fileButton("c.txt").focus();
      expect(screen.getByRole("list", { name: "Files" })).not.toHaveAttribute("tabindex");
    });

    it("counts focus that's still on a button of the closed dialog as lost, as in Chrome for a frame", async () => {
      const user = userEvent.setup();
      files((name, drop) => ask({ onConfirm: drop, returnFocus: () => fileButton("b.txt") }));
      await user.click(fileButton("a.txt"));
      const dialog = await asked();
      const button = yes();
      // jsdom drops focus at once, so this says it's still there until something else takes it.
      const focused = vi.spyOn(document, "activeElement", "get");
      dialog.addEventListener("close", () => focused.mockReturnValue(button));
      fileButton("b.txt").addEventListener("focus", () => focused.mockRestore());
      await user.click(button);
      await waitFor(() => expect(fileButton("b.txt")).toHaveFocus());
    });

    it("goes where returnFocus says, row after row", async () => {
      const user = userEvent.setup();
      const { names } = files((name, drop) => {
        const following = names[names.indexOf(name) + 1];
        return ask({ returnFocus: () => (following ? fileButton(following) : null) }).then((answer) => answer && setTimeout(drop, 50));
      });
      await user.click(fileButton("a.txt"));
      for (const following of ["b.txt", "c.txt"]) {
        await asked();
        await user.click(yes());
        await waitFor(() => expect(names[0]).toBe(following));
        await waitFor(() => expect(fileButton(following)).toHaveFocus());
        await user.keyboard("{Enter}");
      }
      await asked();
      await user.click(yes());
      await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
    });

    it("goes where the last of a few questions says, when each is asked right after another", async () => {
      const user = userEvent.setup();
      files(async (name, drop) => {
        if (await ask({ onConfirm: drop, returnFocus: () => fileButton("b.txt") })) {
          await ask({ title: "Empty the trash?", returnFocus: () => fileButton("c.txt") });
        }
      });
      await user.click(fileButton("a.txt"));
      await asked();
      await user.click(yes());
      await asked("Empty the trash?");
      await user.click(no());
      await waitFor(() => expect(fileButton("c.txt")).toHaveFocus());
    });

    it("goes back past a question to the control that asked the first one", async () => {
      const user = userEvent.setup();
      files((name, drop) =>
        ask({
          onConfirm: async () => {
            drop();
            await ask({ title: "Tell the team?" });
          },
        }),
      );
      await user.click(fileButton("b.txt"));
      await asked();
      await user.click(yes());
      await asked("Tell the team?");
      // The inner question was asked from the first one's button, and what counts is where that one came from.
      expect(questions.map(({ asker }) => asker.element?.textContent)).toEqual(["Delete b.txt", "Delete b.txt"]);
      await user.click(no());
      await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
    });

    it("goes to the asker's surroundings when returnFocus throws, and to main when they're gone too", async () => {
      const user = userEvent.setup();
      const { names } = files((_, drop) => ask({ returnFocus: () => { throw new Error("no row"); }, onConfirm: drop }));
      await user.click(fileButton("a.txt"));
      await asked();
      await user.click(yes());
      await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
      expect(logged).toHaveBeenCalledWith("[ConfirmDialog] returnFocus failed:", expect.any(Error));

      await user.click(fileButton("b.txt"));
      await asked();
      screen.getByRole("list", { name: "Files" }).remove();
      await user.click(yes());
      await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
      expect(names).toEqual(["c.txt"]);
    });

    it.each(["while another is open", "right after an answer"])("holds for a question asked %s", async (when) => {
      const user = userEvent.setup();
      const later = when === "right after an answer";
      const returnFocus = () => fileButton("c.txt");
      const answers: Array<Promise<boolean>> = [];
      files(() => {
        const first = ask({ title: "First?" });
        const second = later ? first.then(() => ask({ title: "Second?", returnFocus })) : pause(50).then(() => ask({ title: "Second?", returnFocus }));
        answers.push(first, second);
      });
      await user.click(fileButton("b.txt"));
      await asked("First?");
      await pause(60);
      fileButton("b.txt").closest("li")!.remove();
      await user.click(yes());
      await asked("Second?");
      await user.click(no());
      expect(await Promise.all(answers)).toEqual([true, false]);
      await noQuestion();
      await waitFor(() => expect(fileButton("c.txt")).toHaveFocus());
    });

    // What asked is right in the body, so nothing around it is left once it's gone.
    it.each(["main", "h1"])("goes to the page's %s when nothing around what asked is left", async (place) => {
      const user = userEvent.setup();
      const page = document.createElement(place);
      const button = document.createElement("button");
      button.addEventListener("click", () => ask({ onConfirm: () => button.remove() }));
      document.body.append(page, button);
      onTestFinished(() => page.remove());
      layout();
      await user.click(button);
      await asked();
      await user.click(yes());
      await waitFor(() => expect(page).toHaveFocus());
    });

    it("finds a place when the last Confirm Dialog leaves after what asked did", async () => {
      const user = userEvent.setup();
      const list = document.createElement("div");
      const button = document.createElement("button");
      let answer: Promise<boolean> | undefined;
      button.addEventListener("click", () => (answer = ask()));
      list.append(button);
      document.body.append(list);
      onTestFinished(() => list.remove());
      const { unmount } = layout();
      await user.click(button);
      await asked();
      button.remove();
      unmount();
      expect(await answer).toBe(false);
      await waitFor(() => expect(list).toHaveFocus());
    });

    it("leaves no tabindex on a place that takes no focus", async () => {
      const user = userEvent.setup();
      const { names } = files((name, drop) => ask({ onConfirm: drop, returnFocus: () => refuses }));
      const refuses = document.createElement("div");
      refuses.focus = () => {};
      document.body.append(refuses);
      onTestFinished(() => refuses.remove());
      await user.click(fileButton("a.txt"));
      await asked();
      await user.click(yes());
      await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
      expect(names).toHaveLength(2);
      expect(refuses).not.toHaveAttribute("tabindex");
    });

    it("goes back to the button people pressed when a click doesn't focus it, as in Safari", async () => {
      const user = userEvent.setup();
      const { drop } = files(() => ask());
      const asker = fileButton("a.txt");
      asker.addEventListener("click", () => asker.blur(), { capture: true });
      await user.click(asker);
      await asked();
      await user.click(no());
      await waitFor(() => expect(asker).toHaveFocus());
      // And it still notices when the row leaves after that.
      await pause(50);
      drop("a.txt");
      await waitFor(() => expect(screen.getByRole("list", { name: "Files" })).toHaveFocus());
    });

    it("leaves focus alone once people press or type, or the page moves it", async () => {
      const user = userEvent.setup();
      const { drop } = files(() => ask());
      await user.click(fileButton("a.txt"));
      await asked();
      await user.click(no());
      await waitFor(() => expect(fileButton("a.txt")).toHaveFocus());
      await pause(50);
      await fireEvent.pointerDown(document.body);
      drop("a.txt");
      await pause(100);
      expect(document.body).toHaveFocus();

      await user.click(fileButton("b.txt"));
      await asked();
      await user.click(no());
      await waitFor(() => expect(fileButton("b.txt")).toHaveFocus());
      fileButton("c.txt").focus();
      drop("b.txt");
      await pause(100);
      expect(fileButton("c.txt")).toHaveFocus();
    });
  });

  describe("confirm-dialog/server", () => {
    it("answers no on a server, runs nothing and keeps nothing", async () => {
      layout();
      vi.stubGlobal("document", undefined);
      onTestFinished(() => void vi.unstubAllGlobals());
      const onConfirm = vi.fn();
      const answer = ask({ onConfirm });
      expect(questions).toHaveLength(0);
      vi.unstubAllGlobals();
      expect(await answer).toBe(false);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  describe("confirm-dialog/root-element", () => {
    it("puts classes, attributes and listeners on the dialog, and keeps the question's own", async () => {
      const user = userEvent.setup();
      const onKeydown = vi.fn();
      layout({ class: "ours", "data-testid": "confirm", onKeydown, title: undefined, open: undefined, role: "dialog" });
      const answer = ask();
      const dialog = await asked();
      expect(dialog.tagName).toBe("DIALOG");
      expect(dialog).toHaveClass("dialog", "confirm-dialog", "ours");
      expect(dialog).toHaveAttribute("data-testid", "confirm");
      await user.keyboard("{Escape}");
      expect(onKeydown).toHaveBeenCalled();
      await answer;
    });
  });

  describe("confirm-dialog/dev-warnings", () => {
    it("answers no at once with no Confirm Dialog in the page, and says what's missing", async () => {
      const onConfirm = vi.fn();
      expect(await soFar(ask({ onConfirm }))).toBe(false);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[ConfirmDialog] none is in the page"));
    });

    it.each([
      [{ title: " " }, "has no title"],
      [{ confirmLabel: "" }, "has no confirmLabel"],
      [{ confirmLabel: "Yes" }, "doesn't say what happens"],
      [{ confirmLabel: "ok " }, "doesn't say what happens"],
    ])("warns about %o", async (options, message) => {
      const user = userEvent.setup();
      layout();
      const answer = ask(options);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(message));
      await screen.findByRole("alertdialog");
      await user.keyboard("{Escape}");
      await answer;
    });

    it("says what a question from plain JavaScript left out, and still asks it", async () => {
      layout();
      const answer = confirmDialog({} as ConfirmDialogOptions);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no title"));
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no confirmLabel"));
      const dialog = await screen.findByRole("alertdialog");
      await fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expect(await answer).toBe(false);
    });

    it("says nothing about a good question", async () => {
      const user = userEvent.setup();
      layout();
      const answer = ask();
      await asked();
      await user.click(no());
      await answer;
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("confirm-dialog/role-and-name", () => {
    it("is an alertdialog named by its title, with nothing to find while it's closed", async () => {
      const user = userEvent.setup();
      layout();
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      const answer = ask();
      expect(await asked()).toHaveAttribute("aria-labelledby", "confirm-dialog-title");
      expect(screen.getByRole("heading", { name: "Delete Atlas?" })).toHaveAttribute("id", "confirm-dialog-title");
      await user.click(no());
      await answer;
    });

    it("says Cancel, or its cancelLabel, for a question that names no other button", async () => {
      const user = userEvent.setup();
      const { rerender } = layout();
      for (const cancelLabel of ["Cancel", "Abbrechen"]) {
        await rerender({ cancelLabel });
        const answer = ask({ cancelLabel: undefined });
        await asked();
        await user.click(no(cancelLabel));
        expect(await answer).toBe(false);
        await noQuestion();
      }
    });
  });

  describe("confirm-dialog/described", () => {
    it("is described by its description, and by nothing without one", async () => {
      const user = userEvent.setup();
      layout({ id: "ask" });
      const answer = ask();
      const dialog = await asked();
      expect(dialog).toHaveAttribute("aria-describedby", "ask-description");
      expect(dialog).toHaveAccessibleDescription(DELETE.description);
      await user.click(no());
      await answer;
      await noQuestion();

      const plain = ask({ description: undefined });
      expect(await asked()).not.toHaveAttribute("aria-describedby");
      await user.click(no());
      await plain;
    });
  });

  describe("confirm-dialog/deterministic-dom", () => {
    it("is a closed dialog on the server", async () => {
      const html = () => renderToString(createSSRApp({ render: () => h(ConfirmDialog) }));
      expect(await html()).toBe(await html());
      document.body.innerHTML = await html();
      onTestFinished(() => void (document.body.innerHTML = ""));
      const dialog = document.querySelector("dialog")!;
      expect(dialog).not.toHaveAttribute("open");
      expect(dialog).toHaveAttribute("id", "confirm-dialog");
    });

    it("renders the same question the same way, with its parts in order", async () => {
      const user = userEvent.setup();
      layout();
      const markup: Array<string> = [];
      for (let time = 0; time < 2; time += 1) {
        const answer = ask({ onConfirm: () => Promise.reject(new Error("503")) });
        const dialog = await asked();
        markup.push(dialog.innerHTML.replace(/<div role="status".*$/, ""));
        await user.click(yes());
        await screen.findByRole("alert");
        const parts = [...dialog.querySelectorAll(":scope > [data-slot], :scope > * > [data-slot]")];
        expect(parts.map((part) => part.getAttribute("data-slot"))).toEqual([
          "header", "title", "description", "body", "error", "actions", "cancel", "confirm",
        ]);
        await user.click(no());
        await answer;
        await noQuestion();
      }
      expect(markup[0]).toBe(markup[1]);
    });
  });

  describe("confirm-dialog/data-attributes", () => {
    it("marks a destructive question and its size", async () => {
      const user = userEvent.setup();
      layout({ size: "md" });
      for (const destructive of [true, false]) {
        const answer = ask({ destructive });
        const dialog = await asked();
        expect(dialog.hasAttribute("data-destructive")).toBe(destructive);
        expect(dialog).toHaveAttribute("data-size", "md");
        await user.click(no());
        await answer;
        await noQuestion();
        await nextTick();
      }
    });
  });
});

// confirm-dialog/typed: `pnpm check-types` fails when one of these stops being an error.
export function typed() {
  // @ts-expect-error A forgotten await is a promise, which is always truthy, so it would never ask.
  if (confirmDialog(DELETE)) {
    // @ts-expect-error A question needs a button that names the action.
    void confirmDialog({ title: "Delete Atlas?" });
    // @ts-expect-error And it needs a title.
    void confirmDialog({ confirmLabel: "Delete project" });
  }
}
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 3.3.4: Error Prevention (Legal, Financial, Data)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), with techniques [G99](https://www.w3.org/WAI/WCAG22/Techniques/general/G99) and [G168](https://www.w3.org/WAI/WCAG22/Techniques/general/G168), for undoing an action or asking first
- [Understanding SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), for a title and buttons that say what they're about
- [Understanding SC 2.1.2: No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html), [2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the way out, and for focus that people can follow
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for a question that has a name, and a busy state and an error that are announced
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for a danger that's said in words, and for text, focus rings and icons people can see
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for long labels at 320px and the size of the buttons
- [WAI-ARIA 1.2: alertdialog](https://www.w3.org/TR/wai-aria-1.2/#alertdialog), for the role, and for tying it to its message with `aria-describedby`
- [WAI-ARIA Authoring Practices: Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [Alert and Message Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/), for `Escape`, focus on the least destructive action, and focus when what opened it is gone
- [HTML Standard: Simple dialogs](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#simple-dialogs), for the two answers `confirm()` gives
- [Nielsen Norman Group: Confirmation Dialogs Can Prevent User Errors](https://www.nngroup.com/articles/confirmation-dialog/), for leaving routine actions alone, and for buttons that say what happens
- [Apple Human Interface Guidelines: Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), for button titles that describe the result, and no alert for common actions that can be undone. It asks for "Cancel" every time, and we differ there
- [Microsoft: Confirmations](https://learn.microsoft.com/en-us/windows/win32/uxguide/mess-confirm), which asks for "Yes" and "No" so people read the question. We differ, as Nielsen Norman Group and Apple do
- [GOV.UK Design System: Button](https://design-system.service.gov.uk/components/button/), for a warning that doesn't rest on red alone, and for a step of its own that asks
- [Aza Raskin: Never Use a Warning When you Mean Undo](https://alistapart.com/article/neveruseawarning/), for Undo over a question people answer by habit
- [Bravo-Lillo and others: Harder to Ignore?](https://www.usenix.org/conference/soups2014/proceedings/presentation/bravo-lillo) and [Akhawe and Felt: Alice in Warningland](https://research.google/pubs/alice-in-warningland-a-large-scale-field-study-of-browser-security-warning-effectiveness/), for how fast people stop noticing a dialog they see often
- [Ant Design: Modal](https://ant.design/components/modal), for a confirm that stays open until its action is done
- [MUI Toolpad: useDialogs](https://mui.com/toolpad/core/react-use-dialogs/) and [SweetAlert2](https://github.com/sweetalert2/sweetalert2/blob/main/src/SweetAlert.js), for what happens to a second question. One stacks them, and the other closes the first
- [React Router: router.ts](https://github.com/remix-run/react-router/blob/main/packages/react-router/lib/router/router.ts), for when a guard's question opens and the address changes back
- [MDN: Invoker Commands API](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API) and [`<button>`: Clicking and focus](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#clicking_and_focus), for opening a dialog with no script, and for Safari, where a click doesn't focus a button
