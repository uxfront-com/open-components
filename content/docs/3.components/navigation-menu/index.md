---
title: Navigation Menu
description: How to build a site's main navigation from links and sections that open on a press, work with no script and say where people are.
seo:
  title: "Accessible Navigation Menu - Guidelines"
navigation:
  title: Overview
  category: Navigation
---

A navigation menu takes people to the main parts of a site, from its header. It's on every page, and it's often the first thing people press. It looks like a row of words, and a lot of it goes wrong for people who don't use it the way you do.

Think of a panel that opens because the pointer passed over it and closes on the way to its last link, a "Products" button that a screen reader never says is open, or a menu on a phone that does nothing until the page has finished loading.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/navigation-menu/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a navigation menu looks, from its parts, colors, variants and sizes to its panels, how a long row wraps, its states and its tokens.
:::

:::card{to="/docs/components/navigation-menu/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a navigation menu behaves for every person, input and screen, from its name and the current page to its keys and what works with no script.
:::

:::card{to="/docs/components/navigation-menu/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Navigation Menu, with one typed list of links and sections that works with any router and any framework.
:::

:::card{to="/docs/components/navigation-menu/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a navigation menu, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Navigation Menu from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open the sections and tab through the links as you read.

Inkline's Navigation Menu has the standard's names for its props and slots, and the same defaults. Its `toggle` slot is [only on the headless one](/docs/components/navigation-menu/dx#a-menu-button-of-yours). Nobody has tried it with a screen reader yet.

Most of the examples fold under 768px, and it's the width of their frame that counts. On a small screen or in a narrow window, you'll see the Menu button in place of the row.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Navigation Menu with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/navigation-menu/ax#deterministic). In the code, `items` is the list of links and sections.

The pages in the examples don't exist, so their links don't take you anywhere. With Astro picked, the sections open and close [with no script](/docs/components/navigation-menu/ux#on-astro-and-with-no-script), and one stays open when you follow a link inside it. The playground shows React there.

::inkline-example{example="navigation-menu/NavigationMenuPlayground" title="Navigation Menu playground" controls :height="260"}
::

| Aspect   | Navigation Menu                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------- |
| Element  | `<nav>`, around a `<ul>` of links and buttons                                                   |
| Role     | `navigation`. No menu roles                                                                     |
| Name     | "Main", or your own words                                                                       |
| Keyboard | `Tab` reaches each link and button, `Enter` and `Space` open a section, and `Escape` closes it  |
| States   | Hover, pressed, focus, open, the current page and its section                                   |
| Sizes    | `sm`, `md` and `lg`                                                                             |
| Parts    | A list, its links, and a button and a panel for each section. On a small screen, a Menu button  |
| Pattern  | [Disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) in the APG |
| WCAG 2.2 | 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 2.4.11, 2.5.8 and 4.1.2, among others  |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A navigation menu meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Navigation Menu, so they're the ones to check when you build or review one. **Usage** rules are met by the site that uses it, like putting a skip link before it, so they're the ones to check when you review a site. **Both** rules need the two to work together, like the current page: your app passes it, and the Navigation Menu marks it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. Others come from **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like opening one section at a time.

A rule that asks for more than its criterion says **beyond**. There are five:

- `navigation-menu/current-mark` asks for a mark that isn't weight alone.
- `navigation-menu/wraps` never cuts a name off.
- `navigation-menu/skip-link` asks for a skip link even where landmarks would do.
- `navigation-menu/no-hover` opens nothing on hover or focus.
- `navigation-menu/leaving-closes` closes a section before it covers any part of what has focus.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/navigation-menu/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/navigation-menu/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/navigation-menu/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/navigation-menu/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. Copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too, since the colors come from there.

The tests are in `NavigationMenu.test.ts`, and each one is named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. jsdom has no popovers and no layout, so the tests bring small stand-ins for both.

::code-collapse
:::code-group
```vue [NavigationMenu.vue]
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
```

```ts [NavigationMenu.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import NavigationMenu from "./NavigationMenu.vue";
import type { NavigationMenuItem, NavigationMenuLink, NavigationMenuProps } from "./NavigationMenu.vue";

// jsdom has no Popover API, so these stand in for the parts the Navigation Menu relies on:
// showing and hiding with `toggle`, one popover open at a time unless one holds the other,
// giving focus back to whatever had it, a `popovertarget` button toggling its popover, and
// the browser closing one on Escape. The checklist checks the rest in a browser.
const shown = new Map<HTMLElement, Element | null>();
const isShown = (el: Element) => shown.has(el as HTMLElement);

function fire(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}
function show(el: HTMLElement) {
  if (isShown(el)) {
    return;
  }
  for (const other of shown.keys()) {
    if (!other.contains(el)) {
      other.hidePopover();
    }
  }
  shown.set(el, document.activeElement);
  el.toggleAttribute("data-shown", true);
  fire(el, "open");
}
function hide(el: HTMLElement) {
  if (!isShown(el)) {
    return;
  }
  for (const other of shown.keys()) {
    if (other !== el && el.contains(other)) {
      other.hidePopover();
    }
  }
  const before = shown.get(el);
  shown.delete(el);
  if (el.contains(document.activeElement)) {
    (before as HTMLElement | null)?.focus();
  }
  el.toggleAttribute("data-shown", false);
  fire(el, "closed");
}

// The parts of the stylesheet that decide what shows, since jsdom has no layout to fold the
// list by, and doesn't know `:popover-open`.
const layout = document.createElement("style");
const WIDE = `
  [data-slot="toggle"] { display: none; }
  [data-slot="list"] { display: flex; }
`;
const SHARED = `
  [popover][data-shown] { display: flex; }
  [data-slot="list"][data-shown] [aria-expanded="true"] + [data-slot="panel"] { display: flex; }
`;
const wide = () => (layout.textContent = WIDE + SHARED);
const small = () => (layout.textContent = SHARED);

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    show(this);
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    hide(this);
  };
  const matches = Element.prototype.matches;
  Object.defineProperty(Element.prototype, "matches", {
    configurable: true,
    writable: true,
    value(this: Element, selector: string) {
      return selector === ":popover-open" ? isShown(this) : matches.call(this, selector);
    },
  });
  // On the window, after everything else, so it only sees what nobody canceled.
  window.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("[popovertarget]");
    const target = button && document.getElementById(button.getAttribute("popovertarget")!);
    if (target && !event.defaultPrevented) {
      (isShown(target) ? hide : show)(target);
    }
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      [...shown.keys()].at(-1)?.hidePopover();
    }
  });
  document.head.append(layout);
});
beforeEach(wide);
afterEach(() => {
  shown.clear();
  vi.restoreAllMocks();
});

const items: Array<NavigationMenuItem> = [
  {
    label: "Products",
    items: [
      { label: "All products", href: "#products" },
      {
        label: "Sound",
        items: [
          { label: "Headphones", href: "#headphones", description: "Over and in ear" },
          { label: "Speakers", href: "#speakers" },
        ],
      },
    ],
  },
  { label: "Support", items: [{ label: "Help", href: "#help" }] },
  { label: "Pricing", href: "#pricing" },
];
const hrefs = ["#products", "#headphones", "#speakers", "#help", "#pricing"];

// The navigation as the server sends it, in the page before any script runs.
const app = (props = {}) => createSSRApp({ render: () => h(NavigationMenu, { items, ...props }) });
async function served(props = {}) {
  const container = document.createElement("div");
  container.innerHTML = await renderToString(app(props));
  document.body.append(container);
  return container;
}

// A page with the navigation and a button after it.
function page(props: Partial<NavigationMenuProps> & Record<string, unknown> = {}, slots = {}) {
  return render({
    render: () => [h(NavigationMenu, { items, ...props }, slots), h("button", { type: "button" }, "After")],
  });
}
const nav = () => screen.getByRole("navigation");
const section = (name: string) => within(nav()).getByRole("button", { name });
const menu = () => section("Menu");
const link = (name: string) => screen.queryByRole("link", { name });
const panelOf = (name: string) => section(name).nextElementSibling as HTMLElement;
const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

describe("NavigationMenu", () => {
  it("navigation-menu/lists-of-links: is a navigation with lists of links, and no menu roles", () => {
    const { container } = page();

    const lists = [...container.querySelectorAll("ul")];
    expect(lists).toHaveLength(4);
    for (const list of lists) {
      expect(list).toHaveAttribute("role", "list");
      expect([...list.children].every((child) => child.tagName === "LI")).toBe(true);
    }
    expect([...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(hrefs);
    expect(container.querySelector("[role^='menu'], [aria-haspopup]")).toBeNull();
  });

  it("navigation-menu/section-button: opens a section from a button that says whether it's open, with its panel right after it", async () => {
    page();

    const products = section("Products");
    expect(products).toHaveAttribute("aria-expanded", "false");
    expect(products.nextElementSibling).toHaveAttribute("id", products.getAttribute("popovertarget"));

    await userEvent.click(products);
    expect(products).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "Sound" })).toBeVisible();
    expect(link("Headphones")).toHaveAccessibleName("Headphones");
  });

  it("navigation-menu/unique-name: is named Main, or in your own words", () => {
    render({
      render: () => [
        h(NavigationMenu, { items }),
        h(NavigationMenu, { items, label: "Hilfe" }),
        h("h2", { id: "shop" }, "Shop"),
        h(NavigationMenu, { items, "aria-labelledby": "shop" }),
      ],
    });

    const names = ["Main", "Hilfe", "Shop"];
    for (const [index, el] of screen.getAllByRole("navigation").entries()) {
      expect(el).toHaveAccessibleName(names[index]);
    }
  });

  describe.each(["wide", "small"])("on a %s screen", (screenSize) => {
    beforeEach(() => {
      if (screenSize === "small") {
        small();
      }
    });
    const start = async () => {
      page();
      if (screenSize === "small") {
        await userEvent.click(menu());
      }
    };

    it.each(["click", "tap", "{Enter}", " "])("navigation-menu/press-opens: opens a section on one press, by %s, and it stays open", async (press) => {
      await start();
      const support = section("Support");

      if (press === "click") {
        await userEvent.hover(support);
        await userEvent.click(support);
      } else if (press === "tap") {
        await userEvent.pointer({ keys: "[TouchA]", target: support });
      } else {
        support.focus();
        await userEvent.keyboard(press);
      }

      expect(support).toHaveAttribute("aria-expanded", "true");
      expect(link("Help")).toBeVisible();
      expect(support).toHaveFocus();

      await userEvent.click(support);
      expect(support).toHaveAttribute("aria-expanded", "false");
      expect(link("Help")).toBeNull();
    });

    it("navigation-menu/no-hover: opens nothing on hover or focus", async () => {
      await start();

      await userEvent.hover(section("Products"));
      section("Support").focus();

      expect(section("Products")).toHaveAttribute("aria-expanded", "false");
      expect(section("Support")).toHaveAttribute("aria-expanded", "false");
    });

    it("navigation-menu/closed-is-hidden: skips a closed section's links, and goes through an open one's", async () => {
      await start();
      expect(link("Help")).toBeNull();

      section("Products").focus();
      await userEvent.tab();
      expect(section("Support")).toHaveFocus();

      await userEvent.keyboard("{Enter}");
      await userEvent.tab();
      expect(link("Help")).toHaveFocus();
    });

    it("navigation-menu/no-arrow-keys: leaves the arrow keys, Home and End to the page", async () => {
      await start();
      const onKeydown = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
      window.addEventListener("keydown", onKeydown);
      section("Products").focus();

      await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowLeft}{ArrowRight}{Home}{End}");

      window.removeEventListener("keydown", onKeydown);
      expect(onKeydown.mock.results.map((result) => result.value)).toEqual(Array(6).fill(false));
      expect(section("Products")).toHaveFocus();
      expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    });

    it("navigation-menu/router-links: closes what's open and moves the marks when a router follows a link", async () => {
      const current = ref("#headphones");
      const follow = (event: MouseEvent, href: string) => {
        event.preventDefault();
        current.value = href;
      };
      render({
        render: () =>
          h(
            NavigationMenu,
            { items, current: current.value },
            {
              item: ({ item, current: here }: { item: NavigationMenuLink; current: boolean }) =>
                h(
                  "a",
                  { href: item.href, "aria-current": here ? "page" : undefined, onClick: (event: MouseEvent) => follow(event, item.href) },
                  item.label,
                ),
            },
          ),
      });
      if (screenSize === "small") {
        await userEvent.click(menu());
      }
      await userEvent.click(section("Support"));
      await userEvent.click(link("Help")!);

      expect(shown.size).toBe(0);
      const opener = screenSize === "small" ? menu() : section("Support");
      expect(opener).toHaveAttribute("aria-expanded", "false");
      expect(opener).toHaveFocus();
      const marked = [...nav().querySelectorAll("[aria-current]")];
      expect(marked.map((el) => [el.textContent!.trim(), el.getAttribute("aria-current")])).toEqual([
        ["Support", "true"],
        ["Help", "page"],
      ]);
    });
  });

  it("navigation-menu/router-links: stays open when a link opens in a new tab", async () => {
    page();
    await userEvent.click(section("Support"));

    const user = userEvent.setup();
    await user.keyboard("{Control>}");
    await user.click(link("Help")!);

    expect(link("Help")).toBeVisible();
  });

  it("navigation-menu/one-open: keeps one section open at a time on a wide screen", async () => {
    page();

    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Support")).toHaveAttribute("aria-expanded", "true");
  });

  it("navigation-menu/escape: closes the open section, and focus goes to its button", async () => {
    page();
    await userEvent.click(section("Products"));
    link("Speakers")!.focus();

    await userEvent.keyboard("{Escape}");

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: works in a browser that doesn't focus a button on a click, like Safari", async () => {
    page();
    await fireEvent.click(section("Products"));
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: closes the section focus is in, then the folded list, and then leaves the key alone", async () => {
    small();
    const onKeydown = vi.fn();
    render({ render: () => h("div", { onKeydown }, h(NavigationMenu, { items })) });
    await userEvent.click(menu());
    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));
    link("Help")!.focus();

    await userEvent.keyboard("{Escape}");
    expect(section("Support")).toHaveFocus();
    expect(section("Support")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    expect(menu()).toHaveFocus();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
    expect(onKeydown).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    expect(onKeydown).toHaveBeenCalledOnce();
  });

  it("navigation-menu/escape: still knows the section after a press on its text", async () => {
    page();
    await userEvent.click(section("Products"));
    await userEvent.click(screen.getByText("Over and in ear"));
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: closes one level at a time after a press on text in the folded list", async () => {
    small();
    page();
    await userEvent.click(menu());
    await userEvent.click(section("Products"));
    await userEvent.click(screen.getByText("Over and in ear"));

    await userEvent.keyboard("{Escape}");
    expect(section("Products")).toHaveFocus();
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(menu()).toHaveAttribute("aria-expanded", "true");

    // The list's own edge, beside its links.
    await userEvent.click(screen.getAllByRole("list")[0]!);
    await userEvent.keyboard("{Escape}");
    expect(menu()).toHaveFocus();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: stays open on a press on its text, inside something that takes focus", async () => {
    render({ render: () => h("div", { tabindex: -1 }, h(NavigationMenu, { items })) });
    await userEvent.click(section("Products"));

    await userEvent.click(screen.getByText("Over and in ear"));

    expect(section("Products")).toHaveAttribute("aria-expanded", "true");
  });

  it("navigation-menu/leaving-closes: stops listening to the page once it's gone", () => {
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    const { unmount } = page();
    const listeners = added.mock.calls.filter(([type]) => type === "focusin");
    expect(listeners).toHaveLength(1);

    unmount();

    expect(removed.mock.calls.filter(([type]) => type === "focusin").map(([, listener]) => listener)).toEqual([
      listeners[0]![1],
    ]);
  });

  it("navigation-menu/small-screen: closes what's open when collapse changes where the list folds", async () => {
    const { rerender } = render(NavigationMenu, { props: { items } });
    const products = section("Products");
    await userEvent.click(products);

    small();
    await rerender({ collapse: "lg" });

    expect(products).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/section-button: starts closed when a section that was open comes back", async () => {
    const { rerender } = render(NavigationMenu, { props: { items } });
    await userEvent.click(section("Support"));

    await rerender({ items: items.slice(0, 1) });
    // The browser hides a popover that leaves the page, and tells nobody.
    shown.clear();
    await rerender({ items });

    expect(section("Support")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: closes a section when focus goes to the next section's button", async () => {
    page();
    section("Products").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    section("Support").focus();
    await nextTick();

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(link("Headphones")).toBeNull();
    expect(section("Support")).toHaveFocus();
  });

  it("navigation-menu/leaving-closes: closes a section when focus was nowhere, like when the link that had it is gone", async () => {
    page();
    await userEvent.click(section("Products"));
    (document.activeElement as HTMLElement).blur();

    screen.getByRole("button", { name: "After" }).focus();
    await nextTick();

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: closes the folded list, and its sections, only when focus leaves the navigation", async () => {
    small();
    page();
    await userEvent.click(menu());
    await userEvent.click(section("Products"));

    section("Support").focus();
    await nextTick();
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    screen.getByRole("button", { name: "After" }).focus();
    await nextTick();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();

    await userEvent.click(menu());
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/current-page: marks one link in the navigation, which keeps its href", () => {
    const { container } = page({
      current: "#headphones",
      items: [...items, { label: "Headphones again", href: "#headphones" }],
    });

    const current = [...container.querySelectorAll("[aria-current='page']")];
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Headphones");
    expect(current[0]).toHaveAttribute("href", "#headphones");
  });

  it("navigation-menu/current-section: marks the button of the section the page is in, open or closed", async () => {
    page({ current: "#headphones" });

    expect(section("Products")).toHaveAttribute("aria-current", "true");
    expect(section("Support")).not.toHaveAttribute("aria-current");

    await userEvent.click(section("Products"));
    expect(section("Products")).toHaveAttribute("aria-current", "true");
  });

  it("navigation-menu/app-says-where: marks nothing on its own, whatever the page's address is", async () => {
    window.history.replaceState(null, "", "#pricing");
    const { container, rerender } = render(NavigationMenu, { props: { items } });
    expect(container.querySelector("[aria-current]")).toBeNull();

    await rerender({ current: "#pricing" });
    expect(link("Pricing")).toHaveAttribute("aria-current", "page");

    await rerender({ current: "#nowhere" });
    expect(container.querySelector("[aria-current]")).toBeNull();
    window.history.replaceState(null, "", " ");
  });

  it("navigation-menu/small-screen: reaches every link from the Menu button, with several sections open in place", async () => {
    small();
    page();
    expect(link("Pricing")).toBeNull();

    await userEvent.click(menu());
    expect(menu()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));

    expect(screen.getAllByRole("link").map((el) => el.getAttribute("href"))).toEqual(hrefs);
    // In place, so neither is a popover over the other.
    expect([...shown.keys()]).toEqual([screen.getAllByRole("list")[0]]);
  });

  it("navigation-menu/small-screen: opens and closes the folded list with the open model", async () => {
    small();
    const open = ref(false);
    render({
      render: () => h(NavigationMenu, { items, open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) }),
    });

    open.value = true;
    await nextTick();
    expect(link("Pricing")).toBeVisible();
    await userEvent.click(section("Products"));

    await userEvent.click(menu());
    expect(open.value).toBe(false);
    expect(link("Pricing")).toBeNull();

    // A press opens it too, places it, and finds its sections closed.
    await userEvent.click(menu());
    expect(open.value).toBe(true);
    expect(screen.getAllByRole("list")[0]).toHaveAttribute("data-side", "bottom");
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");

    // On a wide screen there's no folded list to open.
    await userEvent.click(menu());
    wide();
    open.value = true;
    await nextTick();
    expect(open.value).toBe(false);
  });

  it("navigation-menu/small-screen: closes what's open when the screen crosses the width where it folds", async () => {
    page();
    await userEvent.click(section("Products"));
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    small();
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(shown.size).toBe(0);
  });

  it("navigation-menu/before-script: gives every link a way in that needs no script", async () => {
    const body = await served();

    const list = body.querySelector("[data-slot='list']")!;
    expect(list).toHaveAttribute("popover", "auto");
    expect(within(body).getByRole("button", { name: "Menu", hidden: true })).toHaveAttribute("popovertarget", list.id);

    const panels = [...body.querySelectorAll("[data-slot='panel']")];
    expect(panels).toHaveLength(2);
    for (const panel of panels) {
      expect(panel).toHaveAttribute("popover", "auto");
      expect(panel.previousElementSibling).toHaveAttribute("popovertarget", panel.id);
    }
    expect([...body.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(hrefs);
    body.remove();
  });

  it.each([wide, small])("navigation-menu/before-script: keeps what people opened before the script ran", async (screenSize) => {
    screenSize();
    const container = await served();
    const list = container.querySelector<HTMLElement>("[data-slot='list']")!;
    const panel = container.querySelector<HTMLElement>("[data-slot='panel']")!;
    if (screenSize === small) {
      show(list);
    }
    show(panel);

    const hydrated = app();
    hydrated.mount(container);
    await nextTick();
    expect(isShown(panel)).toBe(true);
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");
    if (screenSize === small) {
      expect(menu()).toHaveAttribute("aria-expanded", "true");
    }

    await userEvent.click(section("Products"));
    expect(isShown(panel)).toBe(false);
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    hydrated.unmount();
    container.remove();
  });

  describe("on a screen of 400 by 300", () => {
    // A panel of 200 by `height`, opened from a button at `trigger`.
    async function open(trigger: DOMRect, height: number) {
      vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(400);
      vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(300);
      page();
      const panel = panelOf("Products");
      vi.spyOn(section("Products"), "getBoundingClientRect").mockReturnValue(trigger);
      vi.spyOn(panel, "offsetWidth", "get").mockReturnValue(200);
      vi.spyOn(panel, "scrollHeight", "get").mockReturnValue(height);
      await userEvent.click(section("Products"));
      return { side: panel.dataset.side, inset: panel.style.inset, maxHeight: panel.style.maxHeight };
    }

    it.each([
      ["under its button", box(20, 10, 80, 40), 100, { side: "bottom", inset: "50px auto auto 20px", maxHeight: "234px" }],
      ["away from the edge", box(300, 10, 80, 40), 100, { side: "bottom", inset: "50px auto auto 184px", maxHeight: "234px" }],
      ["above, with more room there", box(20, 250, 80, 40), 100, { side: "top", inset: "150px auto auto 20px", maxHeight: "234px" }],
      ["as tall as the room it has", box(20, 10, 80, 40), 900, { side: "bottom", inset: "50px auto auto 20px", maxHeight: "234px" }],
    ])("navigation-menu/panel-fits: keeps a panel on the screen: %s", async (_, trigger, height, expected) => {
      expect(await open(trigger, height)).toEqual(expected);
    });

    it("navigation-menu/mirrors-in-rtl: lines a panel up with its button's right edge in right-to-left", async () => {
      layout.textContent += "button { direction: rtl; }";
      expect(await open(box(280, 10, 80, 40), 100)).toMatchObject({ inset: "50px auto auto 160px" });
    });

    it("navigation-menu/panel-fits: follows its button as the page scrolls, and forgets its place once it closes", async () => {
      await open(box(20, 100, 80, 40), 100);
      const panel = panelOf("Products");
      vi.spyOn(section("Products"), "getBoundingClientRect").mockReturnValue(box(20, 60, 80, 40));
      window.dispatchEvent(new Event("scroll"));
      expect(panel.style.inset).toBe("100px auto auto 20px");

      await userEvent.keyboard("{Escape}");
      expect(panel).not.toHaveAttribute("data-side");
      expect(panel.style).toHaveLength(0);
    });
  });

  it("navigation-menu/dev-warnings: warns when it has no name, or a section has no links", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    page();
    page({ label: "", "aria-labelledby": "shop" });
    expect(warn).not.toHaveBeenCalled();

    page({ label: " " });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.any(HTMLElement));

    page({ items: [{ label: "Shop", items: [{ label: "Sound", items: [] }] }] });
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('"Shop" has no links'), expect.any(HTMLElement));
  });

  it("navigation-menu/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { current: "#headphones" };
    expect(await renderToString(app(props))).toBe(await renderToString(app(props)));
    const container = await served(props);

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const hydrated = app(props);
    hydrated.mount(container);
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    hydrated.unmount();
    container.remove();
  });

  it("navigation-menu/data-attributes: marks every part with data-slot, in order, and mirrors its look", () => {
    const { container } = page({ size: "lg", color: "dark", variant: "link", collapse: "never" });

    const slots = [...container.querySelectorAll("[data-slot]")].map((el) => (el as HTMLElement).dataset.slot);
    expect(slots).toEqual([
      "toggle",
      "list",
      // Products: links alone, then a group with a heading.
      "item",
      "trigger",
      "panel",
      "group",
      "links",
      "group",
      "group-label",
      "links",
      "description",
      // Support.
      "item",
      "trigger",
      "panel",
      "group",
      "links",
      // Pricing.
      "item",
    ]);
    expect({ ...nav().dataset }).toMatchObject({ size: "lg", color: "dark", variant: "link", collapse: "never" });
  });

  it("navigation-menu/shared-vocabulary: lets a button of yours open the folded list, from the toggle slot", async () => {
    small();
    page({}, { toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls }, "Browse") });

    await userEvent.click(section("Browse"));
    expect(link("Pricing")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    expect(section("Browse")).toHaveFocus();
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Disclosure Navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/), for lists of links with a button for each section, its keys, and why it has no menu roles. We leave out its optional arrow keys, and close a section sooner
- [WAI-ARIA Authoring Practices: Disclosure Navigation with Top-Level Links](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/), for a link with a button beside it, which we didn't follow
- [WAI-ARIA Authoring Practices: Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), for the keys that a menubar promises
- [WAI-ARIA Authoring Practices: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for a name of its own for each navigation, without the word "navigation"
- [WAI-ARIA 1.2: aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current), for marking one element in a set
- [HTML Standard: the popover attribute](https://html.spec.whatwg.org/multipage/popover.html) and [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/), for panels that open with no script, and the state that browsers expose for them
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the lists
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the current mark, the text and the arrow
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for the folded list and a row that wraps
- [Understanding SC 1.4.13: Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) and [SC 3.2.1: On Focus](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html), for what opening on hover would take
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the keys
- [Understanding SC 2.4.1: Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html), for the skip link
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for closing a section when focus leaves it
- [Understanding SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for the Menu button's name and 24 × 24px targets
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for a real button with a state
- [WebKit bug 170179](https://bugs.webkit.org/show_bug.cgi?id=170179), for `role="list"` on a list without markers
- [MDN: browser compatibility data](https://github.com/mdn/browser-compat-data), for `popover`, `position-area` and `:has()`
- [Adrian Roselli: Don't use ARIA menu roles for site nav](https://adrianroselli.com/2017/10/dont-use-aria-menu-roles-for-site-nav.html), [Link + disclosure widget navigation](https://adrianroselli.com/2019/06/link-disclosure-widget-navigation.html) and [Details / summary are not insert control here](https://adrianroselli.com/2019/04/details-summary-are-not-insert-control-here.html), for what goes wrong with menu roles, two controls and `<details>`
- [Heydon Pickering: Menus and menu buttons](https://inclusive-components.design/menus-menu-buttons/), for keeping menus away from navigation, and one control for each job
- [Scott O'Hara: The details and summary elements, again](https://www.scottohara.me/blog/2022/09/12/details-summary.html), for what screen readers say for a `<summary>`
- [GOV.UK Design System: Service navigation](https://design-system.service.gov.uk/components/service-navigation/), for `aria-current="true"`
- [U.S. Web Design System: Header](https://designsystem.digital.gov/components/header/), for opening on a press and not on hover, and for when to use a side navigation
- [NN/g: Mega menus work well](https://www.nngroup.com/articles/mega-menus-work-well/), [Timing guidelines for exposing hidden content](https://www.nngroup.com/articles/timing-exposing-content/) and [Hamburger menus](https://www.nngroup.com/articles/hamburger-menus/), for groups, delays on hover and what hiding navigation costs
- [Baymard: Dropdown menu flickering](https://baymard.com/blog/dropdown-menu-flickering-issue), for hover menus that help people explore, which we left out
- [WebAIM: Screen Reader User Survey #10](https://webaim.org/projects/screenreadersurvey10/), for how few people use landmarks
