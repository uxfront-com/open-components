<script lang="ts">
/**
 * Why the menu closed: people pressed `Escape`, pressed outside it, ran an item, pressed
 * `Tab`, or `closed` for anything else, like the Dialog around it closing. It has already
 * closed by the time `close` fires.
 */
export type ContextMenuCloseReason = "escape" | "outside" | "select" | "tab" | "closed";

// What marks a thing in the page, with its value, and the thing the menu is open for.
const VALUE = "data-context-value";
const OPEN = "data-context-open";

// How long a finger or a pen is held to open it, in milliseconds, and how far it can move in
// the meantime, in pixels, before it's a scroll.
const HOLD = 500;
const SLOP = 10;
// How long after a press lifts its click can still come, in milliseconds.
const LIFT = 300;
// How far under the thing it opens from the keyboard, and how close it gets to the screen's
// edges, in pixels.
const GAP = 4;
const EDGE = 8;

const MODIFIERS = ["Shift", "Control", "Alt", "Meta"];

// Where people type, paste and fix spelling, which needs the browser's own menu.
const FIELDS =
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="image"], [type="file"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]';

// The area of every Context Menu on the page, by its menu, so where areas nest, each one can
// tell whether it's the innermost.
const areas = new Map<HTMLElement, () => string>();

/** The menu whose area is the closest one around an element. */
function menuFor(target: Element) {
  for (let el: Element | null = target; el; el = el.parentElement) {
    for (const [menu, area] of areas) {
      if (el.id && el.id === area()) {
        return menu;
      }
    }
  }
  return undefined;
}

/** Whether people have selected text in an element. */
function isSelected(target: Element) {
  const selection = getSelection();
  return !!selection && !selection.isCollapsed && selection.getRangeAt(0).intersectsNode(target);
}

/** Where the menu goes along one axis: at `start`, or flipped when only that side has room, and always on screen. */
function fit(start: number, flipped: number, size: number, screen: number) {
  const fits = (at: number) => at >= EDGE && at + size <= screen - EDGE;
  const at = !fits(start) && fits(flipped) ? flipped : start;
  return Math.max(EDGE, Math.min(at, screen - EDGE - size));
}
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref, useTemplateRef } from "vue";
import { dropdownMenuKey } from "../dropdown-menu/DropdownMenu.vue";
import { closeOtherMenus, ITEMS, onMousedown, trackOpen, useMenuItems } from "../dropdown-menu/menu";
import "../dropdown-menu/dropdown-menu.css";
import "./context-menu.css";

export interface ContextMenuProps {
  /** The menu's ID, which every ID inside it starts with. */
  id: string;
  /** The ID of the element that holds the things it's for, each with a `data-context-value`. It can be the thing itself, like a canvas. */
  area: string;
  /** The menu's name, like "File actions", since no button names it. */
  label: string;
}

const { id, area, label } = defineProps<ContextMenuProps>();

const emit = defineEmits<{
  /** It's about to show, or to move to another thing, with that thing's `data-context-value`, so you can change the items first. */
  open: [value: string];
  /** It closed, and why. */
  close: [reason: ContextMenuCloseReason];
}>();

defineSlots<{
  /** The Dropdown Menu's items, groups and separators, and nothing else. */
  default?: () => unknown;
}>();

const menu = useTemplateRef<HTMLElement>("menu");
const state = ref<"open" | "closed">("closed");

let count = 0;
provide(dropdownMenuKey, {
  partId: (part) => `${id}-${part}-${count++}`,
  close: () => close("select"),
});

// The thing it's open for, what focus goes back to, and where it goes: at a point on the
// thing, which moves with it as the page scrolls, or under the element that had focus.
let thing: Element | null = null;
let trigger: HTMLElement | undefined;
let anchor: { el: Element; point?: { x: number; y: number } } | undefined;

let showing = false;
let reason: ContextMenuCloseReason | null = "closed";
// Whether people have yet to press a key or point at an item since it opened.
let settling = false;

// The press under way, or the last one, until people press a key.
interface Press {
  touch: boolean;
  x: number;
  y: number;
  /** It started outside the menu. */
  outside: boolean;
  /** It started on text people had already selected. */
  selection: boolean;
  /** It opened the menu, so lifting it does nothing. */
  opened: boolean;
  lifted: boolean;
}
let press: Press | undefined;
let holding: ReturnType<typeof setTimeout> | undefined;
let lifting: ReturnType<typeof setTimeout> | undefined;

const { focusItem, onKeydown, unnamed, forgetTyped } = useMenuItems({
  menu: () => menu.value,
  trigger: () => trigger,
  close,
});

/** The thing in this menu's area that an element belongs to. */
function thingFor(target: Element) {
  if (menuFor(target) !== menu.value) {
    return null;
  }
  const found = target.closest(`[${VALUE}]`);
  if (!found || !document.getElementById(area)?.contains(found)) {
    return null;
  }
  // A layer of the thing's own, like its open "More actions" menu, isn't part of it.
  const layer = target.closest("[popover], dialog");
  return layer && layer !== found && found.contains(layer) ? null : found;
}

// What focus goes back to: the thing, or something in it, whenever any of it can take focus,
// so people's next key acts on the thing they were on. What's under the pointer comes first,
// since Safari doesn't focus a button people press. A thing with nothing to focus is the only
// one that gives focus back to what had it before, wherever that is.
function returnTarget(target: Element, on: Element) {
  const active = document.activeElement as HTMLElement | null;
  const focused = menu.value?.contains(active) ? trigger : active === document.body ? undefined : (active ?? undefined);
  const pressed = target.closest<HTMLElement>(FOCUSABLE);
  if (pressed && on.contains(pressed)) {
    return pressed;
  }
  if (focused && on.contains(focused)) {
    return focused;
  }
  if (on.matches(FOCUSABLE)) {
    return on as HTMLElement;
  }
  const controls = [...on.querySelectorAll<HTMLElement>(FOCUSABLE)];
  return controls.find((el) => el.checkVisibility({ visibilityProperty: true }) && !menu.value?.contains(el)) ?? focused;
}

function openFor(on: Element, target: Element, point?: { x: number; y: number }) {
  const el = menu.value;
  if (!el) {
    return;
  }
  // First, so a menu that gives focus back does it before this one looks at what has focus.
  closeOtherMenus(el);
  trigger = returnTarget(target, on);
  thing?.removeAttribute(OPEN);
  thing = on;
  thing.setAttribute(OPEN, "");
  const box = on.getBoundingClientRect();
  anchor = point ? { el: on, point: { x: point.x - box.left, y: point.y - box.top } } : { el: target };
  forgetTyped();
  settling = true;
  emit("open", on.getAttribute(VALUE) ?? "");
  // Open already, it moves, and starts again on its first item.
  if (!showing) {
    el.showPopover();
  }
  place();
  focusItem(0);
}

// Focus goes back first, then the menu hides, so whatever the item does next, like opening a
// Dialog, starts from the thing and gives focus back to it. After a press outside, focus
// stays where people pressed.
function close(why: ContextMenuCloseReason | null) {
  if (!showing) {
    return;
  }
  reason = why;
  if (why && why !== "outside") {
    trigger?.focus();
  }
  menu.value?.hidePopover();
}

function onBeforetoggle(event: Event) {
  showing = (event as ToggleEvent).newState === "open";
  listen(showing);
  trackOpen(event.currentTarget as HTMLElement, showing ? () => close("outside") : undefined);
  if (showing) {
    reason = "closed";
    return;
  }
  // Hidden with focus still in it, by your code or by a layer around it, focus would fall to
  // the top of the page.
  if (menu.value?.contains(document.activeElement)) {
    trigger?.focus();
  }
  thing?.removeAttribute(OPEN);
  thing = null;
  forgetTyped();
}

function onToggle(event: Event) {
  state.value = (event as ToggleEvent).newState === "open" ? "open" : "closed";
  if (state.value === "closed" && reason) {
    emit("close", reason);
  }
}

// `open` lets a page change the items, and frameworks draw them in their own time. So focus
// stays on the first item, whichever that is by now, until people press a key or point at
// one. After that, it only moves when the item that had it goes away.
function onItemsChange() {
  if (settling || !menu.value?.contains(document.activeElement)) {
    focusItem(0);
  }
  place();
}

function onPointermove(event: PointerEvent) {
  if ((event.target as Element).closest(ITEMS)) {
    settling = false;
  }
}

// At the pointer, growing towards the end of the line, or under what had focus, lined up with
// its start edge. Near an edge of the screen it flips to the other side, and slides back in
// when neither side has room. The stylesheet keeps it smaller than the screen.
function place() {
  const el = menu.value;
  if (!el || !anchor?.el.isConnected) {
    return;
  }
  const { point } = anchor;
  const box = anchor.el.getBoundingClientRect();
  const x = box.left + (point?.x ?? 0);
  const y = box.top + (point?.y ?? 0);
  const from = point ? { left: x, right: x, top: y, bottom: y } : box;
  const { width, height } = el.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const gap = point ? 0 : GAP;

  const rightwards = from.left;
  const leftwards = from.right - width;
  const rtl = getComputedStyle(anchor.el).direction === "rtl";
  el.style.left = `${rtl ? fit(leftwards, rightwards, width, clientWidth) : fit(rightwards, leftwards, width, clientWidth)}px`;
  el.style.top = `${fit(from.bottom + gap, from.top - gap - height, height, clientHeight)}px`;
}

function onPagePointerdown(event: PointerEvent) {
  clearTimeout(holding);
  if (!event.isPrimary) {
    // A second finger is a pinch, not a long press.
    return;
  }
  clearTimeout(lifting);
  const target = event.target as Element;
  const current: Press = {
    touch: event.pointerType !== "mouse",
    x: event.clientX,
    y: event.clientY,
    outside: !menu.value?.contains(target),
    // Read now, since a right-click selects the word under it in Safari.
    selection: isSelected(target),
    opened: false,
    lifted: false,
  };
  press = current;
  // Safari on iOS never fires `contextmenu`, so the menu times a long press itself.
  if (current.touch && thingFor(target) && !keepsNative(target)) {
    holding = setTimeout(() => {
      // Looked up again, since the page can change under a held finger.
      const on = thingFor(target);
      if (on) {
        current.opened = true;
        openFor(on, target, current);
      }
    }, HOLD);
  }
}

function onPagePointermove(event: PointerEvent) {
  if (press?.touch && Math.hypot(event.clientX - press.x, event.clientY - press.y) > SLOP) {
    clearTimeout(holding);
  }
}

function onPagePointerup(event: PointerEvent) {
  clearTimeout(holding);
  if (!press || !event.isPrimary) {
    return;
  }
  press.lifted = true;
  if (press.opened) {
    // Its click comes right after it, if it comes at all.
    lifting = setTimeout(() => (press = undefined), LIFT);
    return;
  }
  // A right-click is `contextmenu`'s to handle, except with Shift, when Firefox doesn't fire it.
  const rightClick = event.button === 2 && !event.shiftKey;
  if (showing && press.outside && !rightClick && !menu.value?.contains(event.target as Node)) {
    close("outside");
  }
}

function onPagePointercancel() {
  clearTimeout(holding);
  if (press?.opened) {
    lifting = setTimeout(() => (press = undefined), LIFT);
  }
}

// The mouse events and the click that a press ends with belong to it once it has opened the
// menu. They'd move focus out, follow the link under the finger or run the item under it.
function swallow(event: Event) {
  if (press?.opened) {
    event.preventDefault();
    event.stopPropagation();
  }
}

// Whether people need the browser's own menu here.
function keepsNative(target: Element) {
  return !!target.closest(FIELDS) || !!press?.selection;
}

function onContextmenu(event: MouseEvent) {
  const target = event.target as Element;
  if (menu.value?.contains(target)) {
    event.preventDefault();
    return;
  }
  clearTimeout(holding);
  // With no press before it, it comes from a key or a screen reader.
  const pointer = press;
  const on = event.defaultPrevented || keepsNative(target) || (pointer && event.shiftKey) ? null : thingFor(target);
  if (!on) {
    close("outside");
    return;
  }
  event.preventDefault();
  if (pointer && isSelected(target)) {
    // The word Safari just selected. Left there, the next right-click would be on selected text.
    getSelection()?.removeAllRanges();
  }
  if (!pointer) {
    openFor(on, target);
  } else if (!pointer.opened) {
    // On Windows it comes once the button has lifted, with nothing left to swallow.
    pointer.opened = !pointer.lifted;
    openFor(on, target, { x: event.clientX, y: event.clientY });
  }
}

// The keys themselves, since no browser on a Mac fires `contextmenu` for Shift+F10. Where one
// does, it comes with focus already in the menu, which leaves it alone.
function onPageKeydown(event: KeyboardEvent) {
  // Windows repeats a held Shift, which is part of a right-click rather than a key press.
  if (MODIFIERS.includes(event.key)) {
    return;
  }
  press = undefined;
  const target = event.target as Element;
  const inside = !!menu.value?.contains(target);
  const asks = event.shiftKey ? event.key === "F10" : event.key === "ContextMenu";
  if (!asks || event.ctrlKey || event.altKey || event.metaKey) {
    if (inside) {
      settling = false;
    }
    return;
  }
  if (inside) {
    event.preventDefault();
    return;
  }
  const on = event.defaultPrevented || keepsNative(target) ? null : thingFor(target);
  if (on) {
    event.preventDefault();
    openFor(on, target);
  }
}

// Escape closes it wherever focus is, before a Dialog around it hears the key.
function onEscape(event: KeyboardEvent) {
  if (event.key === "Escape" && !menu.value?.contains(event.target as Node)) {
    event.preventDefault();
    event.stopPropagation();
    close("escape");
  }
}

// The browser doesn't close it for another menu that your code opens.
function onOtherMenu(event: Event) {
  const other = event.target as Element;
  if (other !== menu.value && (event as ToggleEvent).newState === "open" && other.getAttribute("role") === "menu") {
    close("outside");
  }
}

const onDialogClose = () => close("closed");

// What makes Back close the menu on Android. A `manual` popover gets no close requests of its
// own, and TypeScript doesn't know `CloseWatcher` yet.
interface CloseWatcher {
  onclose: (() => void) | null;
  destroy: () => void;
}
let watcher: CloseWatcher | undefined;
let observer: MutationObserver | undefined;

// What it hears while it's open.
function listen(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("scroll", place, { capture: true, passive: true } as AddEventListenerOptions);
  window[method]("resize", place);
  document[method]("keydown", onEscape as EventListener, true);
  document[method]("beforetoggle", onOtherMenu, true);
  menu.value?.closest("dialog")?.[method]("close", onDialogClose);
  watcher?.destroy();
  observer?.disconnect();
  if (!on || !menu.value) {
    return;
  }
  const { CloseWatcher: Watcher } = globalThis as { CloseWatcher?: new () => CloseWatcher };
  if (Watcher) {
    watcher = new Watcher();
    watcher.onclose = () => close("closed");
  }
  observer = new MutationObserver(onItemsChange);
  observer.observe(menu.value, { childList: true, characterData: true, subtree: true });
}

// What it hears on the page all the time, so things and areas added later work too.
function listenToPage(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  document[method]("pointerdown", onPagePointerdown as EventListener, true);
  document[method]("pointermove", onPagePointermove as EventListener, { capture: true, passive: true } as AddEventListenerOptions);
  document[method]("pointerup", onPagePointerup as EventListener, true);
  document[method]("pointercancel", onPagePointercancel, true);
  document[method]("mousedown", swallow, true);
  document[method]("click", swallow, true);
  document[method]("contextmenu", onContextmenu as EventListener);
  document[method]("keydown", onPageKeydown as EventListener);
}

onMounted(() => {
  const el = menu.value;
  if (!el) {
    return;
  }
  areas.set(el, () => area);
  listenToPage(true);

  if (import.meta.env.DEV) {
    if (!document.getElementById(area)) {
      console.warn(`[ContextMenu] has no area: no element has the id "${area}".`, el);
    }
    for (const item of unnamed()) {
      console.warn("[ContextMenu] has an item with no text: every item needs a visible label.", item);
    }
  }
});

onBeforeUnmount(() => {
  close(null);
  listen(false);
  listenToPage(false);
  if (menu.value) {
    trackOpen(menu.value, undefined);
    areas.delete(menu.value);
  }
  clearTimeout(holding);
  clearTimeout(lifting);
  forgetTyped();
});
</script>

<template>
  <!-- popover="manual" puts it in the top layer. Firefox and Safari close an `auto` one as the
       button that opened it lifts, so the menu closes itself. It has the `dropdown-menu` class
       too, which draws the panel and the items. -->
  <div
    :id="id"
    ref="menu"
    class="context-menu dropdown-menu"
    role="menu"
    :aria-label="label"
    popover="manual"
    :data-state="state"
    @beforetoggle="onBeforetoggle"
    @toggle="onToggle"
    @keydown="onKeydown"
    @mousedown="onMousedown"
    @pointermove="onPointermove"
  >
    <slot />
  </div>
</template>
