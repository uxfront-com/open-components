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
