import { useTypeahead } from "../select/listbox";

// What the Dropdown Menu and the Context Menu share: their items, and the keys that move
// between them and run them. Each one has its own ways to open, a place of its own and its
// own reasons to close, so those stay in its file.

// Items, in the order people move through them. Separators and group labels aren't items.
export const ITEMS = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

// How a press outside would close each open menu, by its element.
const openMenus = new Map<HTMLElement, () => void>();

/** Notes that a menu opened, and how to close it as a press outside would, or that it closed. */
export function trackOpen(menu: HTMLElement, closeOutside: (() => void) | undefined) {
  if (closeOutside) {
    openMenus.set(menu, closeOutside);
  } else {
    openMenus.delete(menu);
  }
}

/** Closes every open menu but this one, as a press outside it would. */
export function closeOtherMenus(menu: HTMLElement) {
  for (const [other, closeOutside] of openMenus) {
    if (other !== menu) {
      closeOutside();
    }
  }
}

const label = (item: HTMLElement) => item.querySelector('[data-slot="label"]')?.textContent?.trim() ?? "";

// A press on the menu's own padding or a separator keeps focus on the item that has it,
// rather than moving it to the page, so the keys keep working.
export function onMousedown(event: MouseEvent) {
  if (!(event.target as Element).closest(ITEMS)) {
    event.preventDefault();
  }
}

export interface MenuItemsOptions {
  menu: () => HTMLElement | null;
  /** What focus goes back to: the button that opened the menu, or the thing it's for. */
  trigger: () => HTMLElement | null | undefined;
  /** Gives focus to the trigger, then hides the menu. */
  close: (reason: "escape" | "tab") => void;
}

export function useMenuItems({ menu, trigger, close }: MenuItemsOptions) {
  const typeahead = useTypeahead();
  const items = () => [...(menu()?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];

  /** Moves focus to an item, counting back from the last one below 0, and past either end to the other. */
  function focusItem(index: number) {
    const list = items();
    const item = list[(index + list.length) % list.length];
    item?.focus();
    item?.scrollIntoView?.({ block: "nearest" });
  }

  // APG's keys for a menu. Focus moves between the items themselves, so each one is read as
  // it's reached, in browse mode and focus mode alike.
  function onKeydown(event: KeyboardEvent) {
    const { key } = event;
    const list = items();
    const onTrigger = document.activeElement === trigger();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (key === "Escape") {
      // It goes no further, so a Dialog or a Popover around the menu stays open.
      event.preventDefault();
      event.stopPropagation();
      close("escape");
    } else if (key === "Tab") {
      // Not canceled, so Tab goes on from the trigger, which comes right before the menu, and
      // Shift+Tab lands on the trigger itself.
      if (event.shiftKey && !onTrigger) {
        event.preventDefault();
      }
      close("tab");
    } else if (onTrigger) {
      // A key on the trigger while it's open, after focus has gone back to it.
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        focusItem(key === "ArrowUp" ? -1 : 0);
      }
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      // They wrap, from the last item to the first and back.
      focusItem(index + (key === "ArrowDown" ? 1 : -1));
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      focusItem(key === "Home" ? 0 : -1);
    } else if (key.length === 1 && key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Disabled items stay in reach, as APG asks, so people learn they're there. Keys pressed
      // with a modifier are shortcuts, which go on to the page.
      event.preventDefault();
      const found = typeahead.find(key, list.map(label), index);
      if (found !== undefined) {
        focusItem(found);
      }
    }
  }

  /** The items with no text, which nobody can name, for a warning during development. */
  const unnamed = () => items().filter((item) => !label(item));

  return { focusItem, onKeydown, unnamed, forgetTyped: typeahead.reset };
}
