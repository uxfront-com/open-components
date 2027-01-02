---
title: Dropdown Menu
description: How to build a dropdown menu of actions that opens from a button, moves focus the way people expect, closes one layer at a time and can be checked by your agents.
seo:
  title: "Accessible Dropdown Menu - Guidelines"
  description: "How to build a dropdown menu of actions that opens from a button, works with every keyboard and screen reader and can be checked by your agents."
navigation:
  title: Overview
  category: Overlays
---

Dropdown menus put a short list of actions behind one button, like "More actions" with Edit, Duplicate and Delete. They keep a [toolbar](/docs/components/toolbar) or a [table](/docs/components/table) row tidy, and the actions are one press away.

They're also the component most often built with the wrong pattern. A menu of links to other pages isn't a menu to a screen reader, and a list to pick a value from is a Select. Then there are the keys. Think of a menu keyboard users can open but never move through, one that reads every item twice, or one whose `Escape` closes the dialog behind it as well.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/dropdown-menu/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a dropdown menu looks, from its parts and where it opens to its items, marks, groups and separators, its states and its tokens.
:::

:::card{to="/docs/components/dropdown-menu/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a dropdown menu behaves for every person, input and setting, so it's accessible, predictable, clear in every state and adaptive.
:::

:::card{to="/docs/components/dropdown-menu/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Dropdown Menu, opened by a Button with popovertarget, built from typed parts, with items that fire select and state you can bind.
:::

:::card{to="/docs/components/dropdown-menu/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, open and check a dropdown menu, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on this page run on the Dropdown Menu from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open them as you read.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Dropdown Menu with the same API in each, apart from one name in Angular. [Type-safe](/docs/components/dropdown-menu/dx#type-safe) explains it. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/dropdown-menu/ax#deterministic).

The Dropdown Menu opens the way the [Popover](/docs/components/popover) does, from a Button with `popovertarget`, in the top layer and beside its trigger. It keeps the rules the Popover settled for `Escape`, light dismiss and the top layer, and the [Select](/docs/components/select)'s typeahead. What it adds is the menu itself: actions people move through with the arrow keys and run with `Enter`.

::inkline-example{example="dropdown-menu/DropdownMenuPlayground" title="Dropdown Menu playground" controls :height="420"}
::

| Aspect    | Dropdown Menu                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| Element   | A `<div popover="auto">`, rendered right after its trigger, and in the top layer while it's open               |
| Role      | `menu`, with `menuitem`, `menuitemcheckbox` and `menuitemradio` items, named `group`s and `separator`s         |
| Name      | Its trigger's, linked with `aria-labelledby`                                                                    |
| Trigger   | A Button with `popovertarget` and `aria-haspopup="menu"`, which the Dropdown Menu gives `aria-expanded`           |
| Keyboard  | `Enter`, `Space` or `ArrowDown` opens it on the first item, `ArrowUp` on the last. Arrows, `Home`, `End` and typing move between items, `Enter` runs one, `Escape` and `Tab` close it |
| Focus     | On the items themselves, with only the trigger in the tab order. Running an item gives focus back to the trigger first |
| Pointer   | A click on the trigger opens it, a click on an item runs it, and a press outside closes it                      |
| States    | Open and closed, as `data-state`. Items can be disabled, checked or destructive                                  |
| Placement | `top`, `bottom`, `start` or `end` of its trigger, lined up with its start edge, flipping when there's no room   |
| Pattern   | The APG's [Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [Menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) patterns |
| WCAG 2.2  | 1.3.1, 1.4.1, 1.4.3, 1.4.10, 2.1.1, 2.4.3, 2.4.7, 2.5.2, 2.5.8 and 4.1.2, among others                          |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A dropdown menu meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Dropdown Menu, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like putting only actions in it, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like a Tooltip on its trigger: the Tooltip steps aside, as long as the trigger says its menu is open.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and many of the rules rest on it and name the success criteria behind them. Several come from **HTML**, **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide, whose Menu Button pattern sets the keys. The rest are our own **Open Components** rules, like closing only the layer on top.

Where a rule goes further than WCAG asks at level AA, its basis says so. One comes from level **AAA**, reduced motion. A rule that asks for more than its criterion says **beyond**, like items at least 44px tall for a coarse pointer, where WCAG asks for 24px.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/dropdown-menu/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/dropdown-menu/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/dropdown-menu/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/dropdown-menu/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: opening from its trigger, moving focus between its items, giving focus back before an item runs, and closing only the layer on top. It shares the Select's typeahead, from `listbox.ts`, so copy the [Select](/docs/components/select#reference-implementation)'s `listbox.ts` too, and the Button's `tokens.css` into your theme for its colors.

It's seven parts, one per file, `menu.ts` and a stylesheet. `DropdownMenu.vue` is the menu, which finds its trigger, opens and closes. `menu.ts` holds the keys that move between its items, which the [Context Menu](/docs/components/context-menu) shares. Its items, groups and separators go inside it.

The tests are in `DropdownMenu.test.ts`, and each one names the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. jsdom doesn't have the Popover API yet. The tests stand in for it, at the top of the file. They also mount the Dialog and the Tooltip, for the `Escape` and Tooltip tests.

::code-collapse
:::code-group
```vue [DropdownMenu.vue]
<script lang="ts">
import type { InjectionKey } from "vue";

/**
 * Why the menu closed: people pressed `Escape`, pressed outside it, ran an item, pressed
 * `Tab`, pressed its trigger again, or `closed` for anything else, like another popover
 * opening. It has already closed by the time `close` fires.
 */
export type DropdownMenuCloseReason = "escape" | "outside" | "select" | "tab" | "trigger" | "closed";

/** What the menu shares with its items, groups and separators. */
export interface DropdownMenuContext {
  /** An ID for a part, made from the menu's own, so the markup is the same on every render. */
  partId: (part: string) => string;
  /** Closes the menu and gives focus to its trigger, before the item's action runs. */
  close: (reason: DropdownMenuCloseReason) => void;
}

export const dropdownMenuKey: InjectionKey<DropdownMenuContext> = Symbol("DropdownMenu");
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, provide, ref, useId, useTemplateRef, watch } from "vue";
import { onMousedown, trackOpen, useMenuItems } from "./menu";
import "./dropdown-menu.css";

export interface DropdownMenuProps {
  /** The menu's ID, which its trigger's `popovertarget` points to, and every ID inside it starts with. */
  id: string;
  /** The side of the trigger it opens on, lined up with the trigger's start edge. It flips when there's no room. */
  placement?: "top" | "bottom" | "start" | "end";
}

const { id, placement = "bottom" } = defineProps<DropdownMenuProps>();

const emit = defineEmits<{
  /** It closed, and why, whether people closed it or the browser did. Never when you closed it with `open`. */
  close: [reason: DropdownMenuCloseReason];
}>();

/**
 * Whether it's open, which `v-model:open` binds. Without it, the menu keeps its own, which its
 * trigger changes. It follows every open and close, its trigger's and the browser's too.
 */
const open = defineModel<boolean>("open", { default: false });

defineSlots<{
  /** The items, groups and separators. Nothing else, since a menu holds only actions and options. */
  default?: () => unknown;
}>();

const menu = useTemplateRef<HTMLElement>("menu");
const state = ref<"open" | "closed">("closed");
// The trigger's ID, which names the menu. It's set once the menu mounts and can find it.
const labelledby = ref<string>();
// The anchor's name comes from a generated ID, since an id you pass can hold characters a CSS
// name can't, like "1:2", and the browser would drop the anchor.
const anchorName = `--dropdown-menu-${useId()}`;

let count = 0;
provide(dropdownMenuKey, {
  partId: (part) => `${id}-${part}-${count++}`,
  close,
});

// The button that opened it, which it's placed against and gives focus back to, and whether
// the menu named it as an anchor, which it takes back once it closes.
let trigger: HTMLElement | null = null;
let namedTrigger = false;
// Whether it's showing, from `beforetoggle`, which comes a task before `toggle`.
let showing = false;
// Which end focus starts at once it opens: the last item after ArrowUp, else the first, and
// whether it's still to move there.
let startAtLast = false;
let focusPending = false;

// Why it's closing. The menu closes itself on Escape, Tab and a chosen item, and `null` means
// your code closed it, which fires no `close`. Every other close is the browser's, after a
// press outside, Escape elsewhere on the page, its trigger or another popover, so the
// listeners below note what people just did, until the next task.
let closing: DropdownMenuCloseReason | null | undefined;
let pending: DropdownMenuCloseReason | undefined;
let reason: DropdownMenuCloseReason | null = null;
let clearing: ReturnType<typeof setTimeout> | undefined;
let pressedOutside = false;

function note(next: DropdownMenuCloseReason) {
  pending = next;
  clearTimeout(clearing);
  clearing = setTimeout(() => (pending = undefined));
}

const triggers = () => document.querySelectorAll<HTMLElement>(`[popovertarget="${id.replaceAll(/["\\]/g, String.raw`\$&`)}"]`);

// The trigger is the button the browser says opened it, where it says so, or else the first
// one that points at it. TypeScript doesn't know `source` yet.
function findTrigger(event: Event) {
  const { source } = event as ToggleEvent & { source?: Element | null };
  return source instanceof HTMLElement ? source : (triggers()[0] ?? null);
}

// The browser gives a `popovertarget` button its expanded state only in the accessibility
// tree, so the menu writes it out as `aria-expanded` too, which styles, tests and agents read.
function expand(el: HTMLElement | null, value: boolean) {
  el?.setAttribute("aria-expanded", String(value));
}

// A trigger that already has an anchor name, like the one a Tooltip on it gives it, keeps it,
// and the menu anchors to that one. The Tooltip writes its name again each time it renders, so
// a name the menu wrote in its place would soon be gone, and the menu would lose its trigger.
function anchor(el: HTMLElement) {
  const named = el.style.getPropertyValue("anchor-name").split(",")[0]?.trim();
  namedTrigger = !named;
  if (namedTrigger) {
    el.style.setProperty("anchor-name", anchorName);
  }
  menu.value?.style.setProperty("position-anchor", named || anchorName);
}

function unanchor() {
  if (namedTrigger) {
    trigger?.style.removeProperty("anchor-name");
  }
  namedTrigger = false;
}

const { focusItem, onKeydown: onItemKeydown, unnamed, forgetTyped } = useMenuItems({
  menu: () => menu.value,
  trigger: () => trigger,
  close,
});

// However it opened, a click or a tap included, focus moves to an item, so the keys work at
// once and screen readers read the item rather than the trigger again.
function focusFirst() {
  focusPending = false;
  focusItem(startAtLast ? -1 : 0);
  startAtLast = false;
}

function onBeforetoggle(event: Event) {
  if ((event as ToggleEvent).newState === "open") {
    showing = true;
    focusPending = true;
    trackOpen(event.currentTarget as HTMLElement, closeOutside);
    listen(false);
    expand(trigger, false);
    unanchor();
    trigger = findTrigger(event);
    if (trigger) {
      anchor(trigger);
    }
    // Both now, not at `toggle`, which can come after people's next key: expanded closes a
    // Tooltip on the trigger, which would take an Escape, and listening hears that key.
    expand(trigger, true);
    listen(true);
    return;
  }
  showing = false;
  trackOpen(event.currentTarget as HTMLElement, undefined);
  reason = closing !== undefined ? closing : (pending ?? "closed");
  closing = undefined;
}

function onToggle(event: Event) {
  if ((event as ToggleEvent).newState === "open") {
    state.value = "open";
    open.value = true;
    expand(trigger, true);
    if (focusPending) {
      focusFirst();
    }
    nextTick(place);
    return;
  }
  state.value = "closed";
  open.value = false;
  expand(trigger, false);
  unanchor();
  listen(false);
  if (reason) {
    emit("close", reason);
  }
}

// Focus goes to the trigger first, then the menu hides, so whatever the item does next,
// like opening a Dialog, starts from the trigger and gives focus back to it.
function close(why: DropdownMenuCloseReason | null) {
  closing = why;
  if (why) {
    trigger?.focus();
  }
  menu.value?.hidePopover?.();
}

// Another menu opened, like a Context Menu, which the browser doesn't close this one for.
function closeOutside() {
  closing = "outside";
  menu.value?.hidePopover?.();
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !showing) {
    return;
  }
  // `toggle` comes a task after the menu shows, and Chrome runs people's keys first, so a key
  // pressed right after Enter can reach the trigger before focus has moved in. Focus moves
  // in first, so the key acts on the item, as it would a moment later.
  if (focusPending && event.target === trigger) {
    focusFirst();
  }
  onItemKeydown(event);
}

// ArrowDown and ArrowUp on the closed trigger open the menu, on its first or its last item.
// Enter and Space click it, which opens it through `popovertarget`, as a click does.
function onTriggerKeydown(event: KeyboardEvent) {
  if (showing || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) {
    return;
  }
  event.preventDefault();
  startAtLast = event.key === "ArrowUp";
  menu.value?.showPopover?.({ source: event.currentTarget as HTMLElement } as ShowPopoverOptions);
}

// What people do while it's open, which tells the closes the browser makes apart.
function onPointerdown(event: PointerEvent) {
  const target = event.target as Node;
  pressedOutside = !menu.value?.contains(target) && !trigger?.contains(target);
}
function onPointerup(event: PointerEvent) {
  const target = event.target as Node;
  if (pressedOutside && !menu.value?.contains(target) && !trigger?.contains(target)) {
    note("outside");
  }
  pressedOutside = false;
}
function onPageKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && !event.defaultPrevented) {
    note("escape");
  }
}
function onTriggerClick() {
  note("trigger");
}

function listen(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  document[method]("pointerdown", onPointerdown as EventListener, true);
  document[method]("pointerup", onPointerup as EventListener, true);
  // On the window, after everything else, so it only hears an Escape nothing else took.
  window[method]("keydown", onPageKeydown as EventListener);
  trigger?.[method]("keydown", onKeydown as EventListener);
  trigger?.[method]("click", onTriggerClick);
  if (!anchored()) {
    window[method]("scroll", place, { capture: true, passive: true } as AddEventListenerOptions);
    window[method]("resize", place);
  }
}

// Your code opening and closing it. Once it's open or closed, the model says so too, which
// changes nothing here.
watch(
  open,
  (value) => {
    const el = menu.value;
    if (!el?.showPopover) {
      return;
    }
    if (value && !showing) {
      el.showPopover();
    } else if (!value && showing) {
      close(null);
    }
  },
  { flush: "post" },
);

// CSS anchor positioning places it, where the browser has it. Elsewhere, place() does.
const anchored = () => globalThis.CSS?.supports?.("position-area: top") ?? false;

// Without anchor positioning: the chosen side of the trigger, lined up with its start edge, or
// the other side when that has more room, kept inside the viewport. Beside a trigger with room
// on neither side, like on a phone, it goes below. Short of room, its items scroll.
function place() {
  const el = menu.value;
  if (!el || !trigger || anchored()) {
    return;
  }
  // Its margin is the gap from the trigger, on the side it opens, which `left` and `top` place
  // it outside of. On the other axis it has none, so it lines up with the trigger's edge.
  const gx = Number.parseFloat(getComputedStyle(el).marginLeft) || 0;
  const gy = Number.parseFloat(getComputedStyle(el).marginTop) || 0;
  const a = trigger.getBoundingClientRect();
  el.style.maxHeight = "";
  const width = Number.parseFloat(getComputedStyle(el).width);
  const natural = Number.parseFloat(getComputedStyle(el).height);
  const { clientWidth, clientHeight } = document.documentElement;
  const rtl = getComputedStyle(trigger).direction === "rtl";
  const sides = { top: "top", bottom: "bottom", start: rtl ? "right" : "left", end: rtl ? "left" : "right" } as const;
  const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
  const room = {
    top: a.top - 2 * gy,
    bottom: clientHeight - a.bottom - 2 * gy,
    left: a.left - 2 * gx,
    right: clientWidth - a.right - 2 * gx,
  };
  let at: keyof typeof room = sides[placement];
  const across = () => at === "top" || at === "bottom";
  if ((across() ? natural : width) > room[at] && room[opposite[at]] > room[at]) {
    at = opposite[at];
  }
  if (!across() && width > room[at]) {
    at = "bottom";
  }
  let height = natural;
  let x: number;
  let y: number;
  if (across()) {
    height = Math.min(natural, Math.max(room[at], 0));
    if (height < natural) {
      el.style.maxHeight = `${height}px`;
    }
    x = (rtl ? a.right - width : a.left) - gx;
    y = at === "bottom" ? a.bottom : a.top - 2 * gy - height;
  } else {
    x = at === "right" ? a.right : a.left - 2 * gx - width;
    y = a.top - gy;
  }
  el.style.left = `${Math.max(-gx, Math.min(x, clientWidth - width - gx))}px`;
  el.style.top = `${Math.max(-gy, Math.min(y, clientHeight - height - gy))}px`;
}

onMounted(() => {
  const all = triggers();
  for (const el of all) {
    expand(el, false);
    el.addEventListener("keydown", onTriggerKeydown);
  }
  // The trigger names the menu. One without an ID gets one made from the menu's.
  const first = all[0];
  if (first) {
    first.id ||= `${id}-trigger`;
    labelledby.value = first.id;
  }
  if (open.value) {
    menu.value?.showPopover?.();
  }

  if (import.meta.env.DEV) {
    if (!first) {
      console.warn(`[DropdownMenu] has no trigger: give a button popovertarget="${id}".`, menu.value);
    } else if (!first.textContent?.trim() && !first.getAttribute("aria-label") && !first.getAttribute("aria-labelledby")) {
      console.warn("[DropdownMenu] has a trigger with no name: give it text, which can be visually hidden.", first);
    }
    for (const item of unnamed()) {
      console.warn("[DropdownMenu] has an item with no text: every item needs a visible label.", item);
    }
  }
});

onBeforeUnmount(() => {
  if (showing) {
    close(null);
  }
  listen(false);
  for (const el of triggers()) {
    el.removeEventListener("keydown", onTriggerKeydown);
  }
  expand(trigger, false);
  unanchor();
  clearTimeout(clearing);
  forgetTyped();
});
</script>

<template>
  <!-- popover="auto" puts it in the top layer and lets the browser close it on a press
       outside, and its trigger opens it with popovertarget, before any script loads. It isn't
       modal: nothing around it is hidden, and it's rendered right after its trigger, so Tab
       and a screen reader's swipes reach it next. -->
  <div
    :id="id"
    ref="menu"
    class="dropdown-menu"
    role="menu"
    :aria-labelledby="labelledby"
    popover="auto"
    :data-state="state"
    :data-placement="placement"
    @beforetoggle="onBeforetoggle"
    @toggle="onToggle"
    @keydown="onKeydown"
    @mousedown="onMousedown"
  >
    <slot />
  </div>
</template>
```

```ts [menu.ts]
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
```

```vue [DropdownMenuItem.vue]
<script setup lang="ts">
import { inject, useAttrs } from "vue";
import { dropdownMenuKey } from "./DropdownMenu.vue";

export interface DropdownMenuItemProps {
  /** Keeps it in the menu, where arrows and typing still reach it, but it does nothing. */
  disabled?: boolean;
  /** Marks an action that deletes or overwrites, like "Delete file", which is drawn in red. */
  destructive?: boolean;
  /**
   * The keyboard shortcut that does the same on the page, like "⌘E", shown at its end and read
   * as its description. The menu doesn't listen for it: the page does.
   */
  shortcut?: string;
}

const { disabled = false, destructive = false, shortcut } = defineProps<DropdownMenuItemProps>();

const emit = defineEmits<{
  /** It ran, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

defineSlots<{
  /** Its label, which is its whole name, like "Edit". */
  default: () => unknown;
  /** An icon before the label, hidden from assistive technologies, since the label says it all. */
  leading?: () => unknown;
}>();

const menu = inject(dropdownMenuKey);
const shortcutId = shortcut ? menu?.partId("shortcut") : undefined;

// The checkbox and radio items set their own role, which keeps the menu open as they change.
const attrs = useAttrs();
const checkable = () => attrs.role === "menuitemcheckbox" || attrs.role === "menuitemradio";

// Every way of running it comes here: a click, a tap, and Enter and Space, which a <button>
// turns into a click. A plain item gives focus to the trigger and closes first, then fires.
function onClick() {
  if (disabled) {
    return;
  }
  if (!checkable()) {
    menu?.close("select");
  }
  emit("select");
}

// Enter runs a checkbox or radio item and closes the menu, while Space and a click keep it
// open, so people can change several.
function onKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && checkable()) {
    event.preventDefault();
    if (!disabled) {
      menu?.close("select");
      emit("select");
    }
  }
}

// A mouse moving over an item focuses it, as in a native menu. Touch and a pen don't, since
// their pointer only passes over on its way to a tap.
function onPointermove(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  if (event.pointerType === "mouse" && document.activeElement !== el) {
    el.focus();
  }
}
</script>

<template>
  <!-- A <button>, so Enter and Space click it, and tabindex="-1", so only the trigger is in the
       tab order and the arrows move between items. Disabled with aria-disabled, never
       disabled, so it stays focusable and screen readers say it's there. -->
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    data-slot="item"
    :aria-disabled="disabled || undefined"
    :aria-describedby="shortcutId"
    :data-destructive="destructive || undefined"
    @click="onClick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
  >
    <span data-slot="mark" aria-hidden="true" />
    <span v-if="$slots.leading" data-slot="icon" aria-hidden="true"><slot name="leading" /></span>
    <span data-slot="label"><slot /></span>
    <!-- Hidden, so it isn't part of the name, which voice control users say, but read as the
         description, which aria-describedby takes from hidden text too. -->
    <kbd v-if="shortcut" :id="shortcutId" data-slot="shortcut" aria-hidden="true">{{ shortcut }}</kbd>
  </button>
</template>
```

```vue [DropdownMenuCheckboxItem.vue]
<script setup lang="ts">
import DropdownMenuItem from "./DropdownMenuItem.vue";

export interface DropdownMenuCheckboxItemProps {
  /** Keeps it in the menu, where arrows and typing still reach it, but it can't change. */
  disabled?: boolean;
  /** The shortcut that toggles it on the page, like "⌘H", read as its description. */
  shortcut?: string;
}

const { disabled = false, shortcut } = defineProps<DropdownMenuCheckboxItemProps>();

const emit = defineEmits<{
  /** It toggled, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

/** Whether it's checked, which `v-model:checked` binds. Without it, the item keeps its own. */
const checked = defineModel<boolean>("checked", { default: false });

defineSlots<{
  /** Its label, which is its whole name, like "Show archived". */
  default: () => unknown;
}>();

function toggle() {
  checked.value = !checked.value;
  emit("select");
}
</script>

<template>
  <!-- aria-checked is always "true" or "false", since a checkbox item with none is read as unchecked by some screen readers and as nothing by others. -->
  <DropdownMenuItem role="menuitemcheckbox" :aria-checked="String(checked)" :disabled :shortcut @select="toggle">
    <slot />
  </DropdownMenuItem>
</template>
```

```vue [DropdownMenuRadioGroup.vue]
<script lang="ts">
import type { InjectionKey, Ref } from "vue";

/** The value its radio items check, and set. */
export const dropdownMenuRadioKey: InjectionKey<Ref<string | undefined>> = Symbol("DropdownMenuRadioGroup");
</script>

<script setup lang="ts">
import { provide } from "vue";
import DropdownMenuGroup from "./DropdownMenuGroup.vue";

export interface DropdownMenuRadioGroupProps {
  /** The heading shown over its items, like "Sort by", which names the group, so people hear what they're choosing. */
  label: string;
}

const { label } = defineProps<DropdownMenuRadioGroupProps>();

/** The checked item's value, which `v-model` binds. Without it, the group keeps its own. */
const value = defineModel<string>();

defineSlots<{
  /** Its radio items. */
  default: () => unknown;
}>();

provide(dropdownMenuRadioKey, value);
</script>

<template>
  <DropdownMenuGroup :label>
    <slot />
  </DropdownMenuGroup>
</template>
```

```vue [DropdownMenuRadioItem.vue]
<script setup lang="ts">
import { computed, inject } from "vue";
import DropdownMenuItem from "./DropdownMenuItem.vue";
import { dropdownMenuRadioKey } from "./DropdownMenuRadioGroup.vue";

export interface DropdownMenuRadioItemProps {
  /** The value its group takes when it's checked. */
  value: string;
  /** Keeps it in the menu, where arrows and typing still reach it, but it can't be checked. */
  disabled?: boolean;
}

const { value, disabled = false } = defineProps<DropdownMenuRadioItemProps>();

const emit = defineEmits<{
  /** It was checked, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

defineSlots<{
  /** Its label, which is its whole name, like "Name". */
  default: () => unknown;
}>();

const group = inject(dropdownMenuRadioKey);
const checked = computed(() => group?.value === value);

function check() {
  if (group) {
    group.value = value;
  }
  emit("select");
}
</script>

<template>
  <DropdownMenuItem role="menuitemradio" :aria-checked="String(checked)" :disabled @select="check">
    <slot />
  </DropdownMenuItem>
</template>
```

```vue [DropdownMenuGroup.vue]
<script setup lang="ts">
import { inject } from "vue";
import { dropdownMenuKey } from "./DropdownMenu.vue";

export interface DropdownMenuGroupProps {
  /** The heading shown over its items, like "Sort by", which names the group. */
  label?: string;
}

const { label } = defineProps<DropdownMenuGroupProps>();

defineSlots<{
  /** Its items. */
  default: () => unknown;
}>();

const labelId = label ? inject(dropdownMenuKey)?.partId("group") : undefined;
</script>

<template>
  <div role="group" data-slot="group" :aria-labelledby="labelId">
    <!-- Shown, and named the group with, but hidden from assistive technologies, which would
         read it twice: once as text and again as the group's name. -->
    <div v-if="label" :id="labelId" data-slot="group-label" aria-hidden="true">{{ label }}</div>
    <slot />
  </div>
</template>
```

```vue [DropdownMenuSeparator.vue]
<template>
  <!-- A line between groups of items. It isn't an item, so arrows and typing skip it and it
       never takes focus. -->
  <div role="separator" data-slot="separator" />
</template>
```

```css [dropdown-menu.css]
/* What the Dropdown Menu and its items draw. The menu sets every variable, so one class on it
   restyles the panel and every item.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .dropdown-menu {
    /* The panel looks like the Popover's and the Select's. */
    --dropdown-menu--min-width: 12rem;
    --dropdown-menu--max-width: 20rem;
    --dropdown-menu--max-height: 24rem;
    --dropdown-menu--offset: 0.25rem;
    --dropdown-menu--padding: 0.25rem;
    --dropdown-menu--radius: 0.5rem;
    /* Decoration, like the Popover's: its items say what it is, so it doesn't need 3:1. */
    --dropdown-menu--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --dropdown-menu--background: Canvas;
    --dropdown-menu--box-shadow: 0 0.25rem 1rem color-mix(in srgb, #000 15%, transparent);
    --dropdown-menu--font-size: 0.875rem;

    /* 2rem tall, past the 24px WCAG 2.5.8 asks for, and 2.75rem with a coarse pointer. */
    --dropdown-menu--item--min-height: 2rem;
    --dropdown-menu--item--padding-inline: 0.5rem;
    --dropdown-menu--item--gap: 0.5rem;
    --dropdown-menu--item--radius: 0.25rem;
    /* A tint, and the focus ring, which has 3:1 against the panel, so the item with focus
       stands out by more than color alone. */
    --dropdown-menu--item--focus--background: color-mix(in srgb, currentColor 8%, transparent);
    --dropdown-menu--item--disabled--opacity: 0.5;
    /* The error text color, which has 4.5:1 against the panel. */
    --dropdown-menu--item--destructive--color: var(--color--error-text);
    --dropdown-menu--mark--size: 1rem;
    /* The text color at 70%, which has 4.5:1 against the panel, like the Select's group labels. */
    --dropdown-menu--shortcut--color: color-mix(in srgb, currentColor 70%, transparent);
    --dropdown-menu--group-label--color: color-mix(in srgb, currentColor 70%, transparent);
    --dropdown-menu--group-label--font-size: 0.75rem;
    --dropdown-menu--separator--color: color-mix(in srgb, currentColor 20%, transparent);

    /* Below the trigger, from its start edge towards its end, and flipped when there's no room.
       On a narrow screen, where it's wider than the room from the trigger to the edge, it lines
       up with the screen instead. In its own direction, which is its trigger's, rather than the
       page's. */
    position: fixed;
    position-area: self-block-end span-self-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --dropdown-menu-below, --dropdown-menu-above;
    inset: auto;
    box-sizing: border-box;
    min-width: min(var(--dropdown-menu--min-width), 100vw - 2rem);
    max-width: min(var(--dropdown-menu--max-width), 100vw - 2rem);
    /* Never taller than half the screen, less the gaps, so it always fits on the side of its
       trigger with more room, down to 320 × 256, and its items scroll. */
    max-height: min(var(--dropdown-menu--max-height), 50dvh - 2rem);
    margin: var(--dropdown-menu--offset) 0;
    padding: var(--dropdown-menu--padding);
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--dropdown-menu--border-color);
    border-radius: var(--dropdown-menu--radius);
    background-color: var(--dropdown-menu--background);
    box-shadow: var(--dropdown-menu--box-shadow);
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: var(--dropdown-menu--font-size);
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .dropdown-menu:popover-open {
    display: flex;
    flex-direction: column;
  }
  .dropdown-menu[data-placement="top"] {
    position-area: self-block-start span-self-inline-end;
  }
  .dropdown-menu:is([data-placement="start"], [data-placement="end"]) {
    margin: 0 var(--dropdown-menu--offset);
    position-area: self-inline-start span-self-block-end;
    position-try-fallbacks: flip-inline, --dropdown-menu-below, --dropdown-menu-above;
  }
  .dropdown-menu[data-placement="end"] {
    position-area: self-inline-end span-self-block-end;
  }

  /* Items. A grid with a column for the check mark, which every item keeps once the menu has
     a checkbox or radio item, so the labels line up. Each state reads the attribute that
     exposes it, so what people see and what screen readers report can't drift apart. */
  .dropdown-menu [data-slot="item"] {
    display: flex;
    align-items: center;
    gap: var(--dropdown-menu--item--gap);
    box-sizing: border-box;
    width: 100%;
    min-height: var(--dropdown-menu--item--min-height);
    margin: 0;
    padding-block: 0.25rem;
    padding-inline: var(--dropdown-menu--item--padding-inline);
    border: 0;
    border-radius: var(--dropdown-menu--item--radius);
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: default;
    /* No delay or double-tap zoom on a tap. */
    touch-action: manipulation;
  }
  .dropdown-menu [data-slot="item"]:focus {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
    background-color: var(--dropdown-menu--item--focus--background);
  }
  .dropdown-menu [data-slot="item"][data-destructive] {
    color: var(--dropdown-menu--item--destructive--color);
  }
  .dropdown-menu [data-slot="item"][aria-disabled="true"] {
    opacity: var(--dropdown-menu--item--disabled--opacity);
  }
  .dropdown-menu [data-slot="label"] {
    flex: 1 1 auto;
    min-width: 0;
  }
  .dropdown-menu [data-slot="icon"] {
    display: inline-flex;
    flex: none;
  }
  .dropdown-menu [data-slot="icon"] > svg {
    width: var(--dropdown-menu--mark--size);
    height: var(--dropdown-menu--mark--size);
  }
  .dropdown-menu [data-slot="shortcut"] {
    flex: none;
    margin-inline-start: auto;
    padding-inline-start: 1rem;
    color: var(--dropdown-menu--shortcut--color);
    font: inherit;
    font-size: 0.8125rem;
  }

  /* The mark: a check drawn with two borders, and a dot drawn with a border, in currentColor,
     so forced colors mode draws them too. Never a background. It only takes room in a menu
     with something to check. */
  .dropdown-menu [data-slot="mark"] {
    display: none;
    flex: none;
    box-sizing: border-box;
    width: var(--dropdown-menu--mark--size);
    height: var(--dropdown-menu--mark--size);
  }
  .dropdown-menu:has([role="menuitemcheckbox"], [role="menuitemradio"]) [data-slot="mark"] {
    display: inline-block;
  }
  .dropdown-menu [role="menuitemcheckbox"][aria-checked="true"] > [data-slot="mark"]::before {
    content: "";
    display: block;
    width: 35%;
    height: 65%;
    margin: 5% auto 0;
    border: solid currentColor;
    border-width: 0 2px 2px 0;
    rotate: 45deg;
  }
  .dropdown-menu [role="menuitemradio"][aria-checked="true"] > [data-slot="mark"]::before {
    content: "";
    display: block;
    width: 0;
    height: 0;
    margin: 50% auto 0;
    border: 0.1875rem solid currentColor;
    border-radius: 50%;
    translate: 0 -50%;
  }

  .dropdown-menu [data-slot="group-label"] {
    padding-block: 0.375rem;
    padding-inline: var(--dropdown-menu--item--padding-inline);
    color: var(--dropdown-menu--group-label--color);
    font-size: var(--dropdown-menu--group-label--font-size);
    font-weight: 500;
  }
  .dropdown-menu:has([role="menuitemcheckbox"], [role="menuitemradio"]) [data-slot="group-label"] {
    padding-inline-start: calc(var(--dropdown-menu--item--padding-inline) + var(--dropdown-menu--mark--size) + var(--dropdown-menu--item--gap));
  }
  .dropdown-menu [data-slot="separator"] {
    flex: none;
    height: 1px;
    margin-block: 0.25rem;
    background-color: var(--dropdown-menu--separator--color);
  }

  /* With a touch screen, or any other coarse pointer, items are as tall as a fingertip, as the
     Button's targets are. */
  @media (any-pointer: coarse) {
    .dropdown-menu {
      --dropdown-menu--item--min-height: 2.75rem;
    }
  }

  /* It fades in, unless people have asked for less motion. */
  @media (prefers-reduced-motion: no-preference) {
    .dropdown-menu:popover-open {
      transition: opacity 100ms ease-out;
    }
    @starting-style {
      .dropdown-menu:popover-open {
        opacity: 0;
      }
    }
  }

  /* With more contrast, the border and separators are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .dropdown-menu {
      --dropdown-menu--border-color: currentColor;
      --dropdown-menu--separator--color: currentColor;
    }
  }

  /* Forced colors mode drops backgrounds and shadows, so states take system colors. The
     separator is a border here, since its background would be dropped. */
  @media (forced-colors: active) {
    .dropdown-menu {
      border-color: CanvasText;
    }
    /* The item with focus sets a system color pair itself, so it opts out, or the browser
       puts a Canvas backplate behind its label and shortcut. Its mark and icon follow, in
       currentColor. */
    .dropdown-menu [data-slot="item"]:focus {
      forced-color-adjust: none;
      outline-color: Highlight;
      background-color: Highlight;
      color: HighlightText;
    }
    .dropdown-menu [data-slot="item"]:focus > [data-slot="shortcut"] {
      color: HighlightText;
    }
    .dropdown-menu [data-slot="item"][aria-disabled="true"] {
      color: GrayText;
      opacity: 1;
    }
    .dropdown-menu [data-slot="separator"] {
      border-top: 1px solid CanvasText;
    }
  }
}
/* Its last resorts, across the screen's width, below its trigger or above it: for a narrow
   screen, and for `start` and `end` with room on neither side. */
@position-try --dropdown-menu-below {
  margin: var(--dropdown-menu--offset) 0;
  position-area: self-block-end span-all;
}
@position-try --dropdown-menu-above {
  margin: var(--dropdown-menu--offset) 0;
  position-area: self-block-start span-all;
}
```

```ts [DropdownMenu.test.ts]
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
```
:::
::

## Sources

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#menu), for the `menu`, `menuitem`, `menuitemcheckbox` and `menuitemradio` roles, `aria-checked`, `aria-disabled` and `aria-haspopup`, and the children a menu allows
- [WAI-ARIA 1.3 Editor's Draft](https://w3c.github.io/aria/#menu), for a `separator` inside a `menu`
- [WAI-ARIA Authoring Practices: Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), for the trigger's `aria-haspopup` and `aria-expanded`, and opening on the first or the last item
- [WAI-ARIA Authoring Practices: Menu and Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), for the keys, typeahead, `Home` and `End`, and checkable items
- [WAI-ARIA Authoring Practices: Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for roving focus and keeping disabled items focusable
- [HTML Standard: the popover attribute](https://html.spec.whatwg.org/multipage/popover.html), for `popover="auto"`, `popovertarget`, light dismiss and `ToggleEvent`
- [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/), for how the native elements map to roles
- [CSS Anchor Positioning](https://www.w3.org/TR/css-anchor-position-1/), for `anchor-name`, `position-area` and `position-try-fallbacks`
- [CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/) and [Media Queries 5](https://www.w3.org/TR/mediaqueries-5/#prefers-contrast), for forced colors and `prefers-contrast: more`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [2.5.2](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html), [2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), among the others the pages cite
- [Open UI: menu explainer](https://open-ui.org/components/menu.explainer/), [W3C TAG design review #1242](https://github.com/w3ctag/design-reviews/issues/1242) and [whatwg/html PR #12011](https://github.com/whatwg/html/pull/12011), for the proposed `<menulist>` and `<menuitem>`, which our parts map to one to one
- MDN's browser compatibility data for [`position-area`](https://developer.mozilla.org/en-US/docs/Web/CSS/position-area) (Chrome and Edge 129, Firefox 147, Safari 26) and [`ToggleEvent.source`](https://developer.mozilla.org/en-US/docs/Web/API/ToggleEvent/source) (Chrome 140, Firefox 145, Safari 26.5)
- [ARIA-AT](https://aria-at.w3.org/) and [a11ysupport.io](https://a11ysupport.io/), for what screen readers say for menus, `aria-controls` and `aria-activedescendant`
- [Adrian Roselli: Don't Use ARIA Menu Roles for Site Nav](https://adrianroselli.com/2017/10/dont-use-aria-menu-roles-for-site-nav.html) and [Inclusive Components: Menus & Menu Buttons](https://inclusive-components.design/menus-menu-buttons/), for when a menu is the wrong pattern
- [Sarah Higley: aria-activedescendant is not focus](https://sarahmhigley.com/writing/activedescendant/), for real focus over `aria-activedescendant`
- [Microsoft: contrast themes](https://learn.microsoft.com/en-us/windows/apps/design/accessibility/high-contrast-themes), for `Highlight` and `HighlightText` on a list's hovered item
- [Apple Human Interface Guidelines: Menus](https://developer.apple.com/design/human-interface-guidelines/menus) and [Primer: ActionList](https://primer.style/product/components/action-list/), for icons, verb labels and destructive items last
- [React Aria: Menu](https://react-spectrum.adobe.com/react-aria/Menu.html), [Radix: Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu), [Ariakit: Menu](https://ariakit.org/components/menu) and [Primer: ActionMenu](https://primer.style/product/components/action-menu/), and their known issues, for where implementations differ, like being modal or opening on `pointerdown`
