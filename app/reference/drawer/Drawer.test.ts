import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import type { VNodeChild } from "vue";
import Dialog from "../dialog/Dialog.vue";
import Drawer from "./Drawer.vue";
import type { DrawerProps } from "./Drawer.vue";

// jsdom has <dialog> and its `open`, but not showModal() or close(), so these stand in
// for them. It has no layout either, so the edges, the slide, a small screen and where a
// long drawer opens are checked in a browser instead.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.dispatchEvent(new Event("close"));
  });
});

beforeEach(() => {
  vi.mocked(HTMLDialogElement.prototype.showModal).mockClear();
});

// jsdom lays nothing out, so this gives the drawer a real box, at the end of a 1000 × 700
// screen, so a press can land on the panel or on the backdrop.
function layOut(drawer: HTMLElement) {
  drawer.getBoundingClientRect = () => new DOMRect(600, 0, 400, 700);
}

async function press(target: Element, clientX: number, clientY: number) {
  await fireEvent.mouseDown(target, { clientX, clientY });
  await fireEvent.click(target, { clientX, clientY });
}

const field = (id: string, text: string) => [h("label", { for: id }, text), h("input", { id })];
const button = (text: string, attrs = {}) => h("button", { type: "button", ...attrs }, text);

// A page with a button that opens the drawer, which closes when `close` fires, the way
// you'd use it, unless `closes` is false.
function page(props: Partial<DrawerProps> & Record<string, unknown> = {}, slots: Record<string, () => VNodeChild> = {}, { closes = true } = {}) {
  const open = ref(false);
  const onClose = vi.fn(() => {
    if (closes) {
      open.value = false;
    }
  });
  const result = render({
    render: () => [
      button("Filters", { onClick: () => (open.value = true) }),
      h(Drawer, { id: "filters", title: "Filters", ...props, open: open.value, onClose }, slots),
    ],
  });
  return { ...result, open, onClose };
}

async function openFrom(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Filters" }));
}

describe("Drawer", () => {
  // drawer/native-element, drawer/named, drawer/role-and-name
  it("is a native dialog, opened with showModal() and found by its role and its title", async () => {
    const user = userEvent.setup();
    page({}, { default: () => field("search", "Search") });

    await openFrom(user);
    const drawer = screen.getByRole("dialog", { name: "Filters" });
    expect(drawer.tagName).toBe("DIALOG");
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(vi.mocked(HTMLDialogElement.prototype.showModal).mock.contexts[0]).toBe(drawer);
    expect(drawer).toHaveAttribute("aria-labelledby", "filters-title");
    expect(screen.getByRole("heading", { level: 2, name: "Filters" })).toHaveAttribute("id", "filters-title");
  });

  // drawer/described
  it("is described by its description, and not by the rest of its content", async () => {
    const user = userEvent.setup();
    const { unmount } = page({ description: "Narrow down the list." }, { default: () => field("search", "Search") });
    await openFrom(user);
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("Narrow down the list.");
    unmount();

    page({}, { default: () => field("search", "Search") });
    await openFrom(user);
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
  });

  // drawer/initial-focus
  it("moves focus to the first control in its body, or to what's marked with data-autofocus", async () => {
    const user = userEvent.setup();
    const { unmount } = page({}, { default: () => [h("p", "Narrow down the list."), ...field("search", "Search")] });
    await openFrom(user);
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    unmount();

    // Text at the top of a long drawer, whose first control is far down.
    page({}, { default: () => [h("p", { tabindex: -1, "data-autofocus": "" }, "Start here."), ...field("search", "Search")] });
    await openFrom(user);
    expect(screen.getByText("Start here.")).toHaveFocus();
  });

  // drawer/return-focus, drawer/escape
  it("closes on Escape, and gives focus back to the control that opened it", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, { default: () => field("search", "Search") });
    await openFrom(user);

    await user.keyboard("{Escape}");
    expect(onClose.mock.calls).toEqual([["escape", ""]]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus();
  });

  // drawer/escape
  it("asks to close on other close requests, like the back gesture on Android", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, {}, { closes: false });
    await openFrom(user);

    const cancel = new Event("cancel", { cancelable: true });
    screen.getByRole("dialog").dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose.mock.calls).toEqual([["escape", ""]]);
  });

  // drawer/close-button
  it("always has a close button, named Close or by its closeLabel", async () => {
    const user = userEvent.setup();
    const { unmount } = page();
    await openFrom(user);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    unmount();

    // A role that gets past the types doesn't take it away.
    const { onClose } = page({ closeLabel: "Fermer", role: "alertdialog" });
    await openFrom(user);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onClose.mock.calls).toEqual([["close-button", ""]]);
  });

  // drawer/backdrop-dismiss
  it("asks to close on a press that starts and ends on the backdrop, and on no other", async () => {
    const user = userEvent.setup();
    const { onClose } = page({}, { default: () => field("search", "Search") }, { closes: false });
    await openFrom(user);
    const drawer = screen.getByRole("dialog");
    layOut(drawer);

    // From the title to the backdrop, like when people select text, then on its own padding.
    await fireEvent.mouseDown(screen.getByRole("heading", { name: "Filters" }), { clientX: 700, clientY: 20 });
    await fireEvent.click(drawer, { clientX: 20, clientY: 20 });
    await press(drawer, 990, 690);
    expect(onClose).not.toHaveBeenCalled();

    await press(drawer, 20, 20);
    expect(onClose.mock.calls).toEqual([["backdrop", ""]]);
  });

  // drawer/layered
  it("stays open when Escape closes a Dialog on top of it, and gets focus back", async () => {
    const user = userEvent.setup();
    const drawerOpen = ref(false);
    const dialogOpen = ref(false);
    render({
      render: () => [
        button("Edit project", { onClick: () => (drawerOpen.value = true) }),
        h(
          Drawer,
          { id: "edit", title: "Edit project", open: drawerOpen.value, onClose: () => (drawerOpen.value = false) },
          {
            default: () => [
              button("Discard changes", { onClick: () => (dialogOpen.value = true) }),
              h(
                Dialog,
                { id: "discard", title: "Discard changes?", role: "alertdialog", open: dialogOpen.value, onClose: () => (dialogOpen.value = false) },
                { actions: () => button("Keep editing") },
              ),
            ],
          },
        ),
      ],
    });
    await user.click(screen.getByRole("button", { name: "Edit project" }));
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(screen.getByRole("button", { name: "Keep editing" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Edit project" })).toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Discard changes" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit project" })).toHaveFocus();
  });

  // drawer/controllable
  it("stays open until open is false, and follows a close it can't turn down", async () => {
    const user = userEvent.setup();
    const { open, onClose } = page({}, {}, { closes: false });
    await openFrom(user);
    const drawer = screen.getByRole<HTMLDialogElement>("dialog");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(drawer).toHaveAttribute("open");

    open.value = false;
    await vi.waitFor(() => expect(drawer).not.toHaveAttribute("open"));
    expect(onClose.mock.calls).toEqual([
      ["escape", ""],
      ["close-button", ""],
    ]);

    // The browser closes it by itself, like on a second back gesture on Android.
    onClose.mockClear();
    await openFrom(user);
    drawer.close();
    expect(onClose.mock.calls).toEqual([["closed", ""]]);
  });

  // drawer/form-actions
  it("asks to close with the button's value when a form with method dialog is sent", async () => {
    const user = userEvent.setup();
    const { onClose } = page(
      {},
      { actions: () => h("form", { method: "dialog" }, [h("button", { value: "clear" }, "Clear"), h("button", { value: "show" }, "Show results")]) },
      { closes: false },
    );
    await openFrom(user);

    await user.click(screen.getByRole("button", { name: "Show results" }));
    expect(onClose.mock.calls).toEqual([["action", "show"]]);
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
  });

  // drawer/hidden-when-closed
  it("isn't found while it's closed", () => {
    page({}, { default: () => field("search", "Search") });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  // drawer/root-attributes
  it("puts attributes, classes and listeners on the dialog", async () => {
    const user = userEvent.setup();
    const onKeyup = vi.fn();
    page({ class: "wide", dir: "rtl", "data-testid": "filters", onKeyup }, { default: () => field("search", "Search") });

    await openFrom(user);
    const drawer = screen.getByRole("dialog");
    await user.keyboard("a");
    expect(drawer).toHaveClass("dialog", "drawer", "wide");
    expect(drawer).toHaveAttribute("dir", "rtl");
    expect(drawer).toHaveAttribute("data-testid", "filters");
    expect(onKeyup).toHaveBeenCalledTimes(1);
  });

  // drawer/data-attributes
  it("mirrors its side and size as data attributes, and marks its parts", () => {
    const { container } = render(Drawer, {
      props: { id: "filters", title: "Filters", description: "Narrow down the list.", side: "bottom", size: "lg" },
      slots: { default: () => "Content", actions: () => button("Show results") },
    });
    const drawer = container.querySelector("dialog")!;
    expect(drawer).toHaveAttribute("data-side", "bottom");
    expect(drawer).toHaveAttribute("data-size", "lg");
    // The close button is a Button, with parts of its own.
    const parts = [...drawer.querySelectorAll("[data-slot]")].flatMap((part) =>
      part.parentElement?.closest('[data-slot="close"]') ? [] : [part.getAttribute("data-slot")],
    );
    expect(parts).toEqual(["header", "title", "close", "description", "body", "actions"]);

    const fallback = render(Drawer, { props: { id: "cart", title: "Cart" } }).container.querySelector("dialog");
    expect(fallback).toHaveAttribute("data-side", "end");
    expect(fallback).toHaveAttribute("data-size", "md");
    expect(fallback?.querySelector('[data-slot="body"], [data-slot="actions"]')).toBeNull();
  });

  // drawer/deterministic-dom
  it("renders the same markup every time, with IDs from its own, and keeps its elements as it opens", async () => {
    const options = {
      props: { id: "filters", title: "Filters", description: "Narrow down the list." },
      slots: { default: () => "Content", actions: () => button("Show results") },
    };
    const first = render(Drawer, options).container.innerHTML;
    const { container, rerender } = render(Drawer, options);
    expect(container.innerHTML).toBe(first);
    expect(first).not.toMatch(/id="(?!filters)/);

    const drawer = container.querySelector("dialog")!;
    const title = drawer.querySelector('[data-slot="title"]');
    await rerender({ open: true });
    expect(container.querySelector("dialog")).toBe(drawer);
    expect(drawer.querySelector('[data-slot="title"]')).toBe(title);
  });

  // drawer/dev-warnings
  it("warns in development when it has no title", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(Drawer, { props: { id: "untitled", title: "" } });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("no title"), expect.anything());

    warn.mockClear();
    render(Drawer, { props: { id: "filters", title: "Filters" } });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
