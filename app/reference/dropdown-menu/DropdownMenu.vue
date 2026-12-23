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
