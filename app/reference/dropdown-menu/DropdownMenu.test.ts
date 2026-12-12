import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref } from "vue";
import type { VNodeChild } from "vue";
import Dialog from "../dialog/Dialog.vue";
import Tooltip from "../tooltip/Tooltip.vue";
import type { TooltipTrigger } from "../tooltip/Tooltip.vue";
import DropdownMenu from "./DropdownMenu.vue";
import type { DropdownMenuProps } from "./DropdownMenu.vue";
import DropdownMenuCheckboxItem from "./DropdownMenuCheckboxItem.vue";
import DropdownMenuGroup from "./DropdownMenuGroup.vue";
import DropdownMenuItem from "./DropdownMenuItem.vue";
import DropdownMenuRadioGroup from "./DropdownMenuRadioGroup.vue";
import DropdownMenuRadioItem from "./DropdownMenuRadioItem.vue";
import DropdownMenuSeparator from "./DropdownMenuSeparator.vue";

// jsdom has no Popover API, so these stand in for the parts the menu relies on, as in the
// Popover's tests: showing and hiding with `beforetoggle` and `toggle`, giving focus back to
// whatever had it when focus was inside, a `popovertarget` button toggling its popover, and
// the closes the browser makes itself, for an Escape nobody canceled and a press outside.
// They can't put it in the top layer or place it, which the checklist checks in a browser.
const shown = new Set<HTMLElement>();
const previous = new Map<HTMLElement, Element | null>();
// `toggle` comes a task after `beforetoggle`, and Chrome runs people's keys first, so a key
// pressed right after Enter can arrive before it. This holds it back, as Chrome does.
let deferToggle = false;

function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null, focusPrevious = true) {
  const oldState = newState === "open" ? "closed" : "open";
  el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState, oldState, source }));
  if (newState === "open") {
    shown.add(el);
    previous.set(el, document.activeElement);
  } else {
    shown.delete(el);
    const before = previous.get(el);
    if (focusPrevious && el.contains(document.activeElement) && before instanceof HTMLElement) {
      before.focus();
    }
  }
  el.style.display = newState === "open" ? "flex" : "";
  const fire = () => el.dispatchEvent(Object.assign(new Event("toggle"), { newState, oldState, source }));
  if (deferToggle && newState === "open") {
    // A browser drops a waiting toggle once the popover closes, leaving only the close's.
    setTimeout(() => shown.has(el) && fire());
  } else {
    fire();
  }
}

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement, options?: { source?: HTMLElement }) {
    if (!shown.has(this)) {
      toggle(this, "open", options?.source ?? null);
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
      queueMicrotask(() => toggle(target, shown.has(target) ? "closed" : "open", invoker));
    }
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      queueMicrotask(() => [...shown].at(-1)?.hidePopover());
    }
  });
  let down: EventTarget | null = null;
  document.addEventListener("pointerdown", (event) => (down = event.target), true);
  document.addEventListener("pointerup", (event) => {
    const outside = (target: EventTarget | null) =>
      [...shown].filter((el) => !el.contains(target as Node) && !(target as Element).closest(`[popovertarget="${el.id}"]`));
    const pressed = outside(down);
    queueMicrotask(() =>
      outside(event.target)
        .filter((el) => pressed.includes(el))
        .forEach((el) => toggle(el, "closed", null, false)),
    );
  });
});

afterEach(() => {
  shown.clear();
  vi.restoreAllMocks();
});

const settle = () =>
  new Promise((resolve) => {
    setTimeout(resolve);
  });

// RESEARCH's fixture: a "More actions" button that opens Edit, Duplicate and Archive, a
// separator, a Show archived checkbox item, a separator and Delete, with a link after them.
function page(props: Partial<DropdownMenuProps> & Record<string, unknown> = {}, items?: () => VNodeChild) {
  const onClose = vi.fn();
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  const showArchived = ref(false);
  const result = render({
    render: () => [
      h("button", { type: "button", popovertarget: "actions", "aria-haspopup": "menu" }, "More actions"),
      h(DropdownMenu, { id: "actions", onClose, ...props }, {
        default:
          items ??
          (() => [
            h(DropdownMenuItem, { shortcut: "⌘E", onSelect: onEdit }, () => "Edit"),
            h(DropdownMenuItem, null, () => "Duplicate"),
            h(DropdownMenuItem, { disabled: true }, () => "Archive"),
            h(DropdownMenuSeparator),
            h(
              DropdownMenuCheckboxItem,
              { checked: showArchived.value, "onUpdate:checked": (value: boolean) => (showArchived.value = value) },
              () => "Show archived",
            ),
            h(DropdownMenuSeparator),
            h(DropdownMenuItem, { destructive: true, onSelect: onDelete }, () => "Delete file"),
          ]),
      }),
      h("a", { href: "#files" }, "Files"),
    ],
  });
  return { ...result, onClose, onEdit, onDelete, showArchived };
}

const trigger = () => screen.getByRole("button", { name: "More actions" });
const menu = () => screen.getByRole("menu", { name: "More actions" });
const item = (name: string) => screen.getByRole("menuitem", { name });
const el = () => document.querySelector<HTMLElement>(".dropdown-menu")!;

async function openWith(user: ReturnType<typeof userEvent.setup>) {
  await user.click(trigger());
  await settle();
}

describe("DropdownMenu", () => {
  describe("dropdown-menu/role-and-name, dropdown-menu/menu-named: roles and names", () => {
    it("dropdown-menu/role-and-name: is a menu named by its trigger, with items found by role and name", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      expect(menu()).toHaveAttribute("role", "menu");
      expect(within(menu()).getAllByRole("menuitem").map((node) => node.textContent)).toEqual(["Edit⌘E", "Duplicate", "Archive", "Delete file"]);
      expect(screen.getByRole("menuitemcheckbox", { name: "Show archived" })).toBeInTheDocument();
    });

    it("dropdown-menu/menu-named: points aria-labelledby at its trigger, giving it an ID made from the menu's when it has none", async () => {
      page();
      await nextTick();
      expect(trigger().id).toBe("actions-trigger");
      expect(el()).toHaveAttribute("aria-labelledby", "actions-trigger");
    });

    it("dropdown-menu/menu-roles: is a div with role menu, never <menu>, and its items are menuitems", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      expect(menu().tagName).toBe("DIV");
      expect(document.querySelector("menu")).toBeNull();
    });
  });

  describe("dropdown-menu/hidden-when-closed and the native popover", () => {
    it("dropdown-menu/hidden-when-closed: isn't in the accessibility tree while it's closed", () => {
      page();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(screen.queryByRole("menuitem")).toBeNull();
    });

    it("dropdown-menu/native-popover: is a popover auto element that its trigger opens with popovertarget", async () => {
      const user = userEvent.setup();
      page();
      expect(el()).toHaveAttribute("popover", "auto");
      expect(trigger()).toHaveAttribute("popovertarget", "actions");
      await openWith(user);
      expect(menu()).toBeVisible();
    });

    it("dropdown-menu/non-modal: leaves everything around it alone while it's open, with no dialog wrapper", async () => {
      const user = userEvent.setup();
      const { container } = page();
      await openWith(user);
      expect(container.querySelector("[inert], [aria-hidden='true']:not([data-slot])")).toBeNull();
      expect(screen.getByRole("link", { name: "Files" })).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("dropdown-menu/after-trigger: is rendered right after its trigger, never portaled", () => {
      page();
      expect(trigger().nextElementSibling).toBe(el());
    });
  });

  describe("dropdown-menu/trigger-expanded: the trigger's state", () => {
    it("dropdown-menu/trigger-expanded: keeps aria-expanded on its trigger in step with every open and close", async () => {
      const user = userEvent.setup();
      page();
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      await openWith(user);
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
      await user.keyboard("{Escape}");
      await settle();
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
    });
  });

  describe("opening", () => {
    it("dropdown-menu/opens-on-click: opens on click, never on pointerdown", async () => {
      page();
      fireEvent.pointerDown(trigger());
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      await fireEvent.click(trigger());
      await settle();
      expect(menu()).toBeVisible();
    });

    it("dropdown-menu/focus-first-item: moves focus to the first item when a click opens it", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      expect(item("Edit")).toHaveFocus();
    });

    it.each(["{Enter}", " ", "{ArrowDown}"])("dropdown-menu/trigger-keys: opens on the first item with %s on the trigger", async (key) => {
      const user = userEvent.setup();
      page();
      trigger().focus();
      await user.keyboard(key);
      await settle();
      expect(item("Edit")).toHaveFocus();
    });

    it("dropdown-menu/focus-first-item: acts on the first item for a key that comes before the browser's toggle event", async () => {
      deferToggle = true;
      try {
        const user = userEvent.setup({ delay: null });
        const { onClose } = page();
        trigger().focus();
        await user.keyboard("{Enter}{ArrowDown}");
        await settle();
        expect(item("Duplicate")).toHaveFocus();
        await user.keyboard("{Escape}");
        await settle();
        trigger().focus();
        await user.keyboard("{Enter}{Escape}");
        await settle();
        expect(screen.queryByRole("menu")).toBeNull();
        expect(trigger()).toHaveFocus();
        expect(onClose).toHaveBeenLastCalledWith("escape");
      } finally {
        deferToggle = false;
      }
    });

    it("dropdown-menu/trigger-keys: opens on the last item with ArrowUp on the trigger", async () => {
      const user = userEvent.setup();
      page();
      trigger().focus();
      await user.keyboard("{ArrowUp}");
      await settle();
      expect(item("Delete file")).toHaveFocus();
    });
  });

  describe("moving between items", () => {
    it("dropdown-menu/roving-focus: gives every item tabindex -1, leaves only the trigger in the tab order, and uses no aria-activedescendant", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      for (const node of menu().querySelectorAll("[role^='menuitem']")) {
        expect(node).toHaveAttribute("tabindex", "-1");
      }
      expect(document.querySelector("[aria-activedescendant]")).toBeNull();
    });

    it("dropdown-menu/arrow-keys: moves focus with ArrowDown and ArrowUp, skipping separators", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(screen.getByRole("menuitemcheckbox", { name: "Show archived" })).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(item("Archive")).toHaveFocus();
    });

    it("dropdown-menu/wraps: wraps from the last item to the first and back", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      await user.keyboard("{ArrowUp}");
      expect(item("Delete file")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(item("Edit")).toHaveFocus();
    });

    it("dropdown-menu/home-end: moves focus to the first item with Home and the last with End", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      await user.keyboard("{End}");
      expect(item("Delete file")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(item("Edit")).toHaveFocus();
    });

    it("dropdown-menu/typeahead: moves to the next item that starts with what was typed, and cycles on a repeated letter", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      await user.keyboard("d");
      expect(item("Duplicate")).toHaveFocus();
      await user.keyboard("d");
      expect(item("Delete file")).toHaveFocus();
      // Past the half second typeahead waits for the next letter.
      await new Promise((resolve) => {
        setTimeout(resolve, 550);
      });
      await user.keyboard("sh");
      expect(screen.getByRole("menuitemcheckbox", { name: "Show archived" })).toHaveFocus();
    });

    it("dropdown-menu/disabled-focusable: reaches a disabled item, marked with aria-disabled rather than disabled, with arrows and typeahead", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      expect(item("Archive")).toHaveAttribute("aria-disabled", "true");
      expect(item("Archive")).not.toBeDisabled();
      await user.keyboard("a");
      expect(item("Archive")).toHaveFocus();
      await user.keyboard("{Home}{ArrowDown}{ArrowDown}");
      expect(item("Archive")).toHaveFocus();
    });

    it("dropdown-menu/typeahead-ignores-modifiers: leaves keys pressed with Control, Meta or Alt to the page", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      const reached = vi.fn();
      window.addEventListener("keydown", (event) => reached(event.defaultPrevented), { once: true });
      await user.keyboard("{Control>}d{/Control}");
      expect(item("Edit")).toHaveFocus();
      expect(reached).toHaveBeenCalledWith(false);
      await user.keyboard("{Meta>}d{/Meta}{Alt>}d{/Alt}");
      expect(item("Edit")).toHaveFocus();
    });

    it("dropdown-menu/hover-mouse-only: moves focus to an item a mouse moves over, never for touch or a pen", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      item("Duplicate").dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", bubbles: true }));
      item("Duplicate").dispatchEvent(new PointerEvent("pointermove", { pointerType: "pen", bubbles: true }));
      expect(item("Edit")).toHaveFocus();
      item("Duplicate").dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", bubbles: true }));
      expect(item("Duplicate")).toHaveFocus();
    });
  });

  describe("running items", () => {
    it("dropdown-menu/enter-runs: runs the focused item with Enter and closes", async () => {
      const user = userEvent.setup();
      const { onEdit, onClose } = page();
      await openWith(user);
      await user.keyboard("{Enter}");
      await settle();
      expect(onEdit).toHaveBeenCalledOnce();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(onClose).toHaveBeenCalledWith("select");
    });

    it("dropdown-menu/space-on-checkable: toggles a checkbox item with Space or a click and stays open, while Space on a plain item runs it and closes", async () => {
      const user = userEvent.setup();
      const { showArchived, onEdit } = page();
      await openWith(user);
      const checkbox = () => screen.getByRole("menuitemcheckbox", { name: "Show archived" });
      checkbox().focus();
      await user.keyboard(" ");
      await settle();
      expect(showArchived.value).toBe(true);
      expect(checkbox()).toHaveFocus();
      await user.click(checkbox());
      await settle();
      expect(showArchived.value).toBe(false);
      expect(menu()).toBeVisible();
      item("Edit").focus();
      await user.keyboard(" ");
      await settle();
      expect(onEdit).toHaveBeenCalledOnce();
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("dropdown-menu/enter-runs: toggles a checkbox item with Enter and closes", async () => {
      const user = userEvent.setup();
      const { showArchived } = page();
      await openWith(user);
      screen.getByRole("menuitemcheckbox", { name: "Show archived" }).focus();
      await user.keyboard("{Enter}");
      await settle();
      expect(showArchived.value).toBe(true);
      expect(screen.queryByRole("menu")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("dropdown-menu/space-on-checkable: checks a radio item with Space and stays open", async () => {
      const user = userEvent.setup();
      const sort = ref("name");
      page({}, () =>
        h(DropdownMenuRadioGroup, { label: "Sort by", modelValue: sort.value, "onUpdate:modelValue": (value?: string) => (sort.value = value!) }, () => [
          h(DropdownMenuRadioItem, { value: "name" }, () => "Name"),
          h(DropdownMenuRadioItem, { value: "date" }, () => "Date"),
        ]),
      );
      await openWith(user);
      await user.keyboard("{ArrowDown} ");
      await settle();
      expect(sort.value).toBe("date");
      expect(screen.getByRole("menuitemradio", { name: "Date" })).toHaveAttribute("aria-checked", "true");
      expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "false");
      expect(menu()).toBeVisible();
    });

    it("dropdown-menu/runs-on-click: runs nothing on a press that slides off the item", async () => {
      const user = userEvent.setup();
      const { onEdit } = page();
      await openWith(user);
      await user.pointer([{ keys: "[MouseLeft>]", target: item("Edit") }, { target: item("Duplicate") }, { keys: "[/MouseLeft]" }]);
      await settle();
      expect(onEdit).not.toHaveBeenCalled();
      await user.click(item("Edit"));
      expect(onEdit).toHaveBeenCalledOnce();
    });

    it("dropdown-menu/focus-trigger-first: gives focus to the trigger and closes before the item's action runs", async () => {
      const user = userEvent.setup();
      const seen: Array<unknown> = [];
      page({}, () =>
        h(DropdownMenuItem, { onSelect: () => seen.push(document.activeElement, el().style.display) }, () => "Rename"),
      );
      await openWith(user);
      await user.keyboard("{Enter}");
      expect(seen).toEqual([trigger(), ""]);
    });

    it("dropdown-menu/focus-trigger-first: closes first for a checkbox item that takes Enter, too", async () => {
      const user = userEvent.setup();
      const seen: Array<unknown> = [];
      page({}, () => h(DropdownMenuCheckboxItem, { onSelect: () => seen.push(document.activeElement, el().style.display) }, () => "Pinned"));
      await openWith(user);
      await user.keyboard("{Enter}");
      expect(seen).toEqual([trigger(), ""]);
    });

    it("dropdown-menu/disabled-inert: does nothing on Enter, Space or a click on a disabled item, and stays open", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      const checked = ref(false);
      page({}, () => [
        h(DropdownMenuItem, { disabled: true, onSelect }, () => "Archive"),
        h(DropdownMenuCheckboxItem, { disabled: true, checked: checked.value, "onUpdate:checked": (value: boolean) => (checked.value = value) }, () => "Pinned"),
      ]);
      await openWith(user);
      await user.keyboard("{Enter} ");
      await user.click(item("Archive"));
      screen.getByRole("menuitemcheckbox", { name: "Pinned" }).focus();
      await user.keyboard("{Enter} ");
      await settle();
      expect(onSelect).not.toHaveBeenCalled();
      expect(checked.value).toBe(false);
      expect(menu()).toBeVisible();
    });
  });

  describe("closing", () => {
    it("dropdown-menu/escape: closes on Escape and gives focus to the trigger", async () => {
      const user = userEvent.setup();
      const { onClose } = page();
      await openWith(user);
      await user.keyboard("{ArrowDown}{Escape}");
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(trigger()).toHaveFocus();
      expect(onClose).toHaveBeenCalledWith("escape");
    });

    it("dropdown-menu/escape: closes on Escape with focus on its trigger too", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      trigger().focus();
      await user.keyboard("{Escape}");
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // Safari doesn't focus a button on a click, so these open the menu with focus elsewhere,
    // and only the menu gives focus to the trigger.
    it("dropdown-menu/escape: gives focus to the trigger after Escape, when a click didn't focus it", async () => {
      page();
      (document.activeElement as HTMLElement | null)?.blur();
      fireEvent.click(trigger());
      await settle();
      expect(trigger()).not.toHaveFocus();
      await userEvent.setup().keyboard("{Escape}");
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("dropdown-menu/focus-trigger-first: gives focus to the trigger after Enter on an item, when a click didn't focus it", async () => {
      const { onEdit } = page();
      (document.activeElement as HTMLElement | null)?.blur();
      fireEvent.click(trigger());
      await settle();
      await userEvent.setup().keyboard("{Enter}");
      await settle();
      expect(onEdit).toHaveBeenCalledOnce();
      expect(trigger()).toHaveFocus();
    });

    it("dropdown-menu/contain-escape: keeps the Escape that closes it from the page around it", async () => {
      const user = userEvent.setup();
      const outer = vi.fn();
      document.body.addEventListener("keydown", outer);
      try {
        page();
        await openWith(user);
        await user.keyboard("{Escape}");
        await settle();
        expect(screen.queryByRole("menu")).toBeNull();
        expect(outer).not.toHaveBeenCalled();
      } finally {
        document.body.removeEventListener("keydown", outer);
      }
    });

    it("dropdown-menu/contain-escape: closes alone on Escape inside a Dialog, which stays open", async () => {
      const user = userEvent.setup();
      const onDialogClose = vi.fn();
      render({
        render: () =>
          h(Dialog, { id: "files", title: "Files", open: true, onClose: onDialogClose }, () => [
            h("button", { type: "button", popovertarget: "actions", "aria-haspopup": "menu" }, "More actions"),
            h(DropdownMenu, { id: "actions" }, () => h(DropdownMenuItem, null, () => "Edit")),
          ]),
      });
      await openWith(user);
      await user.keyboard("{Escape}");
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(onDialogClose).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("dropdown-menu/tab-closes: closes on Tab and moves on from the trigger", async () => {
      const user = userEvent.setup();
      const { onClose } = page();
      await openWith(user);
      await user.tab();
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(screen.getByRole("link", { name: "Files" })).toHaveFocus();
      expect(onClose).toHaveBeenCalledWith("tab");
    });

    it("dropdown-menu/tab-closes: closes on Shift+Tab onto the trigger", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      await user.tab({ shift: true });
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("dropdown-menu/light-dismiss: closes on a press outside, with the reason outside, and leaves focus where people pressed", async () => {
      const user = userEvent.setup();
      const { onClose } = page();
      await openWith(user);
      await user.click(screen.getByRole("link", { name: "Files" }));
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(onClose).toHaveBeenCalledWith("outside");
      expect(trigger()).not.toHaveFocus();
    });

    it("dropdown-menu/controllable: closes when its trigger is pressed again, with the reason trigger", async () => {
      const user = userEvent.setup();
      const { onClose } = page();
      await openWith(user);
      await user.click(trigger());
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(onClose).toHaveBeenCalledWith("trigger");
    });

    it("dropdown-menu/controllable: opens and closes with v-model:open, without firing close, and follows the trigger", async () => {
      const user = userEvent.setup();
      const open = ref(false);
      const { onClose } = page({ open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) });
      await openWith(user);
      expect(open.value).toBe(true);
      await user.keyboard("{Escape}");
      await settle();
      expect(open.value).toBe(false);
      expect(onClose).toHaveBeenCalledWith("escape");
      // The browser opening it, as another script might, updates the model too.
      el().showPopover();
      await settle();
      expect(open.value).toBe(true);
    });
  });

  describe("dropdown-menu/controllable: the open model", () => {
    it("dropdown-menu/controllable: opens when open turns true, and closes without firing close when it turns false", async () => {
      const open = ref(false);
      const onClose = vi.fn();
      render({
        render: () => [
          h("button", { type: "button", popovertarget: "actions", "aria-haspopup": "menu" }, "More actions"),
          h(DropdownMenu, { id: "actions", open: open.value, "onUpdate:open": (value: boolean) => (open.value = value), onClose }, () =>
            h(DropdownMenuItem, null, () => "Edit"),
          ),
        ],
      });
      open.value = true;
      await settle();
      expect(menu()).toBeVisible();
      open.value = false;
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("dropdown-menu/select-event and dropdown-menu/checked-controllable", () => {
    it("dropdown-menu/select-event: fires select once per run, from a key or a pointer, and never while disabled", async () => {
      const user = userEvent.setup();
      const { onEdit } = page();
      await openWith(user);
      await user.keyboard("{Enter}");
      await openWith(user);
      await user.click(item("Edit"));
      expect(onEdit).toHaveBeenCalledTimes(2);
    });

    it("dropdown-menu/checked-controllable: keeps a checkbox item's own checked state when it isn't bound", async () => {
      const user = userEvent.setup();
      page({}, () => h(DropdownMenuCheckboxItem, null, () => "Pinned"));
      await openWith(user);
      const pinned = screen.getByRole("menuitemcheckbox", { name: "Pinned" });
      expect(pinned).toHaveAttribute("aria-checked", "false");
      await user.click(pinned);
      expect(pinned).toHaveAttribute("aria-checked", "true");
    });

    it("dropdown-menu/checked-controllable: keeps a radio group's own value when it isn't bound", async () => {
      const user = userEvent.setup();
      page({}, () =>
        h(DropdownMenuRadioGroup, { label: "Sort by" }, () => [
          h(DropdownMenuRadioItem, { value: "name" }, () => "Name"),
          h(DropdownMenuRadioItem, { value: "date" }, () => "Date"),
        ]),
      );
      await openWith(user);
      await user.click(screen.getByRole("menuitemradio", { name: "Date" }));
      expect(screen.getByRole("menuitemradio", { name: "Date" })).toHaveAttribute("aria-checked", "true");
    });
  });

  describe("semantics", () => {
    it("dropdown-menu/checked-state: gives every checkbox and radio item aria-checked, true or false", async () => {
      const user = userEvent.setup();
      page({}, () => [
        h(DropdownMenuCheckboxItem, null, () => "Pinned"),
        h(DropdownMenuRadioGroup, { label: "Sort by", modelValue: "name" }, () => [h(DropdownMenuRadioItem, { value: "name" }, () => "Name")]),
      ]);
      await openWith(user);
      expect(screen.getByRole("menuitemcheckbox", { name: "Pinned" })).toHaveAttribute("aria-checked", "false");
      expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true");
    });

    it("dropdown-menu/group-names: names a group by its visible heading, which is hidden so it isn't read twice", async () => {
      const user = userEvent.setup();
      page({}, () =>
        h(DropdownMenuGroup, { label: "View" }, () => h(DropdownMenuItem, null, () => "Zoom in")),
      );
      await openWith(user);
      const group = screen.getByRole("group", { name: "View" });
      expect(within(group).getByText("View")).toHaveAttribute("aria-hidden", "true");
      expect(within(group).getByRole("menuitem", { name: "Zoom in" })).toBeInTheDocument();
    });

    it("dropdown-menu/radio-groups: makes each set of radio items a named group", async () => {
      const user = userEvent.setup();
      page({}, () => h(DropdownMenuRadioGroup, { label: "Sort by" }, () => [h(DropdownMenuRadioItem, { value: "name" }, () => "Name")]));
      await openWith(user);
      expect(within(screen.getByRole("group", { name: "Sort by" })).getByRole("menuitemradio", { name: "Name" })).toBeInTheDocument();
    });

    it("dropdown-menu/static-separators: gives separators role separator, which never take focus", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      const separators = within(menu()).getAllByRole("separator");
      expect(separators).toHaveLength(2);
      for (const separator of separators) {
        expect(separator).not.toHaveAttribute("tabindex");
      }
    });

    it("dropdown-menu/shortcut-described: reads a shortcut as the item's description, keeps it out of the name, and sets no aria-keyshortcuts", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      const edit = item("Edit");
      expect(edit).toHaveAccessibleName("Edit");
      expect(edit).toHaveAccessibleDescription("⌘E");
      expect(edit).not.toHaveAttribute("aria-keyshortcuts");
    });

    it("dropdown-menu/items-have-text: hides an item's icon, so its text is its whole name", async () => {
      const user = userEvent.setup();
      page({}, () => h(DropdownMenuItem, null, { default: () => "Edit", leading: () => h("svg") }));
      await openWith(user);
      expect(item("Edit").querySelector('[data-slot="icon"]')).toHaveAttribute("aria-hidden", "true");
    });

    it("dropdown-menu/allowed-children: puts nothing but items, groups and separators in the menu's accessibility tree", async () => {
      const user = userEvent.setup();
      page();
      await openWith(user);
      for (const child of menu().children) {
        expect(["menuitem", "menuitemcheckbox", "menuitemradio", "group", "separator"]).toContain(child.getAttribute("role"));
      }
    });
  });

  describe("for developers and agents", () => {
    it("dropdown-menu/root-attributes: puts attributes, classes and listeners on the menu, and on each item", async () => {
      const user = userEvent.setup();
      const onFocus = vi.fn();
      page({ class: "compact", "data-testid": "menu" }, () => h(DropdownMenuItem, { class: "danger", onFocus }, () => "Edit"));
      await openWith(user);
      expect(menu()).toHaveClass("dropdown-menu", "compact");
      expect(menu()).toHaveAttribute("data-testid", "menu");
      expect(item("Edit")).toHaveClass("danger");
      expect(onFocus).toHaveBeenCalled();
    });

    it("dropdown-menu/data-attributes: mirrors its state and placement, marks destructive items, and marks its parts", async () => {
      const user = userEvent.setup();
      page({ placement: "top" });
      expect(el()).toHaveAttribute("data-state", "closed");
      expect(el()).toHaveAttribute("data-placement", "top");
      await openWith(user);
      expect(el()).toHaveAttribute("data-state", "open");
      expect(item("Delete file")).toHaveAttribute("data-destructive");
      expect(item("Edit")).not.toHaveAttribute("data-destructive");
      expect(item("Edit")).toHaveAttribute("data-slot", "item");
      expect(menu().querySelector('[data-slot="separator"]')).not.toBeNull();
      expect(item("Edit").querySelector('[data-slot="shortcut"]')).not.toBeNull();
    });

    it("dropdown-menu/deterministic-dom: renders the same markup every time, with IDs from its own, and changes only attributes as it opens", async () => {
      const user = userEvent.setup();
      const first = page().container.innerHTML;
      document.body.innerHTML = "";
      const { container } = page();
      expect(container.innerHTML).toBe(first);
      const ids = [...container.querySelectorAll("[id]")].map((node) => node.id);
      expect(ids.every((value) => value.startsWith("actions"))).toBe(true);
      const elements = container.querySelectorAll("*").length;
      await openWith(user);
      expect(container.querySelectorAll("*")).toHaveLength(elements);
    });

    it("dropdown-menu/dev-warnings: warns in development when no trigger points at it, or an item has no text", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      render({ render: () => h(DropdownMenu, { id: "lonely" }, () => h(DropdownMenuItem, null, () => "")) });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no trigger"), expect.anything());
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no text"), expect.anything());
    });

    it("dropdown-menu/dev-warnings: warns in development when its trigger has no name", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      render({
        render: () => [
          h("button", { type: "button", popovertarget: "actions", "aria-haspopup": "menu" }),
          h(DropdownMenu, { id: "actions" }, () => h(DropdownMenuItem, null, () => "Edit")),
        ],
      });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no name"), expect.anything());
    });

    it("dropdown-menu/dev-warnings: stays quiet for a menu built as the page shows", () => {
      const warn = vi.spyOn(console, "warn");
      page();
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("placement without CSS anchor positioning", () => {
    function layout() {
      vi.spyOn(CSS, "supports").mockReturnValue(false);
      Object.defineProperties(document.documentElement, {
        clientWidth: { value: 1000, configurable: true },
        clientHeight: { value: 800, configurable: true },
      });
      el().style.width = "200px";
      el().style.height = "100px";
    }
    afterEach(() => {
      Reflect.deleteProperty(document.documentElement, "clientWidth");
      Reflect.deleteProperty(document.documentElement, "clientHeight");
    });

    it("dropdown-menu/fallback-position: opens below its trigger, lined up with its start edge, and anchors to it", async () => {
      const user = userEvent.setup();
      page();
      layout();
      trigger().getBoundingClientRect = () => new DOMRect(400, 300, 100, 30);
      await openWith(user);
      await nextTick();
      expect(el().style.left).toBe("400px");
      expect(el().style.top).toBe("330px");
      const anchor = trigger().style.getPropertyValue("anchor-name");
      expect(anchor).toMatch(/^--dropdown-menu-/);
      expect(el().style.getPropertyValue("position-anchor")).toBe(anchor);
    });

    it("dropdown-menu/fallback-position: flips above a trigger near the bottom of the screen", async () => {
      const user = userEvent.setup();
      page();
      layout();
      trigger().getBoundingClientRect = () => new DOMRect(400, 740, 100, 30);
      await openWith(user);
      await nextTick();
      expect(el().style.top).toBe("640px");
    });

    it("dropdown-menu/follows-direction: lines up with the trigger's right edge in right-to-left text, and places start on the right", async () => {
      const user = userEvent.setup();
      page();
      layout();
      trigger().getBoundingClientRect = () => new DOMRect(400, 300, 100, 30);
      trigger().style.direction = "rtl";
      await openWith(user);
      await nextTick();
      expect(el().style.left).toBe("300px");
    });

    it("dropdown-menu/follows-direction: opens start on the right of the trigger in right-to-left text", async () => {
      const user = userEvent.setup();
      page({ placement: "start" });
      layout();
      trigger().getBoundingClientRect = () => new DOMRect(400, 300, 100, 30);
      trigger().style.direction = "rtl";
      await openWith(user);
      await nextTick();
      expect(el().style.left).toBe("500px");
      expect(el().style.top).toBe("300px");
    });
  });

  describe("with a Tooltip on its trigger", () => {
    function withTooltip() {
      return render({
        render: () => [
          h(Tooltip, { label: "More actions", type: "label" }, {
            default: ({ trigger: bind }: { trigger: TooltipTrigger }) =>
              h("button", { type: "button", popovertarget: "actions", "aria-haspopup": "menu", ...bind }, "More actions"),
          }),
          h(DropdownMenu, { id: "actions" }, () => h(DropdownMenuItem, null, () => "Edit")),
        ],
      });
    }
    const tip = () => document.querySelector<HTMLElement>(".tooltip")!;

    it("dropdown-menu/tooltip-yields: closes its trigger's Tooltip as the menu opens under the pointer, so the first Escape closes the menu", async () => {
      const user = userEvent.setup();
      withTooltip();
      trigger().focus();
      await nextTick();
      expect(tip()).toHaveAttribute("data-state", "open");
      // The pointer stays on the trigger, which would keep the Tooltip open over the menu.
      await user.click(trigger());
      await settle();
      expect(item("Edit")).toHaveFocus();
      expect(tip()).toHaveAttribute("data-state", "closed");
      await user.keyboard("{Escape}");
      await settle();
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("dropdown-menu/tooltip-yields: closes its trigger's Tooltip as soon as the menu shows, so an Escape before the browser's toggle event closes the menu", async () => {
      deferToggle = true;
      try {
        const user = userEvent.setup({ delay: null });
        withTooltip();
        trigger().focus();
        await nextTick();
        expect(tip()).toHaveAttribute("data-state", "open");
        await user.keyboard("{Enter}{Escape}");
        await settle();
        expect(screen.queryByRole("menu")).toBeNull();
        expect(trigger()).toHaveFocus();
      } finally {
        deferToggle = false;
      }
    });

    it("dropdown-menu/tooltip-yields: anchors to the name its trigger's Tooltip gave it, which the Tooltip would write over a name of its own", async () => {
      const user = userEvent.setup();
      withTooltip();
      await nextTick();
      const named = trigger().style.getPropertyValue("anchor-name");
      expect(named).toMatch(/^--tooltip-/);
      await user.click(trigger());
      await settle();
      expect(trigger().style.getPropertyValue("anchor-name")).toBe(named);
      expect(el().style.getPropertyValue("position-anchor")).toBe(named);
      await user.keyboard("{Escape}");
      await settle();
      // It leaves the Tooltip's name where it was.
      expect(trigger().style.getPropertyValue("anchor-name")).toBe(named);
    });

    it("dropdown-menu/tooltip-quiet-on-return: keeps its trigger's Tooltip closed on the focus the menu gives back", async () => {
      const user = userEvent.setup();
      withTooltip();
      trigger().focus();
      await user.keyboard("{ArrowDown}");
      await settle();
      await user.keyboard("{Escape}");
      await settle();
      expect(trigger()).toHaveFocus();
      expect(tip()).toHaveAttribute("data-state", "closed");
    });
  });
});
