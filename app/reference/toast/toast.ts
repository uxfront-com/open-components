import { shallowReactive } from "vue";

/**
 * What a message is about. `info` is the default, and the rest are said out loud as well as
 * drawn, so they never rest on color alone. The Alert will share them.
 */
export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastAction {
  /** The button's label, like "Undo", which screen readers hear as a hint when the toast shows. */
  label: string;
  /** Runs when people press it, and the toast closes. Make sure they can do the same elsewhere too. */
  onAction: () => void;
}

export interface ToastOptions {
  /** What the message is about. `warning` and `error` stay until people close them. */
  type?: ToastType;
  /** Replaces the toast with this ID in place, like "Uploading…" with "Uploaded", rather than adding one. */
  id?: string;
  /** One shortcut, like Undo. A toast with an action stays until people close it. */
  action?: ToastAction;
}

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
  /** How many times it was shown again, like for a repeat, which is announced and restarts its time. */
  shown: number;
}

export interface ToastHandle {
  id: string;
  /** Closes it, like once the page shows what it said. */
  dismiss: () => void;
}

/** Every toast, in the order they were made. The Toaster shows the first few and queues the rest. */
export const toasts = shallowReactive<Array<Toast>>([]);

let toasters = 0;
let count = 0;

/** The Toaster says when it's in the page, so `toast()` can warn when nothing would show. */
export function toasterMounted() {
  toasters += 1;
  return () => {
    toasters -= 1;
  };
}

export function dismissToast(id: string) {
  const index = toasts.findIndex((item) => item.id === id);
  if (index !== -1) {
    toasts.splice(index, 1);
  }
}

/**
 * Shows a short message, like "Changes saved", and announces it politely, without moving focus.
 * The same message again, with the same type and action, shows once, and is announced again.
 */
export function toast(message: string, { type = "info", id, action }: ToastOptions = {}): ToastHandle {
  if (import.meta.env.DEV && !toasters) {
    console.warn("[Toast] no Toaster is mounted, so nothing shows or is announced: add one to your app's layout.");
  }
  if (import.meta.env.DEV && !message.trim()) {
    console.warn("[Toast] has no message: give it one, since it's what people read and hear.");
  }

  const index = toasts.findIndex((item) =>
    id === undefined
      ? item.message === message && item.type === type && item.action?.label === action?.label
      : item.id === id,
  );
  const previous = toasts[index];
  const next: Toast = previous
    ? { ...previous, message, type, action, shown: previous.shown + 1 }
    : { id: id ?? `toast-${(count += 1)}`, message, type, action, shown: 0 };
  if (previous) {
    toasts[index] = next;
  } else {
    toasts.push(next);
  }
  return { id: next.id, dismiss: () => dismissToast(next.id) };
}
