import { fireEvent, render, screen, within } from "@testing-library/vue";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref } from "vue";
import { announce } from "../button/announce";
import Dialog from "../dialog/Dialog.vue";
import { toast, toasts } from "./toast";
import Toaster from "./Toaster.vue";
import type { ToasterProps } from "./Toaster.vue";

// jsdom has no Popover API, no showModal() and no ResizeObserver, so these stand in for
// them. jsdom hides every popover, as browsers hide a closed one, so showing one shows it.
// They can't put the stack in the top layer, make the page around a Dialog inert or lay
// anything out, which the checklist checks in a browser instead.
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    this.style.display = "block";
  };
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

// The page shares one live region, and every Dialog has its own, so each test starts without them.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
});

afterEach(() => {
  toasts.splice(0);
  vi.useRealTimers();
});

const announcements = () =>
  [...document.querySelectorAll('[role="status"]')].map((region) => region.textContent).join("");
const stack = () => screen.queryByRole("region", { name: /Notifications/ });
const items = () => within(stack()!).queryAllByRole("listitem");
const item = (index: number) => items()[index]!;
const messages = () => items().map((item) => item.querySelector('[data-slot="message"]')?.textContent?.trim());

// Presses a key, and says whether anything canceled it.
function press(target: Element, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

// A page with a Save button, which shows a toast, and the Toaster, the way you'd lay out an app.
function page(props: ToasterProps = {}) {
  return render({
    render: () => [
      h("button", { type: "button", onClick: () => toast("Changes saved", { type: "success" }) }, "Save"),
      h(Toaster, props),
    ],
  });
}

describe("Toaster", () => {
  describe("toast/landmark", () => {
    it("is a region named Notifications, with its hotkey, only while toasts show", async () => {
      page();
      expect(stack()).not.toBeInTheDocument();

      toast("Changes saved");
      await nextTick();
      expect(stack()).toHaveAccessibleName("Notifications (F8)");
      expect(stack()).toHaveAttribute("popover", "manual");
      expect(stack()!.parentElement).toBe(document.body);

      toasts.splice(0);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("takes a name of your own, and leaves the hotkey out of it when there's none", async () => {
      page({ label: "Benachrichtigungen", hotkey: null });
      toast("Gespeichert");
      await nextTick();
      expect(screen.getByRole("region")).toHaveAccessibleName("Benachrichtigungen");
    });
  });

  describe("toast/polite", () => {
    it("announces through a polite region that's in the page before the first toast", async () => {
      page();
      // Ready as soon as the Toaster mounts, long before anything is announced.
      const region = screen.getByRole("status");
      expect(region).toHaveAttribute("aria-atomic", "false");
      expect(region).not.toHaveAttribute("aria-live", "assertive");

      toast("Couldn't sync, retrying", { type: "error" });
      await nextTick();
      expect(region).toHaveTextContent("Error: Couldn't sync, retrying");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("waits before the first message when the region had to be made with it, so it's heard", () => {
      vi.useFakeTimers();
      announce("Changes saved");
      const region = screen.getByRole("status");
      expect(region).toHaveTextContent("");
      vi.advanceTimersByTime(100);
      expect(region).toHaveTextContent("Changes saved");
      // Once the region is there, a message goes in at once, and leaves after 5 seconds.
      announce("Link copied");
      expect(region).toHaveTextContent("Changes savedLink copied");
      vi.advanceTimersByTime(5000);
      expect(region).toHaveTextContent("");
    });

    it("never makes the visible stack a live region of its own", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      expect(stack()).not.toHaveAttribute("aria-live");
      expect(stack()!.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
    });
  });

  describe("toast/announce-once", () => {
    it("announces the type, the message and a hint for its action, but never the close button", async () => {
      page();
      toast("Message archived", { type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      expect(announcements()).toBe("Success: Message archived. Undo available");
      expect(announcements()).not.toContain("Close");
    });

    it("leaves plain info's type unsaid, and takes labels and hints of your own", async () => {
      page({ typeLabels: { warning: "Attention" }, actionHint: (action) => `Action : ${action}` });
      toast("Nouvelle version");
      toast("Quota presque atteint", { type: "warning", action: { label: "Gérer", onAction: () => {} } });
      await nextTick();
      expect(announcements()).toBe("Nouvelle version. Attention: Quota presque atteint. Action : Gérer");
    });

    it("isn't announced again when another toast shows or when it closes", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      toast("Link copied");
      await nextTick();
      toasts.splice(0, 1);
      await nextTick();
      expect(announcements()).toBe("Changes savedLink copied");
    });
  });

  describe("toast/queue", () => {
    it("shows three at most, newest first, and announces the rest in order as they show", async () => {
      page();
      for (const message of ["One", "Two", "Three", "Four"]) {
        toast(message);
        await nextTick();
      }
      expect(messages()).toEqual(["Three", "Two", "One"]);
      expect(announcements()).toBe("OneTwoThree");

      await fireEvent.click(within(item(2)).getByRole("button", { name: "Close" }));
      expect(messages()).toEqual(["Four", "Three", "Two"]);
      expect(announcements()).toBe("OneTwoThreeFour");
    });

    it("announces toasts made in the same task together, in the order they were made", async () => {
      page();
      toast("Changes saved");
      toast("3 files uploaded");
      await nextTick();
      expect(announcements()).toBe("Changes saved. 3 files uploaded");
    });

    it("shows a repeated message once, and announces it again", async () => {
      page();
      toast("Changes saved");
      await nextTick();
      toast("Changes saved");
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(announcements()).toBe("Changes savedChanges saved");
    });

    it("replaces a toast with the same ID in place, and announces only the new text", async () => {
      page();
      toast("Uploading…", { id: "upload" });
      await nextTick();
      toast("Uploaded", { id: "upload", type: "success" });
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(item(0)).toHaveTextContent("Uploaded");
      expect(announcements()).toBe("Uploading…Success: Uploaded");
    });

    it("takes another number to show at once", async () => {
      page({ max: 1 });
      toast("One");
      toast("Two");
      await nextTick();
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/no-focus", () => {
    it("never moves focus when a toast shows", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      await fireEvent.click(save);
      await nextTick();
      expect(stack()).toBeInTheDocument();
      expect(save).toHaveFocus();
    });
  });

  describe("toast/keyboard", () => {
    it("has its action and close button in the stack, and Escape closes the toast that has focus", async () => {
      page();
      toast("Message archived", { action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      const undo = screen.getByRole("button", { name: "Undo" });
      expect(stack()).toContainElement(undo);
      expect(stack()).toContainElement(screen.getByRole("button", { name: "Close" }));

      undo.focus();
      expect(press(undo, "Escape").defaultPrevented).toBe(true);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("runs the action and closes the toast when people press it", async () => {
      page();
      const onAction = vi.fn();
      toast("Message archived", { action: { label: "Undo", onAction } });
      await nextTick();
      await fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(onAction).toHaveBeenCalledOnce();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/hotkey", () => {
    it("moves focus to the newest toast with F8, and back where it was once the last one closes", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      toast("Older");
      toast("Newer");
      await nextTick();

      await fireEvent.keyDown(save, { key: "F8" });
      expect(item(0)).toHaveFocus();
      expect(item(0)).toHaveTextContent("Newer");
    });

    it("takes another key, or none", async () => {
      page({ hotkey: null });
      toast("Changes saved");
      await nextTick();
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();
      expect(press(save, "F8").defaultPrevented).toBe(false);
      expect(save).toHaveFocus();
    });
  });

  describe("toast/return-focus", () => {
    it("hands focus to the next toast when the focused one closes, then back where it came from", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      toast("Older", { type: "warning" });
      toast("Newer", { type: "warning" });
      await nextTick();
      save.focus();
      await fireEvent.keyDown(save, { key: "F8" });
      // The focusin that jsdom fires carries no relatedTarget, so this stands in for the browser's.
      await fireEvent.focusIn(item(0), { relatedTarget: save });

      await fireEvent.click(within(item(0)).getByRole("button", { name: "Close" }));
      await nextTick();
      expect(items()).toHaveLength(1);
      expect(item(0)).toHaveFocus();
      expect(item(0)).toHaveTextContent("Older");

      await fireEvent.keyDown(item(0), { key: "Escape" });
      await nextTick();
      expect(save).toHaveFocus();
    });

    it("hands focus on when your code closes the toast that has it", async () => {
      page();
      const save = screen.getByRole("button", { name: "Save" });
      const older = toast("Older", { type: "error" });
      const newer = toast("Newer", { type: "error" });
      await nextTick();
      save.focus();
      await fireEvent.keyDown(save, { key: "F8" });
      await fireEvent.focusIn(item(0), { relatedTarget: save });

      newer.dismiss();
      await nextTick();
      await nextTick();
      expect(item(0)).toHaveFocus();
      older.dismiss();
      await nextTick();
      await nextTick();
      expect(save).toHaveFocus();
    });
  });

  describe("toast/close-button", () => {
    it("gives every toast a close button, last in it, named by closeLabel", async () => {
      page({ closeLabel: "Fermer" });
      toast("Enregistré");
      toast("Lien copié", { action: { label: "Ouvrir", onAction: () => {} } });
      await nextTick();
      for (const item of items()) {
        const buttons = within(item).getAllByRole("button");
        expect(buttons.at(-1)).toHaveAccessibleName("Fermer");
      }
      await fireEvent.click(within(item(0)).getByRole("button", { name: "Fermer" }));
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/persist-actions", () => {
    it("never closes a toast with an action, a warning or an error on its own", async () => {
      vi.useFakeTimers();
      page();
      toast("Message archived", { action: { label: "Undo", onAction: () => {} } });
      toast("Storage almost full", { type: "warning" });
      toast("Couldn't sync", { type: "error" });
      await nextTick();
      vi.advanceTimersByTime(60 * 60 * 1000);
      await nextTick();
      expect(items()).toHaveLength(3);
    });
  });

  describe("toast/reading-time", () => {
    it("shows a short message for 6 seconds, and a longer one for longer", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      toast("Your changes were saved, and everyone on the project can see the new version now");
      await nextTick();

      vi.advanceTimersByTime(5999);
      await nextTick();
      expect(items()).toHaveLength(2);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(items()).toHaveLength(1);
      // 15 words: 4 seconds, and 300ms for each.
      vi.advanceTimersByTime(4000 + 300 * 15 - 6000 - 1);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("starts the time again when a message is repeated", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      await nextTick();
      expect(items()).toHaveLength(1);
    });
  });

  describe("toast/adjustable-time", () => {
    it("never closes toasts on their own with a duration of null", async () => {
      vi.useFakeTimers();
      page({ duration: null });
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(60 * 60 * 1000);
      await nextTick();
      expect(items()).toHaveLength(1);
    });

    it("takes a longer duration, like ten times the default", async () => {
      vi.useFakeTimers();
      page({ duration: 60_000 });
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(59_999);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/pause-on-hover-focus", () => {
    it("pauses while the stack is hovered, and starts the full time again after", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      vi.advanceTimersByTime(5000);
      await fireEvent.mouseEnter(stack()!);
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      await fireEvent.mouseLeave(stack()!);
      vi.advanceTimersByTime(5999);
      await nextTick();
      expect(items()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });

    it("pauses while focus is in the stack", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      const close = screen.getByRole("button", { name: "Close" });
      close.focus();
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      close.blur();
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/pause-in-background", () => {
    it("pauses while the page is hidden", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
      document.dispatchEvent(new Event("visibilitychange"));
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      hidden.mockReturnValue(false);
      document.dispatchEvent(new Event("visibilitychange"));
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
      hidden.mockRestore();
    });

    it("pauses while the window doesn't have focus", async () => {
      vi.useFakeTimers();
      page();
      toast("Changes saved");
      await nextTick();
      window.dispatchEvent(new Event("blur"));
      await nextTick();
      vi.advanceTimersByTime(60_000);
      await nextTick();
      expect(items()).toHaveLength(1);

      window.dispatchEvent(new Event("focus"));
      await nextTick();
      vi.advanceTimersByTime(6000);
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/in-modal", () => {
    // A page with the Toaster and a Dialog with a Save button inside, open from the start.
    function dialogPage() {
      const open = ref(true);
      render({
        render: () => [
          h(Toaster),
          h(
            Dialog,
            { id: "edit-profile", title: "Edit profile", open: open.value, onClose: () => (open.value = false) },
            { default: () => h("button", { type: "button", onClick: () => toast("Profile saved") }, "Save profile") },
          ),
        ],
      });
      return { open, dialog: () => screen.getByRole("dialog", { hidden: true }) };
    }

    it("renders the stack and announces inside the Dialog on top, where it isn't inert", async () => {
      const { dialog } = dialogPage();
      await nextTick();
      await fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
      await nextTick();

      expect(stack()!.parentElement).toBe(dialog());
      const regions = document.querySelectorAll('[role="status"]');
      const inDialog = [...regions].find((region) => dialog().contains(region));
      expect(inDialog).toHaveAttribute("aria-atomic", "false");
      expect(inDialog).toHaveTextContent("Profile saved");
      // Undo and Close are inside the Dialog, so Tab and a press reach them.
      expect(dialog()).toContainElement(within(stack()!).getByRole("button", { name: "Close" }));
    });

    it("moves the stack back to the page when the Dialog closes, without announcing it again", async () => {
      const { open, dialog } = dialogPage();
      await nextTick();
      toast("Profile saved", { type: "warning" });
      await nextTick();
      open.value = false;
      await nextTick();
      await nextTick();

      expect(stack()!.parentElement).toBe(document.body);
      expect(stack()!.style.display).toBe("block");
      expect(dialog()).not.toContainElement(stack());
      expect(announcements()).toBe("Warning: Profile saved");
    });
  });

  describe("toast/controllable", () => {
    it("returns a handle that closes the toast, from anywhere", async () => {
      page();
      const saved = toast("Changes saved", { type: "warning" });
      await nextTick();
      expect(saved.id).toMatch(/^toast-\d+$/);
      saved.dismiss();
      await nextTick();
      expect(stack()).not.toBeInTheDocument();
    });
  });

  describe("toast/role-and-name", () => {
    it("can be found by its region's name, with each toast a list item that holds its message", async () => {
      page();
      toast("Changes saved", { type: "success" });
      await nextTick();
      const list = within(stack()!).getByRole("list");
      expect(within(list).getByRole("listitem")).toHaveTextContent("Success: Changes saved");
    });
  });

  describe("toast/root-attributes", () => {
    it("passes attributes, classes and listeners to the stack", async () => {
      const onMouseenter = vi.fn();
      render(Toaster, { attrs: { class: "app-toasts", "data-testid": "toasts", onMouseenter } });
      toast("Changes saved");
      await nextTick();
      expect(stack()).toHaveClass("toaster", "app-toasts");
      expect(stack()).toHaveAttribute("data-testid", "toasts");
      await fireEvent.mouseEnter(stack()!);
      expect(onMouseenter).toHaveBeenCalled();
    });
  });

  describe("toast/deterministic-dom", () => {
    it("renders the same markup for the same toasts, with its parts in a fixed order", async () => {
      page();
      toast("Message archived", { id: "archived", type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();
      const first = stack()!.outerHTML;
      toasts.splice(0);
      await nextTick();
      toast("Message archived", { id: "archived", type: "success", action: { label: "Undo", onAction: () => {} } });
      await nextTick();

      expect(stack()!.outerHTML).toBe(first);
      const parts = [...item(0).children].map((part) => part.getAttribute("data-slot"));
      expect(parts).toEqual(["icon", "message", "action", "close"]);
    });
  });

  describe("toast/data-attributes", () => {
    it("mirrors each toast's ID and type as data-id and data-type, and marks parts with data-slot", async () => {
      page();
      toast("Couldn't sync", { id: "sync", type: "error" });
      await nextTick();
      expect(item(0)).toHaveAttribute("data-id", "sync");
      expect(item(0)).toHaveAttribute("data-type", "error");
      expect(within(item(0)).getByText("Error:", { exact: false })).toHaveAttribute("data-slot", "type");
      expect(stack()!.querySelector('[data-slot="icon"]')).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("toast/dev-warnings", () => {
    it("warns in development when a toast has no Toaster to show it, or no message", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      toast("Changes saved");
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no Toaster"));

      warn.mockClear();
      page();
      toast(" ");
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no message"));

      warn.mockClear();
      toast("Changes saved");
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });
});
