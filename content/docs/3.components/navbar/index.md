---
title: Navbar
description: How to build a navbar that keeps its links, its search and its actions in reach on every screen, and never covers what has focus.
seo:
  title: "Accessible Navbar - Guidelines"
navigation:
  title: Overview
  category: Layout
---

A navbar is the bar at the top of a site. It takes people home, to the main pages, to what they're searching for and to their account, from the same place on every page.

Think of a bar that stays at the top and covers the link you just tabbed to, a dark logo that's gone in dark mode, or a phone where `Tab` reaches Menu long after everything beside it. Some people lose their place, some can't tell whose site they're on, and some go through the whole bar twice.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/navbar/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a navbar looks, from its parts and how they wrap to its colors, its logo, its states and its tokens.
:::

:::card{to="/docs/components/navbar/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a navbar behaves for every person, input and screen, from its order and its search on a phone to a bar that stays.
:::

:::card{to="/docs/components/navbar/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Navbar, with two typed props, and five slots that take your components as they are.
:::

:::card{to="/docs/components/navbar/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a navbar, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Navbar from [Inkline](https://inkline.io), in the framework you pick, with Inkline's Navigation Menu, Input, Button, Link and Dropdown Menu inside. Inkline is a UI library built to follow this standard. You can open the menus, scroll the page under a bar that stays and tab through it all as you read.

Inkline's Navbar has the standard's names for its props and slots, and the same defaults. Nobody has tried it with a screen reader yet.

The links and the search fold under 640px, and it's the width of their frame that counts. On a small screen or in a narrow window, you'll see their two buttons in place of the links and the field.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Navbar with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/navbar/ax#deterministic). Its examples show React, since Inkline doesn't have Vanilla.

The pages in the examples don't exist, so their links don't take you anywhere. If you send a search, the frame shows an error, and reloading this page brings the example back. With Astro picked, the bar works [with no script](/docs/components/navbar/ux#before-the-script-runs), so the items of the account menu do nothing. The playground shows React there.

In the playground, set `position` to `sticky` and scroll the page under the bar. The links follow the bar's `color`. The search field doesn't, so give it the same one in its own controls.

::inkline-example{example="navbar/NavbarPlayground" title="Navbar playground" controls :height="544"}
::

| Aspect | Navbar |
| --- | --- |
| Element | A `<header>`, straight in the page |
| Role | `banner`, with the Navigation Menu's `navigation` and a `search` inside |
| Name | None. A page has one banner. The navigation and the search button have names |
| Order | The brand, the links, the search and the actions, on the screen and for `Tab` |
| Keyboard | `Tab` through the parts. `Escape` closes the open search |
| Small screens | The links fold behind Menu, and the search behind an icon |
| Staying | `position="sticky"`, on a screen at least 480px tall |
| Not in it | Links outside a navigation, a second menu button and a long list of actions |
| Pattern | The APG's [landmark regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) |
| WCAG 2.2 | 1.4.3, 1.4.10, 1.4.11, 2.4.3, 2.4.4, 2.4.7, 2.4.11, 2.5.8, 3.2.3 and 4.1.2, among others |

The bar holds a site's links and doesn't draw them. That's the [Navigation Menu](/docs/components/navigation-menu)'s job. [Navbar or something else?](/docs/components/navbar/ux#navbar-or-something-else) says which component does what.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A navbar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Navbar, so they're the ones to check when you build or review one. **Usage** rules are met by the site that uses it, like where the brand goes, so they're the ones to check when you review a page. **Both** rules need the two to work together, like contrast: the Navbar brings the background, and your links and buttons go on it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and name the success criteria behind each rule that rests on it. The landmarks come from the **APG**. The rest are our own **Open Components** rules, like keeping the page still when focus moves into the bar.

A rule that asks for more than its criterion says **beyond**, like a logo people can see. WCAG leaves logos out of its contrast criteria, so one that nobody can see on a dark bar passes.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/navbar/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/navbar/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/navbar/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/navbar/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one file. The template has the parts in their order, and the browser opens the search from there. The script moves focus and measures the bar. The two rules that keep the page still are in the styles, so copy those too.

It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Navbar.test.ts`. They put our Navigation Menu in the bar, so copy that too. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Navbar.vue]
<script lang="ts">
export interface NavbarProps {
  /** `sticky` keeps it at the top as the page scrolls, on a screen that's tall enough for both. */
  position?: "static" | "sticky";
  /** `neutral` follows the theme. `light` and `dark` stay so in every theme. Give what's inside the same one. */
  color?: "neutral" | "light" | "dark";
}
</script>

<script setup lang="ts">
import { Comment, Fragment, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from "vue";
import type { Slot, VNode } from "vue";

const { position = "static", color = "neutral" } = defineProps<NavbarProps>();

defineSlots<{
  /** A link home, with your logo or your name in it. */
  brand?: () => Array<VNode>;
  /** The Navigation Menu. */
  default?: () => Array<VNode>;
  /** A search form with an `action`, so it works before the script runs. */
  search?: () => Array<VNode>;
  /** Takes the place of the button that opens the search on a small screen. Set its `popovertarget` and `aria-controls` to `controls`. Menu's button is the Navigation Menu's own `toggle`. */
  toggle?: (props: { controls: string }) => Array<VNode>;
  /** A few buttons and links, and an account menu. */
  actions?: () => Array<VNode>;
}>();

const searchId = `${useId()}-search`;
const root = useTemplateRef<HTMLElement>("root");
const toggle = useTemplateRef<HTMLElement>("toggle");
const search = useTemplateRef<HTMLElement>("search");

// A slot can be there with nothing in it, like one whose only button waits for a `v-if`. Its part
// would leave a gap in the bar, or a button that opens an empty search.
const isFilled = (nodes: Array<VNode>): boolean =>
  nodes.some((node) => node.type !== Comment && (node.type !== Fragment || isFilled(node.children as Array<VNode>)));
const has = (slot?: Slot) => !!slot && isFilled(slot());

function closeSearch() {
  if (search.value?.matches(":popover-open")) {
    search.value.hidePopover();
  }
}

// `autofocus` on the field would do this with no script. On a wide screen, it would also take
// focus as the page loads.
function onSearchToggle(event: Event) {
  if ((event as ToggleEvent).newState === "open") {
    search.value?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  }
}

// Safari doesn't focus a button on a click, and then Escape has nothing to give focus back to.
function onTogglePress(event: MouseEvent) {
  (event.target as Element).closest<HTMLElement>("button")?.focus({ preventScroll: true });
}

// In Chrome and Firefox, Escape in a search field with text in it clears the text, and the search
// stays open. One press closes it here, and the text is still there when people come back.
function onSearchKeydown(event: KeyboardEvent) {
  // This Escape cancels what people are composing, like a word in Japanese.
  if (event.isComposing || event.keyCode === 229) {
    return;
  }
  if (event.key === "Escape" && !event.defaultPrevented && search.value?.matches(":popover-open")) {
    event.preventDefault();
    closeSearch();
  }
}

// The open search covers the top of the page, so it goes once focus is anywhere else.
function onFocusin({ target }: FocusEvent) {
  if (!search.value?.contains(target as Node) && !toggle.value?.contains(target as Node)) {
    closeSearch();
  }
}

// The stylesheet decides where the search folds. Once its button is gone, it's back in the bar.
function onResize() {
  if (toggle.value && getComputedStyle(toggle.value).display === "none") {
    closeSearch();
  }
}

// CSS needs the height of a bar that stays, to keep focus and headings clear of it. A second row
// or larger text makes the bar taller, so no fixed number is right.
let observer: ResizeObserver | undefined;
function forgetHeight() {
  observer?.disconnect();
  observer = undefined;
  document.documentElement.style.removeProperty("--navbar--height");
}
function followHeight() {
  const bar = root.value;
  if (!bar || position !== "sticky") {
    return;
  }
  observer = new ResizeObserver(() => {
    document.documentElement.style.setProperty("--navbar--height", `${bar.getBoundingClientRect().height}px`);
  });
  observer.observe(bar);
}
watch(
  () => position,
  () => {
    if (observer) {
      forgetHeight();
    }
    followHeight();
  },
  { flush: "post" },
);

function checkToggle() {
  const button = toggle.value?.querySelector("button, [popovertarget]");
  if (!button) {
    return;
  }
  if (button.getAttribute("popovertarget") !== searchId) {
    console.warn("[Navbar] The button in the toggle slot doesn't open the search: set its popovertarget to controls.", button);
  }
  const isNamed =
    button.textContent.trim() ||
    button.getAttribute("aria-label")?.trim() ||
    button.hasAttribute("aria-labelledby") ||
    button.querySelector('img[alt]:not([alt=""]), [aria-label]:not([aria-label=""])');
  if (!isNamed) {
    console.warn('[Navbar] The button in the toggle slot has no name: give it text or an aria-label, like "Search".', button);
  }
}

onMounted(() => {
  followHeight();
  document.addEventListener("focusin", onFocusin);
  window.addEventListener("resize", onResize);
  if (import.meta.env.DEV) {
    checkToggle();
  }
});

onBeforeUnmount(() => {
  if (observer) {
    forgetHeight();
  }
  document.removeEventListener("focusin", onFocusin);
  window.removeEventListener("resize", onResize);
});
</script>

<template>
  <!-- Straight in the page, a <header> is its banner, which needs no name. -->
  <header ref="root" class="navbar" :data-position="position" :data-color="color">
    <div v-if="has($slots.brand)" data-slot="brand"><slot name="brand" /></div>
    <div v-if="has($slots.default)" data-slot="navigation"><slot /></div>
    <template v-if="has($slots.search)">
      <!-- The browser opens the search from `popovertarget`, and says whether it's open, so the
           button works before the script runs. -->
      <div ref="toggle" data-slot="search-toggle" @click="onTogglePress">
        <slot name="toggle" :controls="searchId">
          <button type="button" aria-label="Search" :aria-controls="searchId" :popovertarget="searchId">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
              <path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14" />
            </svg>
          </button>
        </slot>
      </div>
      <!-- One search for every screen, so what people typed is still there when the bar gets wider.
           On a wide one, nobody opens this popover, and CSS shows it in the bar. -->
      <div
        :id="searchId"
        ref="search"
        data-slot="search"
        role="search"
        popover="auto"
        @toggle="onSearchToggle"
        @keydown="onSearchKeydown"
        @submit="closeSearch"
      >
        <slot name="search" />
      </div>
    </template>
    <div v-if="has($slots.actions)" data-slot="actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The bar's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .navbar {
    --navbar--background: Canvas;
    --navbar--color: var(--color--neutral-text);
    --navbar--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --navbar--min-height: 3.5rem;
    --navbar--padding-block: 0.5rem;
    --navbar--padding-inline: 1rem;
    --navbar--gap: 0.5rem 1rem;
    /* How wide its content gets. The background goes on to the edges of the screen. */
    --navbar--max-width: 80rem;
    --navbar--z-index: 100;
    --navbar--search--min-width: 10rem;
    --navbar--search--max-width: 24rem;
    --navbar--search-toggle--size: 2.25rem;
    --navbar--search-toggle--radius: 0.375rem;
    --navbar--search-toggle--icon--size: 1rem;
    --navbar--search-toggle--hover--background: color-mix(in srgb, currentColor 8%, transparent);

    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--navbar--gap);
    min-height: var(--navbar--min-height);
    padding-block: var(--navbar--padding-block);
    padding-inline: max(var(--navbar--padding-inline), (100% - var(--navbar--max-width)) / 2);
    /* A border, since forced colors mode keeps borders and drops shadows. */
    border-block-end: 1px solid var(--navbar--border-color);
    background: var(--navbar--background);
    color: var(--navbar--color);
    /* The open search hangs from the bar. With the scope, two bars on a page each get their own. */
    anchor-name: --navbar;
    anchor-scope: --navbar;
  }
  /* The tokens and the system colors follow `color-scheme`, so this fixes them all. */
  .navbar[data-color="light"] {
    color-scheme: light;
  }
  .navbar[data-color="dark"] {
    color-scheme: dark;
  }
  /* No `overflow` anywhere, which would cut off a focus ring. */
  .navbar > * {
    min-width: 0;
    max-width: 100%;
  }

  .navbar > [data-slot="brand"] :deep(a) {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 1.5rem;
    min-height: 1.5rem;
    border-radius: 0.125rem;
    color: inherit;
    font-weight: 600;
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  .navbar > [data-slot="brand"] :deep(a:focus-visible),
  .navbar > [data-slot="search-toggle"] > button:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* In the bar, with nothing of the browser's own look for a popover. One that isn't open is an
     element like any other once it has a display. */
  .navbar > [data-slot="search"] {
    position: static;
    flex: 1 1 var(--navbar--search--min-width);
    display: block;
    box-sizing: border-box;
    width: auto;
    height: auto;
    max-width: var(--navbar--search--max-width);
    margin: 0;
    margin-inline-start: auto;
    padding: 0;
    border: 0;
    overflow: visible;
    background: none;
    color: inherit;
  }
  .navbar > [data-slot="search-toggle"] {
    display: none;
    margin-inline-start: auto;
  }
  .navbar > [data-slot="search-toggle"] > button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--navbar--search-toggle--size);
    height: var(--navbar--search-toggle--size);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--navbar--search-toggle--radius);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .navbar > [data-slot="search-toggle"] > button > svg {
    width: var(--navbar--search-toggle--icon--size);
    height: var(--navbar--search-toggle--icon--size);
  }
  @media (hover: hover) {
    .navbar > [data-slot="search-toggle"] > button:hover {
      background: var(--navbar--search-toggle--hover--background);
    }
  }
  .navbar > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-inline-start: auto;
  }
  /* The search has already taken the room before them. */
  .navbar > [data-slot="search"] ~ [data-slot="actions"] {
    margin-inline-start: 0;
  }

  /* Where the search folds behind its button. For a width of your own, write these rules with it. */
  @media (width < 640px) {
    .navbar {
      --navbar--gap: 0.5rem;
    }
    .navbar > [data-slot="search-toggle"] {
      display: block;
    }
    .navbar > [data-slot="search"]:not(:popover-open) {
      display: none;
    }
  }
  /* Open, it's a row under the bar, as wide as the bar and under all of its rows. A browser
     without `position-area` shows it at the top of the screen. */
  .navbar > [data-slot="search"]:popover-open {
    position: fixed;
    inset: 0 0 auto;
    max-width: none;
    padding: var(--navbar--padding-block) var(--navbar--padding-inline);
    border-block-end: 1px solid var(--navbar--border-color);
    background: var(--navbar--background);
    color: var(--navbar--color);
  }
  @supports (position-area: bottom) {
    .navbar > [data-slot="search"]:popover-open {
      inset: auto;
      width: 100%;
      position-anchor: --navbar;
      position-area: block-end center;
    }
  }
  /* Without the script, nothing closes the search as focus moves on, so it's hidden until focus is
     back in the bar. `:focus-within` can't see focus inside an open popover, and `:has(:focus)` can. */
  :root:has(:focus-visible) .navbar:not(:has(:focus)) > [data-slot="search"]:popover-open {
    display: none;
  }

  /* A bar that stays. On a short screen, like a phone on its side or a laptop at 200% zoom, it
     would take the room people read in, so it scrolls away there. Before the script measures the
     bar, 7rem stands in, which covers two rows. */
  @media (height >= 30rem) {
    .navbar[data-position="sticky"] {
      position: sticky;
      inset-block-start: 0;
      z-index: var(--navbar--z-index);
    }
    /* The browser scrolls whatever takes focus, and the heading of a link, clear of the bar. */
    :global(:root:has(.navbar[data-position="sticky"])) {
      scroll-padding-top: calc(var(--navbar--height, 7rem) + 0.5rem);
    }
    /* The padding covers the bar too, so focus in it would scroll the page, in Chrome and Safari.
       What can take focus in the bar takes the padding back, all but the fields below. An open list
       or menu in one of the parts scrolls on its own, so it keeps its place, and so does what's in it. */
    .navbar[data-position="sticky"]
      :deep(
        :is(a, button, select, summary, [tabindex]):not(
            input,
            textarea,
            [contenteditable],
            .navbar > * :popover-open,
            .navbar > * :popover-open *
          )
      ) {
      scroll-margin-top: calc(-1 * var(--navbar--height, 7rem) - 0.5rem);
    }
    /* Those browsers ignore that margin on a text field, for focus and for typing, so the padding
       goes while a field has focus. Safari scrolls for a checkbox or a date that has both rules, so
       no field has the margin. On a date's own calendar button, only `:focus-within` matches. */
    :global(:root:has(.navbar[data-position="sticky"] :is(input, textarea, [contenteditable]):focus-within)) {
      scroll-padding-top: 0;
    }
  }

  @media (prefers-contrast: more) {
    .navbar {
      --navbar--border-color: currentColor;
    }
  }
  /* Forced colors mode drops the hover background, so a line shows what's under the pointer. */
  @media (forced-colors: active) {
    .navbar > [data-slot="search-toggle"] > button:hover {
      outline: 1px solid CanvasText;
    }
    .navbar > [data-slot="brand"] :deep(a:focus-visible),
    .navbar > [data-slot="search-toggle"] > button:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
</style>
```

```ts [Navbar.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import NavigationMenu from "../navigation-menu/NavigationMenu.vue";
import Navbar from "./Navbar.vue";
import type { NavbarProps } from "./Navbar.vue";

// jsdom has no Popover API, so these stand in for the parts the Navbar relies on: showing and
// hiding with `toggle`, one popover open at a time, giving focus back to whatever had it, a
// `popovertarget` button toggling its popover, and Escape. The checklist checks the rest in a
// browser.
const shown = new Map<HTMLElement, Element | null>();
const isShown = (el: Element) => shown.has(el as HTMLElement);

function fire(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}
function show(el: HTMLElement) {
  for (const other of shown.keys()) {
    other.hidePopover();
  }
  shown.set(el, document.activeElement);
  el.toggleAttribute("data-shown", true);
  fire(el, "open");
}
function hide(el: HTMLElement) {
  const before = shown.get(el);
  shown.delete(el);
  if (el.contains(document.activeElement)) {
    (before as HTMLElement | null)?.focus();
  }
  el.toggleAttribute("data-shown", false);
  fire(el, "closed");
}

// jsdom has no ResizeObserver either. This one reports a height when a test says so.
const observed = new Map<Element, () => void>();
class FakeResizeObserver {
  private readonly report: () => void;
  constructor(report: () => void) {
    this.report = report;
  }
  observe(el: Element) {
    observed.set(el, this.report);
  }
  disconnect() {
    for (const [el, report] of observed) {
      if (report === this.report) {
        observed.delete(el);
      }
    }
  }
}
function resizeTo(height: number) {
  vi.spyOn(bar(), "getBoundingClientRect").mockReturnValue({ height } as DOMRect);
  observed.get(bar())?.();
}
const pageHeight = () => document.documentElement.style.getPropertyValue("--navbar--height");

// The parts of the stylesheet that decide what shows, since jsdom has no layout to fold the
// search by, and doesn't know `:popover-open`.
const layout = document.createElement("style");
const wide = () => (layout.textContent = '[data-slot="search-toggle"] { display: none; } [data-slot="search"] { display: block; }');
const small = () => (layout.textContent = "[popover][data-shown] { display: block; }");

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    show(this);
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (isShown(this)) {
      hide(this);
    }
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
    // The browser closes nothing on an Escape that belongs to a composition.
    if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
      [...shown.keys()].at(-1)?.hidePopover();
    }
  });
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  document.head.append(layout);
});
beforeEach(small);
afterEach(() => {
  shown.clear();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const items = [
  { label: "Products", items: [{ label: "All products", href: "#products" }] },
  { label: "Pricing", href: "#pricing" },
];
const parts = {
  brand: () => h("a", { href: "/", "aria-label": "Acme home" }, "Acme"),
  default: () => h(NavigationMenu, { items }),
  search: () =>
    h("form", { action: "/search" }, [
      h("input", { type: "search", name: "q", "aria-label": "Search the shop" }),
      h("button", { type: "submit" }, "Go"),
    ]),
  actions: () => [h("a", { href: "/cart" }, "Cart"), h("button", { type: "button" }, "Account")],
};
type Attributes = Partial<NavbarProps> & Record<string, unknown>;

// A page with the bar and a button after it.
function page(props: Attributes = {}, slots: Record<string, unknown> = parts) {
  return render({
    render: () => [h(Navbar, props, slots), h("button", { type: "button" }, "After")],
  });
}
const html = (props: Attributes = {}, slots: Record<string, unknown> = parts) =>
  renderToString(createSSRApp({ render: () => h(Navbar, props, slots) }));

const bar = () => screen.getByRole("banner");
const searchButton = (name = "Search") => within(bar()).getByRole("button", { name });
const field = () => within(bar()).getByRole("searchbox", { name: "Search the shop" });
const search = () => bar().querySelector<HTMLElement>('[data-slot="search"]')!;
const isOpen = () => isShown(search());
const slotsOf = (el: Element) => [...el.children].map((child) => (child as HTMLElement).dataset.slot);

describe("Navbar", () => {
  it("navbar/landmarks: is the page's banner, with its search as a landmark", () => {
    wide();
    page();

    expect(bar().tagName).toBe("HEADER");
    expect(within(bar()).getByRole("search")).toContainElement(field());
    expect(within(bar()).getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  });

  it("navbar/order: has the brand, the links, the search and the actions in that order, whatever order you write them in", () => {
    const { actions, search, default: links, brand } = parts;
    page({}, { actions, search, default: links, brand });

    expect(slotsOf(bar())).toEqual(["brand", "navigation", "search-toggle", "search", "actions"]);
    const stops = [...bar().querySelectorAll("a, button, input")].map((el) => el.getAttribute("aria-label") ?? el.textContent.trim());
    expect(stops).toEqual(["Acme home", "Menu", "Products", "All products", "Pricing", "Search", "Search the shop", "Go", "Cart", "Account"]);
  });

  it("navbar/data-attributes: mirrors its position and its color, and marks each part", () => {
    page({ position: "sticky", color: "dark" });

    expect({ ...bar().dataset }).toMatchObject({ position: "sticky", color: "dark" });
    expect(within(bar()).getByText("Acme").parentElement).toHaveAttribute("data-slot", "brand");
  });

  it("navbar/attributes: passes id, class, data attributes and listeners to the header", async () => {
    const onClick = vi.fn();
    page({ id: "top", class: "shop-bar", "data-testid": "bar", onClick });

    expect(bar()).toHaveAttribute("id", "top");
    expect(bar()).toHaveClass("navbar", "shop-bar");
    expect(bar()).toHaveAttribute("data-testid", "bar");
    await userEvent.click(within(bar()).getByRole("button", { name: "Account" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("navbar/plain-parts: takes the Navigation Menu as it is, with its own Menu button and its own model", async () => {
    const open = vi.fn();
    page({}, { ...parts, default: () => h(NavigationMenu, { items, "onUpdate:open": open }) });

    await userEvent.click(within(bar()).getByRole("button", { name: "Menu" }));
    expect(open).toHaveBeenLastCalledWith(true);
    expect(isOpen()).toBe(false);
  });

  describe("navbar/optional-parts", () => {
    it("renders nothing for a part with nothing in it, and no button for a search that isn't there", () => {
      page({}, { brand: parts.brand });

      expect(slotsOf(bar())).toEqual(["brand"]);
      expect(within(bar()).queryByRole("button")).toBeNull();
    });

    it("renders nothing for a slot whose content is all left out, and brings the part back with it", async () => {
      const isSignedIn = ref(false);
      render({
        components: { Navbar },
        setup: () => ({ isSignedIn }),
        template: `<Navbar>
          <template #brand><a href="/">Acme</a></template>
          <template #search><form v-if="isSignedIn"><input type="search" aria-label="Search the shop" /></form></template>
          <template #actions><template v-for="name in isSignedIn ? ['Cart'] : []" :key="name"><a href="/cart">{{ name }}</a></template></template>
        </Navbar>`,
      });
      expect(slotsOf(bar())).toEqual(["brand"]);

      isSignedIn.value = true;
      await nextTick();
      expect(slotsOf(bar())).toEqual(["brand", "search-toggle", "search", "actions"]);
    });
  });

  describe("navbar/before-script", () => {
    it("sends every link, and a search the browser opens from its button", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html({ position: "sticky" });
      document.body.append(container);

      expect([...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/", "#products", "#pricing", "/cart"]);
      expect(search()).toHaveAttribute("popover", "auto");
      expect(searchButton()).toHaveAttribute("popovertarget", search().id);
      expect(searchButton()).toHaveAttribute("aria-controls", search().id);
      expect(search().querySelector("form")).toHaveAttribute("action", "/search");
      expect(search().querySelector("[autofocus]")).toBeNull();
    });

    it("keeps a search that people opened early open once the script runs", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html();
      document.body.append(container);
      await userEvent.click(searchButton());
      await userEvent.type(field(), "speak");

      const app = createSSRApp({ render: () => h(Navbar, {}, parts) });
      app.mount(container);
      expect(isOpen()).toBe(true);
      expect(field()).toHaveValue("speak");
      expect(field()).toHaveFocus();
      app.unmount();
    });
  });

  describe("navbar/search-name", () => {
    it("names its own button Search, open and closed", async () => {
      page();

      const button = searchButton();
      await userEvent.click(button);
      expect(isOpen()).toBe(true);
      expect(button).toHaveAccessibleName("Search");
    });

    it("opens the search from a button of yours, named in your own words", async () => {
      page({}, { ...parts, toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls }, "Suche") });

      expect(within(bar()).queryByRole("button", { name: "Search" })).toBeNull();
      await userEvent.click(searchButton("Suche"));
      expect(field()).toHaveFocus();
      await userEvent.keyboard("{Escape}");
      expect(searchButton("Suche")).toHaveFocus();
    });

    it("warns in development about a button with no name, and one that doesn't open the search", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const button = (props: Record<string, unknown>, children?: unknown) => ({
        ...parts,
        toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls, ...props }, children as string),
      });

      page({}, button({}));
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("has no name"), expect.any(HTMLElement));
      warn.mockClear();
      page({}, button({ popovertarget: undefined }, "Search"));
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("doesn't open the search"), expect.any(HTMLElement));
      warn.mockClear();

      page();
      page({}, button({ "aria-label": "Suche" }));
      page({}, button({ "aria-labelledby": "elsewhere" }));
      page({}, button({}, [h("img", { src: "/search.svg", alt: "Search" })] as never));
      page({}, { ...parts, toggle: () => h("span") });
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("navbar/search-focus", () => {
    it("puts focus in the field as it opens, and gives it back to the button on Escape", async () => {
      page();

      await userEvent.click(searchButton());
      expect(field()).toHaveFocus();
      await userEvent.keyboard("speakers{Escape}");
      expect(isOpen()).toBe(false);
      expect(searchButton()).toHaveFocus();
      expect(search().querySelector("input")).toHaveValue("speakers");
    });

    it("closes on the first Escape, where the browser would clear the text, and on a wide screen leaves the key alone", async () => {
      page();

      // Chrome and Firefox clear a search field on an Escape that nobody canceled.
      const clears = vi.fn((event: Event) => (event as KeyboardEvent).key === "Escape" && !event.defaultPrevented);
      window.addEventListener("keydown", clears);
      await userEvent.click(searchButton());
      await userEvent.keyboard("speakers{Escape}");
      expect(clears).toHaveLastReturnedWith(false);

      wide();
      field().focus();
      await userEvent.keyboard("{Escape}");
      expect(clears).toHaveLastReturnedWith(true);
      window.removeEventListener("keydown", clears);
    });

    it("leaves Escape to a list of suggestions that takes it first", async () => {
      const onKeydown = (event: Event) => event.preventDefault();
      page({}, { ...parts, search: () => h("form", h("input", { type: "search", "aria-label": "Search the shop", onKeydown })) });

      await userEvent.click(searchButton());
      await userEvent.keyboard("{Escape}");
      expect(isOpen()).toBe(true);
    });

    it("leaves an Escape that cancels a word people are composing, as in Japanese, alone", async () => {
      page();

      await userEvent.click(searchButton());
      // Safari can end a composition with a key whose keyCode is 229 and isComposing false.
      for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
        const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true, ...composing });
        field().dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(isOpen()).toBe(true);
      }
    });

    it("closes on a second press of its button", async () => {
      page();

      await userEvent.click(searchButton());
      expect(isOpen()).toBe(true);
      await userEvent.click(searchButton());
      expect(isOpen()).toBe(false);
      expect(searchButton()).toHaveFocus();
    });

    it("focuses the button before the search opens, in a browser that doesn't focus one on a click", () => {
      page();

      searchButton().click();
      expect(shown.get(search())).toBe(searchButton());
    });

    it("stays open while focus moves inside it, and closes once focus leaves", async () => {
      page();

      await userEvent.click(searchButton());
      await userEvent.tab();
      expect(within(bar()).getByRole("button", { name: "Go" })).toHaveFocus();
      expect(isOpen()).toBe(true);
      await userEvent.tab();
      expect(within(bar()).getByRole("link", { name: "Cart" })).toHaveFocus();
      expect(isOpen()).toBe(false);
    });

    it("closes as the form is sent, for a router that loads no page", async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      page({}, { ...parts, search: () => h("form", { onSubmit }, h("input", { type: "search", "aria-label": "Search the shop" })) });

      await userEvent.click(searchButton());
      await userEvent.keyboard("speakers{Enter}");
      expect(onSubmit).toHaveBeenCalledOnce();
      expect(isOpen()).toBe(false);
    });

    it("closes when the screen gets wide enough for the bar to show it, and not before", async () => {
      page();

      await userEvent.click(searchButton());
      window.dispatchEvent(new Event("resize"));
      expect(isOpen()).toBe(true);
      wide();
      window.dispatchEvent(new Event("resize"));
      expect(isOpen()).toBe(false);
    });

    it("stops listening once it's gone", () => {
      const remove = [vi.spyOn(document, "removeEventListener"), vi.spyOn(window, "removeEventListener")];
      // With no Navigation Menu, which listens to the same two.
      const { unmount } = page({}, { search: parts.search });
      unmount();

      expect(remove[0]).toHaveBeenCalledWith("focusin", expect.any(Function));
      expect(remove[1]).toHaveBeenCalledWith("resize", expect.any(Function));
    });
  });

  describe("navbar/height-token", () => {
    it("tells the page its height while it stays, and takes it away when it goes", () => {
      const { unmount } = page({ position: "sticky" });

      resizeTo(56);
      expect(pageHeight()).toBe("56px");
      resizeTo(104);
      expect(pageHeight()).toBe("104px");
      unmount();
      expect(pageHeight()).toBe("");
      expect(observed.size).toBe(0);
    });

    it("says nothing for a bar that scrolls away, and follows a change of position", async () => {
      const position = ref<NavbarProps["position"]>("static");
      page();
      expect(observed.size).toBe(0);

      document.body.replaceChildren();
      render({ render: () => h(Navbar, { position: position.value }, parts) });
      position.value = "sticky";
      await nextTick();
      resizeTo(56);
      expect(pageHeight()).toBe("56px");
      position.value = "static";
      await nextTick();
      expect(pageHeight()).toBe("");
      expect(observed.size).toBe(0);
    });

    it("leaves a height you set alone while it's static", () => {
      document.documentElement.style.setProperty("--navbar--height", "72px");
      const { unmount } = page();
      unmount();
      expect(pageHeight()).toBe("72px");
      document.documentElement.style.removeProperty("--navbar--height");
    });
  });

  it("navbar/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { position: "sticky", color: "light" } as const;
    const server = await html(props);
    expect(await html(props)).toBe(server);

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = server;
    const app = createSSRApp({ render: () => h(Navbar, props, parts) });
    app.mount(container);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    app.unmount();
  });
});
```
:::
::

## Sources

We read all of these between December 27 and 29, 2026.

- [WAI-ARIA Authoring Practices: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) and the [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/), for the banner, the navigation's name and the search landmark
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for one order on the screen and in the code
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for text, icons and why logos are left out
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for narrow screens and small targets
- [Understanding SC 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), for motion that comes with scrolling
- [Understanding SC 2.4.1: Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html), for the skip link
- [Understanding SC 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) and [W3C's tutorial on functional images](https://www.w3.org/WAI/tutorials/images/functional/), for the logo's name
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), with its failure [F110](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110), for focus and a bar that stays
- [Technique C43: scroll-padding](https://www.w3.org/WAI/WCAG22/Techniques/css/C43) and [technique C34: un-fixing sticky headers](https://www.w3.org/WAI/WCAG22/Techniques/css/C34), for the padding and the short screen
- [Understanding SC 3.2.3: Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) and [SC 3.2.6: Consistent Help](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html), for the same order on every page
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for the search button
- [MDN: Using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using) and [scroll-padding-top](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding-top), for what the browser does
- [Mozilla's bug 1731491](https://bugzilla.mozilla.org/show_bug.cgi?id=1731491), for the page that scrolls when focus moves into a bar
- [NN/g: Sticky Headers](https://www.nngroup.com/articles/sticky-headers/), for a small, solid bar and the cost of one that hides
- [NN/g: The Magnifying-Glass Icon](https://www.nngroup.com/articles/magnifying-glass-icon/), for the search field, its icon and where focus goes
- [NN/g: Website Logo Placement](https://www.nngroup.com/articles/logo-placement-brand-recall/), for the logo's place
- [Smashing Magazine: Sticky Menus](https://www.smashingmagazine.com/2023/05/sticky-menus-ux-guidelines/), for the case for a bar that hides
- [Adrian Roselli: Source Order vs. CSS Display Order](https://adrianroselli.com/2015/10/html-source-order-vs-css-display-order.html), for leaving CSS `order` out
- [GOV.UK: Service navigation](https://design-system.service.gov.uk/components/service-navigation/) and the [U.S. Web Design System: Header](https://designsystem.digital.gov/components/header/), for the order of the parts
- [Nuxt UI: Header](https://ui.nuxt.com/docs/components/header), for a `toggle` slot that takes the whole button
