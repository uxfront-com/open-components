import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import type { VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";
import Dialog from "../dialog/Dialog.vue";
import DropdownMenu from "../dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "../dropdown-menu/DropdownMenuItem.vue";
import ContextMenu from "./ContextMenu.vue";

// jsdom has no Popover API, so these stand in for the parts the menus rely on: showing and
// hiding, with `beforetoggle` and `toggle`, and a `popovertarget` button toggling its popover.
// A `manual` popover gets nothing else from the browser. They can't put it in the top layer,
// which the checklist checks in a browser.
const shown = new Set<HTMLElement>();

function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null) {
  const oldState = newState === "open" ? "closed" : "open";
  const event = (type: string) => Object.assign(new Event(type), { newState, oldState, source });
  el.dispatchEvent(event("beforetoggle"));
  if (newState === "open") {
    shown.add(el);
  } else {
    shown.delete(el);
  }
  el.style.display = newState === "open" ? "flex" : "";
  el.dispatchEvent(event("toggle"));
}

// It has no layout either, so a test gives elements their boxes, and the menu its size.
let boxes = new Map<Element, { left: number; top: number; width: number; height: number }>();
let size = { width: 200, height: 160 };

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    if (!shown.has(this)) {
      toggle(this, "open");
    }
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (shown.has(this)) {
      toggle(this, "closed");
    }
  };
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (this.open) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    }
  };
  document.addEventListener("click", (event) => {
    const invoker = (event.target as Element).closest<HTMLElement>("[popovertarget]");
    const target = invoker && document.getElementById(invoker.getAttribute("popovertarget")!);
    if (target) {
      toggle(target, shown.has(target) ? "closed" : "open", invoker);
    }
  });
  HTMLElement.prototype.checkVisibility = function (this: HTMLElement) {
    return !this.closest("[hidden]") && [...document.querySelectorAll<HTMLElement>("[popover]")].every((el) => shown.has(el) || !el.contains(this));
  };
});

beforeEach(() => {
  shown.clear();
  boxes = new Map();
  size = { width: 200, height: 160 };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const { left, top, width, height } = this.classList.contains("context-menu")
      ? { left: 0, top: 0, ...size }
      : (boxes.get(this) ?? { left: 0, top: 0, width: 0, height: 0 });
    return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top } as DOMRect;
  });
  viewport(1000, 800);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.documentElement.dir = "";
  getSelection()?.removeAllRanges();
});

function viewport(width: number, height: number) {
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(width);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(height);
}

// Two files, each with a link, plain text and a "More actions" menu of its own, a note with
// nothing to focus, a field and a space between them, then a button after the area.
const FILES = ["report", "photo"];
function page({ props = {}, items, area }: { props?: Record<string, unknown>; items?: () => VNodeChild; area?: () => VNodeChild } = {}) {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  const onRename = vi.fn();
  const onLink = vi.fn((event: Event) => event.preventDefault());
  const result = render({
    render: () => [
      h("ul", { id: "files", "data-testid": "area" }, [
        area?.() ?? [
          FILES.map((file) =>
            h("li", { "data-context-value": file, "data-testid": file }, [
              h("span", { "data-testid": `${file}-text` }, `The ${file}`),
              h("button", { type: "button", hidden: true }, "Hidden"),
              h("a", { href: `#${file}`, onClick: onLink }, file),
              h("button", { type: "button", popovertarget: `${file}-actions`, "aria-haspopup": "menu" }, `More actions for ${file}`),
              h(DropdownMenu, { id: `${file}-actions` }, () => h(DropdownMenuItem, null, () => "Share")),
            ]),
          ),
          h("li", { "data-context-value": "note", "data-testid": "note" }, "Nothing to focus"),
          h("li", { "data-context-value": "form" }, [h("input", { "aria-label": "Name" }), h("input", { type: "checkbox", "aria-label": "Pick" })]),
          h("li", { "data-testid": "space" }, "Not a thing"),
        ],
      ]),
      h(ContextMenu, { id: "file-menu", area: "files", label: "File actions", onOpen, onClose, ...props }, {
        default:
          items ??
          (() => [
            h(DropdownMenuItem, null, () => "Open"),
            h(DropdownMenuItem, { onSelect: onRename }, () => "Rename"),
            h(DropdownMenuItem, { destructive: true }, () => "Delete file"),
          ]),
      }),
      h("button", { type: "button" }, "After"),
    ],
  });
  return { ...result, onOpen, onClose, onRename, onLink };
}

const el = () => document.querySelector<HTMLElement>(".context-menu")!;
const isOpen = () => shown.has(el());
const item = (name: string) => screen.getByRole("menuitem", { name });
const link = (name: string) => screen.getByRole("link", { name });
const more = (name: string) => screen.getByRole("button", { name: `More actions for ${name}` });
const byId = (id: string) => screen.getByTestId(id);
const at = () => ({ left: Number.parseFloat(el().style.left), top: Number.parseFloat(el().style.top) });

interface PressOptions {
  x?: number;
  y?: number;
  shiftKey?: boolean;
  pointerType?: string;
}

// A right-click as a Mac and Linux send it, with `contextmenu` on the press, or as Windows
// does, once the button has lifted. Says whether the browser's own menu was left to open.
function rightClick(target: Element, { x = 300, y = 300, shiftKey = false }: PressOptions = {}, windows = false) {
  const init = { button: 2, clientX: x, clientY: y, shiftKey, isPrimary: true, pointerType: "mouse", bubbles: true, cancelable: true };
  const lift = () => target.dispatchEvent(new PointerEvent("pointerup", init));
  target.dispatchEvent(new PointerEvent("pointerdown", init));
  if (windows) {
    lift();
  }
  const native = target.dispatchEvent(new MouseEvent("contextmenu", init));
  if (!windows) {
    lift();
  }
  return { native };
}

function press(type: string, target: Element, { x = 300, y = 300, pointerType = "touch" }: PressOptions = {}) {
  return target.dispatchEvent(new PointerEvent(type, { button: 0, clientX: x, clientY: y, isPrimary: true, pointerType, bubbles: true, cancelable: true }));
}

/** Presses a key, and says whether the browser was left to act on it. */
function key(target: Element, name: string, init: KeyboardEventInit = {}) {
  return target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));
}

const KEYS: Array<[string, () => void]> = [
  ["Shift+F10", () => key(document.activeElement!, "F10", { shiftKey: true })],
  ["the Menu key", () => key(document.activeElement!, "ContextMenu")],
];

function hold(target: Element, options?: PressOptions) {
  vi.useFakeTimers();
  press("pointerdown", target, options);
  vi.advanceTimersByTime(500);
}

function lift(target: Element, options?: PressOptions) {
  press("pointerup", target, options);
  // A browser sends the mouse events a tap ends with, then the click.
  const moved = target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  return { moved };
}

describe("ContextMenu", () => {
  describe("roles, names and markup", () => {
    it("context-menu/named: is a menu named by its label, with items found by role and name", () => {
      page();
      rightClick(byId("report"));
      const menu = screen.getByRole("menu", { name: "File actions" });
      expect(menu).toHaveAttribute("aria-label", "File actions");
      expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    });

    it("context-menu/manual-popover: is a popover the browser never closes by itself", () => {
      page();
      expect(el()).toHaveAttribute("popover", "manual");
    });

    it("context-menu/hidden-when-closed: isn't in the accessibility tree while it's closed", () => {
      page();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(screen.queryByRole("menuitem")).toBeNull();
    });

    it("context-menu/claims-nothing: adds no role, name or aria-haspopup to its area or its things", () => {
      page();
      const attributes = (id: string) => byId(id).getAttributeNames().toSorted();
      const before = [attributes("area"), attributes("report")];
      rightClick(byId("report"));
      expect([attributes("area"), attributes("report").filter((name) => name !== "data-context-open")]).toEqual(before);
    });

    it("context-menu/deterministic-dom: renders the same markup each time, and opening it adds no elements", async () => {
      const first = page();
      const html = el().outerHTML;
      const count = document.querySelectorAll("*").length;
      rightClick(byId("report"));
      await nextTick();
      expect(document.querySelectorAll("*")).toHaveLength(count);
      first.unmount();
      page();
      expect(el().outerHTML).toBe(html);
    });

    it("context-menu/data-attributes: says whether it's open with data-state", async () => {
      page();
      expect(el()).toHaveAttribute("data-state", "closed");
      rightClick(byId("report"));
      await nextTick();
      expect(el()).toHaveAttribute("data-state", "open");
      key(item("Open"), "Escape");
      await nextTick();
      expect(el()).toHaveAttribute("data-state", "closed");
    });

    it("context-menu/root-attributes: puts attributes, classes and listeners on the menu", () => {
      const onToggle = vi.fn();
      page({ props: { class: "wide", "data-testid": "menu", onToggle } });
      expect(byId("menu")).toBe(el());
      expect(el()).toHaveClass("context-menu", "dropdown-menu", "wide");
      rightClick(byId("report"));
      expect(onToggle).toHaveBeenCalledOnce();
    });
  });

  describe("right-click", () => {
    it.each([
      ["on the press", false],
      ["once it lifts, as on Windows", true],
    ])("context-menu/right-click: opens on a thing and cancels the browser's menu, with contextmenu %s", (_, windows) => {
      const { onOpen } = page();
      expect(rightClick(byId("report-text"), {}, windows).native).toBe(false);
      expect(isOpen()).toBe(true);
      expect(onOpen).toHaveBeenCalledExactlyOnceWith("report");
    });

    it("context-menu/right-click: opens on a link, a button and a checkbox in a thing too", () => {
      page();
      for (const target of [link("report"), more("photo"), screen.getByRole("checkbox", { name: "Pick" })]) {
        expect(rightClick(target).native).toBe(false);
      }
    });

    it("context-menu/right-click: leaves a contextmenu the page has already handled alone", () => {
      page({ area: () => h("li", { "data-context-value": "a", "data-testid": "a", onContextmenu: (event: Event) => event.preventDefault() }, "a") });
      rightClick(byId("a"));
      expect(isOpen()).toBe(false);
    });

    it("context-menu/leaves-text: leaves a text field to the browser, for a key too", () => {
      page();
      const field = screen.getByRole("textbox", { name: "Name" });
      expect(rightClick(field).native).toBe(true);
      field.focus();
      expect(key(field, "F10", { shiftKey: true })).toBe(true);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/leaves-text: leaves editable text to the browser", () => {
      page({ area: () => h("li", { "data-context-value": "a" }, h("div", { contenteditable: "true", "data-testid": "edit" }, "Text")) });
      expect(rightClick(byId("edit")).native).toBe(true);
    });

    it("context-menu/leaves-text: leaves text selected before the press to the browser, and no other thing", () => {
      page();
      getSelection()?.selectAllChildren(byId("report-text"));
      expect(rightClick(byId("report-text")).native).toBe(true);
      expect(rightClick(byId("photo-text")).native).toBe(false);
    });

    it("context-menu/leaves-text: opens when the right-click is what selected the text, as in Safari, the next time too", () => {
      page();
      const text = byId("report-text");
      const cleared = vi.spyOn(getSelection()!, "removeAllRanges");
      text.addEventListener("pointerdown", () => getSelection()?.selectAllChildren(text));
      expect(rightClick(text).native).toBe(false);
      // jsdom drops a selection as focus moves, and browsers keep it.
      expect(cleared).toHaveBeenCalledOnce();
      expect(rightClick(text).native).toBe(false);
    });

    it("context-menu/leaves-outside: leaves the browser's menu outside its area and between its things", () => {
      page();
      expect(rightClick(screen.getByRole("button", { name: "After" })).native).toBe(true);
      expect(rightClick(byId("space")).native).toBe(true);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/leaves-outside: leaves the browser's menu on a thing's own open menu, and in a Dialog in it", async () => {
      page();
      await fireEvent.click(more("report"));
      expect(rightClick(item("Share")).native).toBe(true);
      const dialog = document.createElement("dialog");
      dialog.append("Text");
      byId("report").append(dialog);
      expect(rightClick(dialog).native).toBe(true);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/leaves-outside: opens anywhere in an area that is the thing", () => {
      const { onOpen } = page({ props: { area: "canvas" }, area: () => h("li", { id: "canvas", "data-context-value": "drawing", "data-testid": "canvas" }) });
      expect(rightClick(byId("canvas")).native).toBe(false);
      expect(onOpen).toHaveBeenCalledWith("drawing");
    });

    it.each([false, true])("context-menu/shift-leaves: leaves Shift and a right-click to the browser, on Windows: %s", (windows) => {
      page();
      const row = byId("report");
      // Windows repeats a held Shift while the button is down.
      row.addEventListener("pointerup", () => key(document.body, "Shift", { shiftKey: true }));
      expect(rightClick(row, { shiftKey: true }, windows).native).toBe(true);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/before-script: leaves the browser's menu until it mounts, and once it's gone", async () => {
      const app = { render: () => [h("div", { id: "files" }, h("p", { "data-context-value": "a" }, "a")), h(ContextMenu, { id: "m", area: "files", label: "File actions" })] };
      const root = document.createElement("div");
      root.innerHTML = await renderToString(createSSRApp(app));
      document.body.append(root);
      expect(root.querySelector(".context-menu")).toHaveAttribute("popover", "manual");
      expect(rightClick(root.querySelector("p")!).native).toBe(true);
      root.remove();
      const { unmount } = render(app);
      expect(rightClick(document.querySelector("p")!).native).toBe(false);
      const area = document.querySelector("#files")!.cloneNode(true) as Element;
      unmount();
      document.body.append(area);
      expect(rightClick(area.querySelector("p")!).native).toBe(true);
      area.remove();
    });
  });

  describe("keyboard", () => {
    it.each(KEYS)("context-menu/keyboard-opens: opens with %s on the thing with focus", (_, send) => {
      const { onOpen } = page();
      link("photo").focus();
      send();
      expect(onOpen).toHaveBeenCalledExactlyOnceWith("photo");
      expect(item("Open")).toHaveFocus();
    });

    it.each(KEYS)("context-menu/keyboard-opens: opens once with %s where the browser sends contextmenu as well", (_, send) => {
      const { onOpen } = page();
      link("photo").focus();
      send();
      const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
      expect(document.activeElement?.dispatchEvent(event)).toBe(false);
      send();
      expect(onOpen).toHaveBeenCalledOnce();
    });

    it("context-menu/keyboard-opens: opens for a contextmenu with no press or key, as a screen reader sends", () => {
      const { onOpen } = page();
      link("report").dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      expect(onOpen).toHaveBeenCalledExactlyOnceWith("report");
    });

    it("context-menu/keyboard-opens: leaves other keys, and those keys outside its area, to the page", () => {
      page();
      expect(key(link("report"), "F10")).toBe(true);
      expect(key(link("report"), "F10", { shiftKey: true, ctrlKey: true })).toBe(true);
      expect(key(screen.getByRole("button", { name: "After" }), "ContextMenu")).toBe(true);
      expect(isOpen()).toBe(false);
    });
  });

  describe("long press", () => {
    it.each(["touch", "pen"])("context-menu/long-press: opens after 500ms with a %s", (pointerType) => {
      const { onOpen } = page();
      vi.useFakeTimers();
      press("pointerdown", link("report"), { pointerType });
      vi.advanceTimersByTime(499);
      expect(isOpen()).toBe(false);
      vi.advanceTimersByTime(1);
      expect(onOpen).toHaveBeenCalledExactlyOnceWith("report");
      expect(at()).toEqual({ left: 300, top: 300 });
    });

    it("context-menu/long-press: opens once where the browser sends contextmenu for it too, before or after", () => {
      const { onOpen } = page();
      const contextmenu = () => link("report").dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      hold(link("report"));
      expect(contextmenu()).toBe(false);
      press("pointerup", link("report"));
      press("pointerdown", link("report"));
      contextmenu();
      vi.advanceTimersByTime(500);
      expect(onOpen).toHaveBeenCalledTimes(2);
    });

    it("context-menu/long-press: never opens for a held mouse button, a short tap, a second finger or a text field", () => {
      page();
      vi.useFakeTimers();
      press("pointerdown", link("report"), { pointerType: "mouse" });
      vi.advanceTimersByTime(600);
      press("pointerdown", link("report"));
      press("pointerup", link("report"));
      vi.advanceTimersByTime(600);
      press("pointerdown", link("report"));
      link("report").dispatchEvent(new PointerEvent("pointerdown", { isPrimary: false, pointerType: "touch", bubbles: true }));
      vi.advanceTimersByTime(600);
      press("pointerdown", screen.getByRole("textbox", { name: "Name" }));
      vi.advanceTimersByTime(600);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/scroll-opens-nothing: opens nothing once a finger moves more than 10px, or the browser takes it to scroll", () => {
      page();
      vi.useFakeTimers();
      press("pointerdown", link("report"));
      press("pointermove", link("report"), { y: 311 });
      vi.advanceTimersByTime(600);
      expect(isOpen()).toBe(false);
      press("pointerdown", link("report"));
      press("pointercancel", link("report"));
      vi.advanceTimersByTime(600);
      expect(isOpen()).toBe(false);
      press("pointerdown", link("report"));
      press("pointermove", link("report"), { y: 309 });
      vi.advanceTimersByTime(600);
      expect(isOpen()).toBe(true);
    });

    it("context-menu/lift-does-nothing: follows no link, moves no focus and stays open as the finger lifts", () => {
      const { onLink } = page();
      hold(link("report"));
      expect(lift(link("report")).moved).toBe(false);
      expect(onLink).not.toHaveBeenCalled();
      expect(isOpen()).toBe(true);
      expect(item("Open")).toHaveFocus();
    });

    it("context-menu/lift-does-nothing: runs no item under the finger, and the next tap runs one", () => {
      const { onRename } = page();
      hold(link("report"));
      lift(item("Rename"));
      expect(onRename).not.toHaveBeenCalled();
      press("pointerdown", item("Rename"));
      lift(item("Rename"));
      expect(onRename).toHaveBeenCalledOnce();
    });

    it("context-menu/lift-does-nothing: hears a click of its own that comes later, as a screen reader sends", () => {
      const { onRename } = page();
      hold(link("report"));
      press("pointerup", link("report"));
      vi.advanceTimersByTime(300);
      item("Rename").click();
      expect(onRename).toHaveBeenCalledOnce();
    });

    it("context-menu/lift-does-nothing: stays open as the button of a right-click lifts, outside it too", () => {
      page();
      rightClick(byId("report"));
      expect(isOpen()).toBe(true);
      expect(item("Open")).toHaveFocus();
    });
  });

  describe("placement", () => {
    it("context-menu/at-pointer: puts its start corner at the pointer, in both directions", () => {
      page();
      rightClick(byId("report"), { x: 300, y: 250 });
      expect(at()).toEqual({ left: 300, top: 250 });
      document.documentElement.dir = "rtl";
      rightClick(byId("photo"), { x: 300, y: 250 });
      expect(at()).toEqual({ left: 100, top: 250 });
    });

    it("context-menu/beside-focus: goes under the thing with focus, lined up with its start edge", () => {
      page();
      boxes.set(link("report"), { left: 300, top: 100, width: 80, height: 20 });
      link("report").focus();
      key(link("report"), "ContextMenu");
      expect(at()).toEqual({ left: 300, top: 124 });
      key(item("Open"), "Escape");
      document.documentElement.dir = "rtl";
      key(link("report"), "ContextMenu");
      expect(at()).toEqual({ left: 180, top: 124 });
    });

    it.each(["ltr", "rtl"])("context-menu/on-screen: stays inside the viewport at every corner, %s", (dir) => {
      page();
      document.documentElement.dir = dir;
      for (const x of [2, 998]) {
        for (const y of [2, 798]) {
          rightClick(byId("report"), { x, y });
          const { left, top } = at();
          expect(left).toBeGreaterThanOrEqual(8);
          expect(top).toBeGreaterThanOrEqual(8);
          expect(left + size.width).toBeLessThanOrEqual(992);
          expect(top + size.height).toBeLessThanOrEqual(792);
        }
      }
    });

    it("context-menu/on-screen: flips to the other side of the pointer when only that side has room", () => {
      page();
      rightClick(byId("report"), { x: 900, y: 700 });
      expect(at()).toEqual({ left: 700, top: 540 });
    });

    it("context-menu/fits-screen: starts at the screen's edge when it's as tall as a 320 × 256 screen allows", () => {
      viewport(320, 256);
      size = { width: 288, height: 240 };
      page();
      rightClick(byId("report"), { x: 200, y: 128 });
      expect(at()).toEqual({ left: 24, top: 8 });
    });

    it("context-menu/follows-thing: moves with the thing as the page scrolls, and stops once it closes", () => {
      page();
      boxes.set(byId("report"), { left: 100, top: 200, width: 400, height: 40 });
      rightClick(byId("report"), { x: 150, y: 210 });
      boxes.set(byId("report"), { left: 100, top: 120, width: 400, height: 40 });
      fireEvent.scroll(document);
      expect(at()).toEqual({ left: 150, top: 130 });
      key(item("Open"), "Escape");
      boxes.set(byId("report"), { left: 100, top: 0, width: 400, height: 40 });
      fireEvent.scroll(document);
      expect(at()).toEqual({ left: 150, top: 130 });
    });

    it("context-menu/follows-thing: stays where it is when the thing leaves the page", () => {
      page();
      rightClick(byId("report"), { x: 150, y: 210 });
      byId("report").remove();
      fireEvent.scroll(document);
      expect(at()).toEqual({ left: 150, top: 210 });
    });

    it("context-menu/thing-marked: marks the thing it's open for until it closes", () => {
      page();
      rightClick(byId("report"));
      expect(byId("report")).toHaveAttribute("data-context-open");
      rightClick(byId("photo"));
      expect(byId("report")).not.toHaveAttribute("data-context-open");
      expect(byId("photo")).toHaveAttribute("data-context-open");
      key(item("Open"), "Escape");
      expect(document.querySelector("[data-context-open]")).toBeNull();
    });
  });

  describe("focus", () => {
    it("context-menu/focus-first-item: moves focus to its first item, however it opens", () => {
      page();
      rightClick(byId("report"));
      expect(item("Open")).toHaveFocus();
      key(item("Open"), "Escape");
      hold(byId("report"));
      expect(item("Open")).toHaveFocus();
    });

    // A folder has an item before the others, which the page adds once `open` has fired.
    function changing() {
      const folder = ref(false);
      const result = page({
        items: () => [folder.value ? h(DropdownMenuItem, { key: "expand" }, () => "Expand") : null, h(DropdownMenuItem, { key: "open" }, () => "Open"), h(DropdownMenuItem, { key: "rename" }, () => "Rename")],
      });
      return { ...result, folder };
    }

    it("context-menu/focus-first-item: stays on the first item when the page adds one before it, however late", async () => {
      const { folder } = changing();
      rightClick(byId("report"));
      expect(item("Open")).toHaveFocus();
      folder.value = true;
      await nextTick();
      await nextTick();
      expect(item("Expand")).toHaveFocus();
    });

    it.each([
      ["press a key", () => key(item("Open"), "ArrowDown")],
      ["point at an item", () => press("pointermove", item("Rename"), { pointerType: "mouse" })],
    ])("context-menu/focus-first-item: leaves focus where people put it once they %s", async (_, act) => {
      const { folder } = changing();
      rightClick(byId("report"));
      act();
      expect(item("Rename")).toHaveFocus();
      folder.value = true;
      await nextTick();
      await nextTick();
      expect(item("Rename")).toHaveFocus();
    });

    it("context-menu/focus-first-item: goes to the first item when the one with focus goes away", async () => {
      const { folder } = changing();
      folder.value = true;
      await nextTick();
      rightClick(byId("report"));
      key(item("Expand"), "ArrowDown");
      key(item("Open"), "Home");
      folder.value = false;
      await nextTick();
      await nextTick();
      expect(item("Open")).toHaveFocus();
    });

    it.each(["Escape", "Tab"])("context-menu/focus-return: gives focus back to the control people pressed with %s", (name) => {
      page();
      rightClick(more("report"));
      expect(key(item("Open"), name)).toBe(name === "Tab");
      expect(isOpen()).toBe(false);
      expect(more("report")).toHaveFocus();
    });

    it("context-menu/focus-return: gives focus back before the item's action runs", async () => {
      const focused = vi.fn();
      page({ items: () => h(DropdownMenuItem, { onSelect: () => focused(document.activeElement, isOpen()) }, () => "Rename") });
      rightClick(link("report"));
      await userEvent.click(item("Rename"));
      expect(focused).toHaveBeenCalledExactlyOnceWith(link("report"), false);
    });

    it("context-menu/focus-return: from a thing's plain text, goes to its first control that shows, wherever focus was", () => {
      page();
      screen.getByRole("button", { name: "After" }).focus();
      hold(byId("report-text"));
      key(item("Open"), "Escape");
      expect(link("report")).toHaveFocus();
    });

    it("context-menu/focus-return: goes to the thing people right-clicked when another one's More actions menu was open", async () => {
      page();
      await fireEvent.click(more("report"));
      expect(item("Share")).toHaveFocus();
      rightClick(byId("photo-text"));
      key(item("Open"), "Escape");
      expect(link("photo")).toHaveFocus();
    });

    it("context-menu/focus-return: keeps to what had focus in the thing already", () => {
      page();
      more("report").focus();
      rightClick(byId("report-text"));
      key(item("Open"), "Escape");
      expect(more("report")).toHaveFocus();
    });

    it("context-menu/focus-return: goes to a thing that takes focus, and never to a focusable element around it", () => {
      page({ area: () => h("li", { tabindex: "0" }, h("div", { "data-context-value": "a", "data-testid": "a" }, [h("span", { "data-testid": "text" }, "a"), h("a", { href: "#a" }, "link")])) });
      rightClick(byId("text"));
      key(item("Open"), "Escape");
      expect(link("link")).toHaveFocus();
      byId("a").tabIndex = -1;
      link("link").blur();
      rightClick(byId("text"));
      key(item("Open"), "Escape");
      expect(byId("a")).toHaveFocus();
    });

    it("context-menu/focus-return: gives focus back to what had it before for a thing with nothing to focus", () => {
      page();
      const after = screen.getByRole("button", { name: "After" });
      after.focus();
      rightClick(byId("note"));
      key(item("Open"), "Escape");
      expect(after).toHaveFocus();
    });

    it("context-menu/focus-return: never loses focus when your code hides it or takes it off the page", () => {
      const { unmount, onClose } = page();
      rightClick(link("report"));
      el().hidePopover();
      expect(link("report")).toHaveFocus();
      expect(onClose).toHaveBeenLastCalledWith("closed");
      rightClick(link("report"));
      onClose.mockClear();
      unmount();
      expect(onClose).not.toHaveBeenCalled();
      expect(document.querySelector("[data-context-open]")).toBeNull();
    });
  });

  describe("closing", () => {
    it("context-menu/contain-escape: takes the Escape that closes it, so a Dialog around it stays open", () => {
      const onDialogClose = vi.fn();
      const heard = vi.fn();
      render({
        render: () =>
          h(Dialog, { id: "d", title: "Files", open: true, onClose: onDialogClose, onKeydown: (event: KeyboardEvent) => event.key === "Escape" && heard() }, () => [
            h("div", { id: "files" }, h("a", { href: "#a", "data-context-value": "a" }, "a")),
            h(ContextMenu, { id: "m", area: "files", label: "File actions" }, () => h(DropdownMenuItem, null, () => "Open")),
            h("button", { type: "button" }, "Elsewhere"),
          ]),
      });
      const show = () => key(link("a"), "ContextMenu");
      show();
      show();
      expect(key(item("Open"), "Escape")).toBe(false);
      expect(isOpen()).toBe(false);
      show();
      // Focus elsewhere in the Dialog, like after your code moved it.
      const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
      elsewhere.focus();
      key(elsewhere, "Escape");
      expect(isOpen()).toBe(false);
      expect(link("a")).toHaveFocus();
      // Not even a layer that ignores whether the key was handled hears it.
      expect(heard).not.toHaveBeenCalled();
      expect(onDialogClose).not.toHaveBeenCalled();
      key(link("a"), "Escape");
      expect(onDialogClose).toHaveBeenCalledOnce();
    });

    it("context-menu/light-dismiss: closes on a press that starts and ends outside, and leaves focus there", () => {
      const { onClose } = page();
      const after = screen.getByRole("button", { name: "After" });
      rightClick(byId("report"));
      press("pointerdown", after, { pointerType: "mouse" });
      expect(isOpen()).toBe(true);
      after.focus();
      press("pointerup", after, { pointerType: "mouse" });
      expect(isOpen()).toBe(false);
      expect(after).toHaveFocus();
      expect(onClose).toHaveBeenCalledExactlyOnceWith("outside");
    });

    it("context-menu/light-dismiss: stays open for a press that drifts in or out", () => {
      page();
      const after = screen.getByRole("button", { name: "After" });
      rightClick(byId("report"));
      press("pointerdown", after);
      press("pointerup", item("Open"));
      press("pointerdown", item("Open"));
      press("pointerup", after);
      expect(isOpen()).toBe(true);
    });

    it("context-menu/light-dismiss: closes on a right-click that opens the browser's menu", () => {
      page();
      rightClick(byId("report"));
      expect(rightClick(byId("space")).native).toBe(true);
      expect(isOpen()).toBe(false);
    });

    it("context-menu/close-event: says why it closed, once it has", async () => {
      const { onClose } = page();
      onClose.mockImplementation(() => expect(isOpen()).toBe(false));
      const reasons: Array<[string, () => unknown]> = [
        ["escape", () => key(item("Open"), "Escape")],
        ["tab", () => key(item("Open"), "Tab")],
        ["select", () => userEvent.click(item("Rename"))],
        ["outside", () => (press("pointerdown", document.body), press("pointerup", document.body))],
        ["closed", () => el().hidePopover()],
      ];
      for (const [reason, act] of reasons) {
        rightClick(byId("report"));
        await act();
        expect(onClose).toHaveBeenLastCalledWith(reason);
      }
      expect(onClose).toHaveBeenCalledTimes(reasons.length);
    });

    it("context-menu/close-event: closes with the Dialog around it", () => {
      const onClose = vi.fn();
      render({
        render: () => h("dialog", { open: true }, [h("a", { id: "a", href: "#a", "data-context-value": "a" }, "a"), h(ContextMenu, { id: "m", area: "a", label: "File actions", onClose })]),
      });
      rightClick(link("a"));
      document.querySelector("dialog")!.close();
      expect(isOpen()).toBe(false);
      expect(onClose).toHaveBeenCalledExactlyOnceWith("closed");
    });

    it("context-menu/back-button: closes on the browser's close request, and stops asking for one once closed", () => {
      const watchers: Array<{ onclose: () => void; destroy: ReturnType<typeof vi.fn> }> = [];
      vi.stubGlobal(
        "CloseWatcher",
        class {
          onclose = () => {};
          destroy = vi.fn();
          constructor() {
            watchers.push(this);
          }
        },
      );
      const { onClose } = page();
      rightClick(link("report"));
      watchers[0]?.onclose();
      expect(onClose).toHaveBeenCalledExactlyOnceWith("closed");
      expect(link("report")).toHaveFocus();
      expect(watchers[0]?.destroy).toHaveBeenCalled();
      vi.unstubAllGlobals();
    });
  });

  describe("one menu, for one thing", () => {
    it("context-menu/open-event: fires open with the thing's value before it shows", () => {
      const { onOpen } = page();
      onOpen.mockImplementation(() => expect(isOpen()).toBe(false));
      rightClick(link("photo"));
      expect(onOpen).toHaveBeenCalledExactlyOnceWith("photo");
    });

    it.each([false, true])("context-menu/one-at-a-time: moves to another thing, on its first item, on Windows: %s", (windows) => {
      const { onOpen, onClose } = page();
      rightClick(byId("report"), {}, windows);
      key(item("Open"), "End");
      rightClick(link("photo"), { x: 100, y: 120 }, windows);
      expect(shown.size).toBe(1);
      expect(at()).toEqual({ left: 100, top: 120 });
      expect(item("Open")).toHaveFocus();
      expect(onOpen).toHaveBeenLastCalledWith("photo");
      expect(onClose).not.toHaveBeenCalled();
      key(item("Open"), "Escape");
      expect(link("photo")).toHaveFocus();
    });

    it("context-menu/one-at-a-time: closes an open Dropdown Menu, with outside", async () => {
      const onClose = vi.fn();
      page({
        area: () => h("li", { "data-context-value": "a", "data-testid": "a" }, [h("button", { popovertarget: "d" }, "More"), h(DropdownMenu, { id: "d", onClose }, () => h(DropdownMenuItem, null, () => "Share"))]),
      });
      await fireEvent.click(screen.getByRole("button", { name: "More" }));
      rightClick(byId("a"));
      expect([...shown]).toEqual([el()]);
      expect(onClose).toHaveBeenCalledExactlyOnceWith("outside");
    });

    it("context-menu/one-at-a-time: closes for a Dropdown Menu your code opens", () => {
      const { onClose } = page();
      rightClick(byId("report"));
      const other = document.getElementById("photo-actions")!;
      other.showPopover();
      expect([...shown]).toEqual([other]);
      expect(onClose).toHaveBeenCalledExactlyOnceWith("outside");
    });

    it("context-menu/nested-areas: opens only the innermost area's menu, and closes the outer one", () => {
      const onBoard = vi.fn();
      const onCard = vi.fn();
      render({
        render: () => [
          h("div", { id: "board" }, h("section", { "data-context-value": "todo", "data-testid": "column" }, h("div", { id: "cards" }, [h("article", { "data-context-value": "card", "data-testid": "card" }), h("p", { "data-testid": "gap" })]))),
          h(ContextMenu, { id: "board-menu", area: "board", label: "Column actions", onOpen: onBoard }),
          h(ContextMenu, { id: "card-menu", area: "cards", label: "Card actions", onOpen: onCard }),
        ],
      });
      rightClick(byId("column"));
      expect(onBoard).toHaveBeenCalledExactlyOnceWith("todo");
      rightClick(byId("card"));
      expect(onCard).toHaveBeenCalledExactlyOnceWith("card");
      expect(onBoard).toHaveBeenCalledOnce();
      expect([...shown].map((menu) => menu.id)).toEqual(["card-menu"]);
      expect(rightClick(byId("gap")).native).toBe(true);
      expect(shown.size).toBe(0);
    });

    it("context-menu/area-by-id: finds things and areas added later, and a new area when the prop changes", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const later = ref(false);
      const area = ref("files");
      render({
        render: () => [
          h(ContextMenu, { id: "m", area: area.value, label: "File actions" }),
          later.value && [h("div", { id: "files" }, h("p", { "data-context-value": "a", "data-testid": "a" })), h("div", { id: "other" }, h("p", { "data-context-value": "b", "data-testid": "b" }))],
        ],
      });
      later.value = true;
      await nextTick();
      expect(rightClick(byId("a")).native).toBe(false);
      expect(rightClick(byId("b")).native).toBe(true);
      area.value = "other";
      await nextTick();
      expect(rightClick(byId("a")).native).toBe(true);
      expect(rightClick(byId("b")).native).toBe(false);
    });
  });

  describe("development warnings", () => {
    it("context-menu/dev-warnings: warns when nothing has the area's id, and when an item has no text", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render({ render: () => h(ContextMenu, { id: "m", area: "nowhere", label: "File actions" }, () => h(DropdownMenuItem, null, () => "")) });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('no element has the id "nowhere"'), el());
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("has an item with no text"), expect.anything());
    });

    it("context-menu/dev-warnings: stays quiet when it's built as the page shows", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      page();
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
