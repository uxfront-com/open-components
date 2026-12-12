import { shallowReactive } from "vue";

/**
 * The modal dialogs that are open, in the order they opened, so the last is the one on top.
 *
 * While a modal dialog is open, the browser makes everything outside it inert, live regions
 * and toasts included, so screen readers don't hear them and nobody can reach them. Whatever
 * has to stay heard or reachable, like the announcer and the Toaster, goes inside the one on
 * top. The page can't tell which that is, since nothing in the DOM gives the top layer's
 * order, so every modal dialog says when it opens and closes. The Dialog does it for you,
 * and a `<dialog>` of your own that opens with `showModal()` calls these too.
 */
const open = shallowReactive<Array<HTMLDialogElement>>([]);

export function modalOpened(dialog: HTMLDialogElement) {
  modalClosed(dialog);
  open.push(dialog);
}

export function modalClosed(dialog: HTMLDialogElement) {
  const index = open.indexOf(dialog);
  if (index !== -1) {
    open.splice(index, 1);
  }
}

/** The modal dialog on top, which holds what has to stay heard and reachable, or `undefined` when none is open. */
export function topModal(): HTMLDialogElement | undefined {
  return open.at(-1);
}
