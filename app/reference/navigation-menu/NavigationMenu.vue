<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, useAttrs, useId, useTemplateRef, watch } from "vue";

/** A page people can go to. */
export interface NavigationMenuLink {
  label: string;
  href: string;
  /** A line under the link, inside a section. It's beside the link, so it isn't part of its name. */
  description?: string;
  items?: never;
}

/** Links under a heading, inside a section. */
export interface NavigationMenuGroup {
  label: string;
  items: Array<NavigationMenuLink>;
  href?: never;
}

/** A button that opens a panel of links. It has no `href`: its own page goes first inside, like "All products". */
export interface NavigationMenuSection {
  label: string;
  items: Array<NavigationMenuLink | NavigationMenuGroup>;
  href?: never;
}

export type NavigationMenuItem = NavigationMenuLink | NavigationMenuSection;

export interface NavigationMenuProps {
  /** The links and the sections, in order. */
  items: Array<NavigationMenuItem>;
  /** The navigation's name, for screen readers. They add the word "navigation" themselves. */
  label?: string;
  /** The `href` of the page people are on. Your app passes it, since only your router knows it on the server too. */
  current?: string;
  /** The name of the button that opens the list on a small screen, the same open and closed. */
  menuLabel?: string;
  /** The width under which the list folds behind that button: 640px, 768px, 1024px or never. */
  collapse?: "sm" | "md" | "lg" | "never";
  /** `light` is for a light background and `dark` for a dark one, in every theme. `neutral` follows the theme. */
  color?: "light" | "dark" | "neutral";
  variant?: "ghost" | "link";
  size?: "sm" | "md" | "lg";
}

const {
  items,
  label = "Main",
  current = "",
  menuLabel = "Menu",
  collapse = "md",
  color = "neutral",
  variant = "ghost",
  size = "md",
} = defineProps<NavigationMenuProps>();

/** Whether the folded list is open. On a wide screen there's no folded list, so it goes back to `false`. */
const open = defineModel<boolean>("open", { default: false });

defineSlots<{
  /** A link, when it's your router's or holds a picture. Set `aria-current="page"` on it when `current` is true. */
  item?: (props: { item: NavigationMenuLink; current: boolean }) => unknown;
  /** The button that opens the folded list. Set its `popovertarget` and `aria-controls` to `controls`. */
  toggle?: (props: { controls: string }) => unknown;
}>();

const attrs = useAttrs();
const id = useId();
const listId = `${id}-list`;
const panelId = (key: string) => `${id}-panel-${key}`;
const root = useTemplateRef<HTMLElement>("root");
const list = useTemplateRef<HTMLElement>("list");
const toggle = useTemplateRef<HTMLElement>("toggle");

interface LinkView {
  link: NavigationMenuLink;
  current: boolean;
}
interface GroupView {
  /** Links beside a group go in a group of their own, which has no heading. */
  label?: string;
  links: Array<LinkView>;
}

// What it draws. Only the first link to the current page is marked, so a page that's in the
// menu twice is still one place.
const entries = computed(() => {
  let found = false;
  const view = (link: NavigationMenuLink): LinkView => {
    const here = !found && current !== "" && link.href === current;
    found ||= here;
    return { link, current: here };
  };
  return items.map((item, index) => {
    const key = String(index);
    if (!item.items) {
      return { key, label: item.label, link: view(item), groups: [], current: false };
    }
    const groups: Array<GroupView> = [];
    for (const child of item.items) {
      if (child.items) {
        groups.push({ label: child.label, links: child.items.map(view) });
        continue;
      }
      const last = groups.at(-1);
      if (last && last.label === undefined) {
        last.links.push(view(child));
      } else {
        groups.push({ links: [view(child)] });
      }
    }
    const here = groups.some((group) => group.links.some((row) => row.current));
    return { key, label: item.label, link: undefined, groups, current: here };
  });
});

// The sections that are open, by key. On a wide screen the browser opens them, as popovers,
// and keeps one open at a time. In the folded list they open in place, and several can be.
const expanded = reactive(new Set<string>());

// The stylesheet decides when the list folds, and this only asks whether its button is showing,
// so a breakpoint of yours works too.
const folded = () => !!toggle.value && getComputedStyle(toggle.value).display !== "none";
const showing = (el?: HTMLElement | null) => !!el && "showPopover" in el && el.matches(":popover-open");
const panelOf = (key: string) => document.getElementById(panelId(key));
const triggerOf = (key: string) => panelOf(key)?.previousElementSibling as HTMLElement | null | undefined;
const holds = (key: string, target: EventTarget | null) => !!panelOf(key)?.parentElement?.contains(target as Node);

function close(key: string) {
  panelOf(key)?.hidePopover?.();
  expanded.delete(key);
}

// The list goes first, while the link people followed is still showing, so the browser gives
// focus back to the button that opened it.
function closeAll() {
  list.value?.hidePopover?.();
  for (const key of expanded) {
    close(key);
  }
}

function onListToggle(event: Event) {
  // From the event, since the model changes only once the app has passed it back.
  const opened = (event as ToggleEvent).newState === "open";
  open.value = opened;
  if (opened) {
    follow(list.value, toggle.value);
  } else {
    release(event.target as HTMLElement);
    expanded.clear();
  }
}

function onPanelToggle(key: string, event: Event) {
  const panel = event.target as HTMLElement;
  if ((event as ToggleEvent).newState === "closed") {
    release(panel);
    expanded.delete(key);
    return;
  }
  expanded.add(key);
  if (!folded()) {
    follow(panel, triggerOf(key));
  }
}

// Safari doesn't focus a button on a click. With focus on it, Escape and Tab start from the
// right place there too.
const focusOnPress = (event: MouseEvent) => (event.currentTarget as HTMLElement).focus({ preventScroll: true });

// On a wide screen the browser does it all, from `popovertarget`. In the folded list a panel
// would cover the other sections, so the press never gets that far, and it opens in place.
function onPress(key: string, event: MouseEvent) {
  focusOnPress(event);
  if (!folded()) {
    return;
  }
  event.preventDefault();
  if (expanded.has(key)) {
    close(key);
  } else {
    expanded.add(key);
  }
}

// A router shows the next page with no load, so nothing else would close what's open. With a
// key held down the link opens somewhere else, and people are still here.
function onClick(event: MouseEvent) {
  const link = (event.target as Element).closest("a[href]");
  if (link && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
    closeAll();
  }
}

// One level at a time. Canceling the key keeps the browser, and a Dialog around it, from
// closing something else on the same press.
function onKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented) {
    return;
  }
  const section = [...expanded].find((key) => !folded() || holds(key, event.target));
  if (section !== undefined) {
    const trigger = triggerOf(section);
    close(section);
    trigger?.focus();
  } else if (showing(list.value)) {
    list.value?.hidePopover();
    toggle.value?.querySelector<HTMLElement>("button, [popovertarget]")?.focus();
  } else {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

// On a wide screen an open section hangs over what's below it, which is the next row of
// buttons when the row wraps, so it closes as soon as focus is anywhere else. Sections in the
// folded list cover nothing, and close with it. It listens on the page, since focus can also
// come from nowhere, like when the link that had it is gone.
function onFocusin({ target }: FocusEvent) {
  if (!root.value?.contains(target as Node)) {
    closeAll();
  } else if (!folded()) {
    for (const key of expanded) {
      if (!holds(key, target)) {
        close(key);
      }
    }
  }
}

// What's placed against which button. CSS places a panel until the script does, and steps
// aside once it has `data-side`.
const placed = new Map<HTMLElement, HTMLElement>();
// The browser says nothing when a popover leaves the page, so a section that's taken out of
// `items` while it's open is forgotten here.
watch(
  () => items,
  () => {
    for (const key of expanded) {
      if (!panelOf(key)) {
        expanded.delete(key);
      }
    }
    for (const el of placed.keys()) {
      if (!el.isConnected) {
        placed.delete(el);
      }
    }
  },
  { flush: "post", deep: true },
);
/** The space it keeps from the edges of the screen, in pixels. */
const EDGE = 16;

function follow(el?: HTMLElement | null, anchor?: HTMLElement | null) {
  if (!el || !anchor) {
    return;
  }
  placed.set(el, anchor);
  place(el, anchor);
}

function release(el: HTMLElement) {
  placed.delete(el);
  el.removeAttribute("data-side");
  el.style.removeProperty("inset");
  el.style.removeProperty("max-height");
}

// Under the button, or above it when there's more room there, from the side people read from,
// and never past the edges of the screen. When it's taller than the room it has, it scrolls.
function place(el: HTMLElement, anchor: HTMLElement) {
  el.dataset.side ??= "bottom";
  const a = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  // Its margin is the gap, which `inset` places it outside of.
  const gap = Number.parseFloat(getComputedStyle(el).marginTop) || 0;
  const width = el.offsetWidth;
  // Its whole height, scrolled or not.
  const height = el.scrollHeight + el.offsetHeight - el.clientHeight;
  const room = { bottom: clientHeight - a.bottom - gap - EDGE, top: a.top - gap - EDGE };
  const side = height > room.bottom && room.top > room.bottom ? "top" : "bottom";
  const maxHeight = Math.max(0, room[side]);
  const start = getComputedStyle(anchor).direction === "rtl" ? a.right - width : a.left;
  const left = Math.max(EDGE, Math.min(start, clientWidth - EDGE - width));
  const top = side === "bottom" ? a.bottom : a.top - gap * 2 - Math.min(height, maxHeight);
  el.dataset.side = side;
  el.style.inset = `${top}px auto auto ${left}px`;
  el.style.maxHeight = `${maxHeight}px`;
}

function update() {
  for (const [el, anchor] of placed) {
    place(el, anchor);
  }
}

// Across the width where the list folds, nothing that's open belongs to the new layout.
let wasFolded = false;
function onLayout() {
  if (folded() !== wasFolded) {
    wasFolded = !wasFolded;
    closeAll();
  }
  update();
}
watch(() => collapse, onLayout, { flush: "post" });

function sync() {
  if (open.value && !folded()) {
    open.value = false;
  } else if (list.value?.showPopover && open.value !== showing(list.value)) {
    list.value[open.value ? "showPopover" : "hidePopover"]();
  }
}
watch(open, sync, { flush: "post" });

onMounted(() => {
  wasFolded = folded();
  // People may have opened the list or a section before the script ran, and it stays open.
  if (showing(list.value)) {
    open.value = true;
    follow(list.value, toggle.value);
  } else {
    sync();
  }
  for (const { key, link } of entries.value) {
    if (!link && showing(panelOf(key))) {
      expanded.add(key);
      if (!wasFolded) {
        follow(panelOf(key), triggerOf(key));
      }
    }
  }
  document.addEventListener("focusin", onFocusin);
  window.addEventListener("resize", onLayout);
  window.addEventListener("scroll", update, { capture: true, passive: true });

  if (import.meta.env.DEV) {
    if (!label.trim() && !attrs["aria-labelledby"]) {
      console.warn("[NavigationMenu] has no name: give it a label, so people can tell it from the page's other navigations.", root.value);
    }
    for (const entry of entries.value) {
      if (!entry.link && !entry.groups.some((group) => group.links.length)) {
        console.warn(`[NavigationMenu] The section "${entry.label}" has no links: leave it out, or make it a link with an href.`, root.value);
      }
    }
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("focusin", onFocusin);
  window.removeEventListener("resize", onLayout);
  window.removeEventListener("scroll", update, { capture: true });
});
</script>

<template>
  <nav
    ref="root"
    class="navigation-menu"
    :aria-label="label"
    :data-collapse="collapse"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    @click="onClick"
    @keydown="onKeydown"
  >
    <!-- The browser opens and closes everything here from `popovertarget`, so every link can be
         reached before the script runs, and without it. -->
    <div ref="toggle" data-slot="toggle">
      <slot name="toggle" :controls="listId">
        <button
          type="button"
          :aria-label="menuLabel"
          :aria-expanded="open"
          :aria-controls="listId"
          :popovertarget="listId"
          @click="focusOnPress"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="M2 4h12M2 8h12M2 12h12" />
          </svg>
        </button>
      </slot>
    </div>
    <!-- One list for every screen. On a wide one, nobody opens this popover, and CSS shows it in
         the page. Safari drops the list role along with the markers, and `role` brings it back.
         With `tabindex`, a press on plain text keeps focus in what's open, so Escape still knows
         what to close. Tab skips it. The list only has it while it's open, or a Dialog around a
         closed one would start on it. -->
    <ul :id="listId" ref="list" data-slot="list" role="list" popover="auto" :tabindex="open ? -1 : undefined" @toggle="onListToggle">
      <li v-for="entry in entries" :key="entry.key" data-slot="item">
        <slot v-if="entry.link" name="item" :item="entry.link.link" :current="entry.link.current">
          <a :href="entry.link.link.href" :aria-current="entry.link.current ? 'page' : undefined">{{ entry.label }}</a>
        </slot>
        <template v-else>
          <button
            type="button"
            data-slot="trigger"
            :popovertarget="panelId(entry.key)"
            :aria-expanded="expanded.has(entry.key)"
            :aria-current="entry.current ? 'true' : undefined"
            @click="onPress(entry.key, $event)"
          >
            {{ entry.label }}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <!-- Right after its button, so Tab goes from one into the other. -->
          <div :id="panelId(entry.key)" data-slot="panel" popover="auto" tabindex="-1" @toggle="onPanelToggle(entry.key, $event)">
            <div v-for="(group, index) in entry.groups" :key="index" data-slot="group">
              <!-- Not a heading, or the site's menu would be in every page's outline. It names its list. -->
              <p v-if="group.label !== undefined" :id="`${panelId(entry.key)}-${index}`" data-slot="group-label">{{ group.label }}</p>
              <ul
                data-slot="links"
                role="list"
                :aria-labelledby="group.label !== undefined ? `${panelId(entry.key)}-${index}` : undefined"
              >
                <li v-for="(row, at) in group.links" :key="at">
                  <slot name="item" :item="row.link" :current="row.current">
                    <a :href="row.link.href" :aria-current="row.current ? 'page' : undefined">{{ row.link.label }}</a>
                  </slot>
                  <p v-if="row.link.description" data-slot="description">{{ row.link.description }}</p>
                </li>
              </ul>
            </div>
          </div>
        </template>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The navigation's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .navigation-menu {
    --navigation-menu--font-size: 0.875rem;
    --navigation-menu--line-height: 1.25rem;
    --navigation-menu--gap: 0.25rem;
    --navigation-menu--color: var(--color--neutral-text);
    /* The links and the buttons. */
    --navigation-menu--item--height: 2.25rem;
    --navigation-menu--item--padding: 0.75rem;
    --navigation-menu--item--radius: 0.375rem;
    --navigation-menu--icon--size: 1rem;
    --navigation-menu--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --navigation-menu--active--background: color-mix(in srgb, currentColor 14%, transparent);
    /* The line that marks the current page and its section, so color alone never does. */
    --navigation-menu--current--color: var(--color--primary-text);
    --navigation-menu--current--thickness: 3px;
    /* An open section, and the folded list. */
    --navigation-menu--panel--offset: 0.25rem;
    --navigation-menu--panel--padding: 0.5rem;
    --navigation-menu--panel--radius: 0.5rem;
    --navigation-menu--panel--background: Canvas;
    --navigation-menu--panel--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --navigation-menu--panel--box-shadow: 0 0.25rem 1rem color-mix(in srgb, #000 15%, transparent);
    --navigation-menu--group--width: 13rem;
    --navigation-menu--group--gap: 1rem;
    /* The group's heading and the line under a link. */
    --navigation-menu--description--color: color-mix(in srgb, currentColor 75%, transparent);

    color: var(--navigation-menu--color);
    font-family: inherit;
    font-size: var(--navigation-menu--font-size);
    line-height: var(--navigation-menu--line-height);
  }
  .navigation-menu[data-size="sm"] {
    --navigation-menu--font-size: 0.75rem;
    --navigation-menu--line-height: 1rem;
    --navigation-menu--item--height: 1.75rem;
    --navigation-menu--item--padding: 0.5rem;
    --navigation-menu--icon--size: 0.875rem;
  }
  .navigation-menu[data-size="lg"] {
    --navigation-menu--font-size: 1rem;
    --navigation-menu--line-height: 1.5rem;
    --navigation-menu--item--height: 2.75rem;
    --navigation-menu--item--padding: 1rem;
    --navigation-menu--icon--size: 1.125rem;
  }
  /* The tokens and the system colors follow `color-scheme`, so this fixes them all. */
  .navigation-menu[data-color="light"] {
    color-scheme: light;
  }
  .navigation-menu[data-color="dark"] {
    color-scheme: dark;
  }
  .navigation-menu[data-variant="link"] {
    --navigation-menu--hover--background: transparent;
    --navigation-menu--active--background: transparent;
  }

  /* The lists, with nothing of the browser's own look for a popover. */
  .navigation-menu > [data-slot="list"],
  .navigation-menu [data-slot="links"] {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* In the page. A popover that isn't open is an element like any other once it has a display. */
  .navigation-menu > [data-slot="list"] {
    position: static;
    display: flex;
    flex-wrap: wrap;
    gap: var(--navigation-menu--gap);
    width: auto;
    height: auto;
    border: 0;
    overflow: visible;
    background: none;
    color: inherit;
  }
  .navigation-menu li {
    min-width: 0;
    max-width: 100%;
  }

  /* The buttons, and the links, a router's too. */
  .navigation-menu button,
  .navigation-menu :deep(li a) {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    min-width: var(--navigation-menu--item--height);
    min-height: var(--navigation-menu--item--height);
    max-width: 100%;
    margin: 0;
    padding: 0.25rem var(--navigation-menu--item--padding);
    border: 0;
    border-radius: var(--navigation-menu--item--radius);
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  .navigation-menu > [data-slot="toggle"] {
    display: none;
  }
  .navigation-menu > [data-slot="toggle"] > button {
    justify-content: center;
    padding: 0;
  }
  .navigation-menu button > svg {
    flex: none;
    width: var(--navigation-menu--icon--size);
    height: var(--navigation-menu--icon--size);
  }

  /* A section's panel. */
  .navigation-menu [data-slot="panel"] {
    box-sizing: border-box;
    flex-wrap: wrap;
    gap: var(--navigation-menu--group--gap);
    border: 0;
    color: inherit;
  }
  .navigation-menu [data-slot="group"] {
    box-sizing: border-box;
    width: var(--navigation-menu--group--width);
    max-width: 100%;
  }
  .navigation-menu [data-slot="group-label"],
  .navigation-menu [data-slot="description"] {
    margin: 0;
    padding-inline: var(--navigation-menu--item--padding);
    color: var(--navigation-menu--description--color);
    overflow-wrap: anywhere;
  }
  .navigation-menu [data-slot="group-label"] {
    padding-block: 0.375rem;
    font-weight: 600;
  }
  .navigation-menu [data-slot="description"] {
    padding-block-end: 0.375rem;
  }

  /* What's open floats over the page, under its button: a section, and the folded list. */
  .navigation-menu [data-slot="panel"]:popover-open,
  .navigation-menu > [data-slot="list"]:popover-open {
    position: fixed;
    display: flex;
    box-sizing: border-box;
    width: max-content;
    max-width: calc(100vw - 2rem);
    /* Its own, and not the screen's, or it couldn't be measured before it's placed. */
    height: fit-content;
    max-height: calc(100dvh - 2rem);
    margin-block: var(--navigation-menu--panel--offset);
    padding: var(--navigation-menu--panel--padding);
    border: 1px solid var(--navigation-menu--panel--border-color);
    border-radius: var(--navigation-menu--panel--radius);
    overflow: auto;
    overscroll-behavior: contain;
    background: var(--navigation-menu--panel--background);
    box-shadow: var(--navigation-menu--panel--box-shadow);
  }
  .navigation-menu > [data-slot="list"]:popover-open {
    flex-flow: column;
    width: min(24rem, 100vw - 2rem);
  }
  /* In the folded list, a section opens in place, under its button. */
  .navigation-menu > [data-slot="list"]:popover-open [aria-expanded="true"] + [data-slot="panel"]:not(:popover-open) {
    position: static;
    display: flex;
    flex-flow: column;
    width: auto;
    height: auto;
    margin: 0;
    padding-block: 0.25rem;
    padding-inline: var(--navigation-menu--item--padding) 0;
    overflow: visible;
    background: none;
  }
  .navigation-menu > [data-slot="list"]:popover-open [data-slot="panel"]:not(:popover-open) > [data-slot="group"] {
    width: auto;
  }
  .navigation-menu > [data-slot="list"]:popover-open [data-slot="trigger"] {
    justify-content: space-between;
    width: 100%;
  }

  /* Before the script runs, and without it, CSS hangs them from the button that opened them.
     A browser without `position-area` shows them in the middle of the screen instead. */
  @supports (position-area: bottom) {
    .navigation-menu [popover]:popover-open:not([data-side]) {
      inset: auto;
      margin-inline: 0;
      position-area: self-block-end span-self-inline-end;
      position-try-fallbacks:
        flip-block, flip-inline, flip-block flip-inline, --navigation-menu-fit, flip-inline --navigation-menu-fit;
    }
  }

  /* States. None of them takes any room, so nothing moves. */
  @media (hover: hover) {
    .navigation-menu button:hover,
    .navigation-menu :deep(li a:hover) {
      background: var(--navigation-menu--hover--background);
    }
    .navigation-menu[data-variant="link"] button:hover,
    .navigation-menu[data-variant="link"] :deep(li a:hover) {
      text-decoration: underline;
      text-underline-offset: 0.25em;
    }
  }
  .navigation-menu button:active,
  .navigation-menu :deep(li a:active) {
    background: var(--navigation-menu--active--background);
  }
  .navigation-menu button:focus-visible,
  .navigation-menu :deep(li a:focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  /* They only have focus after a press on their text, which needs no ring. */
  .navigation-menu [popover]:focus-visible {
    outline: none;
  }
  .navigation-menu [data-slot="trigger"][aria-expanded="true"] > svg {
    rotate: 180deg;
  }
  /* Without the script, only the panel says it's open. */
  .navigation-menu [data-slot="trigger"]:has(+ [data-slot="panel"]:popover-open) > svg {
    rotate: 180deg;
  }

  /* The current page and its section: a line under a name in the row, and beside one in a list.
     It's a border, which forced colors mode keeps. */
  .navigation-menu :deep(li [aria-current]:not([aria-current="false"]))::after {
    content: "";
    position: absolute;
    inset-inline: var(--navigation-menu--item--padding);
    bottom: 0;
    border-block-end: var(--navigation-menu--current--thickness) solid var(--navigation-menu--current--color);
  }
  .navigation-menu :deep([data-slot="links"] [aria-current]:not([aria-current="false"]))::after,
  .navigation-menu > [data-slot="list"]:popover-open :deep([aria-current]:not([aria-current="false"]))::after {
    inset-block: 0.375rem;
    inset-inline: 0 auto;
    border-block-end: 0;
    border-inline-start: var(--navigation-menu--current--thickness) solid var(--navigation-menu--current--color);
  }

  /* Where the list folds. For a width of your own, write these two rules with it. */
  @media (width < 640px) {
    .navigation-menu[data-collapse="sm"] > [data-slot="toggle"] {
      display: block;
    }
    .navigation-menu[data-collapse="sm"] > [data-slot="list"]:not(:popover-open) {
      display: none;
    }
  }
  @media (width < 768px) {
    .navigation-menu[data-collapse="md"] > [data-slot="toggle"] {
      display: block;
    }
    .navigation-menu[data-collapse="md"] > [data-slot="list"]:not(:popover-open) {
      display: none;
    }
  }
  @media (width < 1024px) {
    .navigation-menu[data-collapse="lg"] > [data-slot="toggle"] {
      display: block;
    }
    .navigation-menu[data-collapse="lg"] > [data-slot="list"]:not(:popover-open) {
      display: none;
    }
  }

  /* Without the script, nothing closes what focus has left, so it's hidden until focus is back.
     `:focus-within` can't see focus inside an open popover, and `:has(:focus)` can. */
  :root:has(:focus-visible) .navigation-menu [data-slot="item"]:not(:has(:focus)) > [data-slot="panel"]:popover-open:not([data-side]),
  :root:has(:focus-visible) .navigation-menu:not(:has(:focus)) > [data-slot="list"]:popover-open:not([data-side]) {
    display: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    .navigation-menu [data-slot="trigger"] > svg {
      transition: rotate 150ms ease-out;
    }
  }
  @media (prefers-contrast: more) {
    .navigation-menu {
      --navigation-menu--panel--border-color: currentColor;
      --navigation-menu--description--color: currentColor;
    }
  }
  /* Forced colors mode drops the shadow and every background, so the panel's edge is a system
     color, and an underline shows what's under the pointer. */
  @media (forced-colors: active) {
    .navigation-menu [popover]:popover-open {
      border-color: CanvasText;
    }
    .navigation-menu button:hover,
    .navigation-menu :deep(li a:hover) {
      text-decoration: underline;
    }
    .navigation-menu button:focus-visible,
    .navigation-menu :deep(li a:focus-visible) {
      outline-color: Highlight;
    }
  }
}
/* The last resort without the script: as tall as the room under the button, so it scrolls there. */
@position-try --navigation-menu-fit {
  max-height: calc(100% - 1rem);
}
</style>
