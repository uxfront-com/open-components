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
