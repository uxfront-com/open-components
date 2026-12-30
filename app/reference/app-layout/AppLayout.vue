<script lang="ts">
export interface AppLayoutProps {
  /** What scrolls. `page` is the whole page, and `content` is the `<main>`, in a frame as tall as the screen, for a view that fills it, like a chat or a map. */
  scroll?: "page" | "content";
  /** Where the footer goes beside a page that scrolls. `content` puts it under the content, between the side panels. `frame` puts it across the bottom, as wide as the frame, and asks for one element in each side slot. */
  footerAnchor?: "content" | "frame";
  /** The skip link's text, which you translate. */
  skipLabel?: string;
  /** Names the end panel, like "Details", for when the page has another `<aside>`. Screen readers add the word "complementary" themselves. */
  asideLabel?: string;
}
</script>

<script setup lang="ts">
import { Comment, Fragment, useId, useTemplateRef } from "vue";
import type { Slot, VNode } from "vue";

const { scroll = "page", footerAnchor = "content", skipLabel = "Skip to content", asideLabel } = defineProps<AppLayoutProps>();

defineSlots<{
  /** The Navbar, or a `<header>` of your own. One that stays says so with `data-position="sticky"`. */
  header?: () => Array<VNode>;
  /** The Sidebar, or a `<nav>` of your own with a name. */
  sidebar?: () => Array<VNode>;
  /** The page, which goes in the frame's `<main>`. */
  default?: () => Array<VNode>;
  /** A panel that supports the page, at the far side, like the details of what's selected. */
  aside?: () => Array<VNode>;
  /** What goes in the page's footer. */
  footer?: () => Array<VNode>;
}>();

// The link and its target agree on the server too, since the ID is the framework's own.
const mainId = `${useId()}-main`;
const main = useTemplateRef<HTMLElement>("main");

// A slot can be there with nothing in it, like one whose panel waits for a `v-if`. Its part would
// keep a column, or put an empty landmark in the page.
const isFilled = (nodes: Array<VNode>): boolean =>
  nodes.some((node) => node.type !== Comment && (node.type !== Fragment || isFilled(node.children as Array<VNode>)));
const has = (slot?: Slot) => !!slot && isFilled(slot());

// The script keeps one promise: the `<main>` takes focus from the skip link and from the keyboard,
// and never from a click. A `<main>` that took focus on a click on plain text would send the next
// Tab back to the top of the page's content.
function onSkip(event: MouseEvent) {
  // A press with a modifier opens the link somewhere else, which is the browser's to do.
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  // The link's own jump would leave a `#` in the address, and Back would then step through it.
  event.preventDefault();
  // A page's `<main>` takes focus only for this, and gives that up as focus moves on.
  if (!main.value?.hasAttribute("tabindex")) {
    main.value?.setAttribute("tabindex", "-1");
    main.value?.addEventListener("blur", () => main.value?.removeAttribute("tabindex"), { once: true });
  }
  main.value?.focus({ preventScroll: true });
  // The page's scroll padding keeps the start of the content below a header that stays.
  main.value?.scrollIntoView({ block: "start" });
}

// The browser gives focus to what takes it as the press starts. For that moment the `<main>` takes
// none, so Tab goes on from where people pressed.
function onPress() {
  const tabindex = main.value?.getAttribute("tabindex");
  if (!tabindex) {
    return;
  }
  main.value?.removeAttribute("tabindex");
  // A region that scrolls takes focus from the keyboard again once the press is over.
  if (scroll === "content") {
    setTimeout(() => main.value?.setAttribute("tabindex", tabindex));
  }
}
</script>

<template>
  <div class="app-layout" :data-scroll="scroll" :data-footer="footerAnchor">
    <!-- First in the page and outside every landmark, so the first Tab reaches it. -->
    <a data-slot="skip-link" :href="`#${mainId}`" @click="onSkip">{{ skipLabel }}</a>
    <!-- The Navbar is a <header> and the Sidebar a <nav>, so their parts add no landmark. -->
    <div v-if="has($slots.header)" data-slot="header"><slot name="header" /></div>
    <div v-if="has($slots.sidebar)" data-slot="sidebar"><slot name="sidebar" /></div>
    <!-- A region that scrolls takes focus, so the arrow keys scroll it in every browser. -->
    <main
      :id="mainId"
      ref="main"
      data-slot="main"
      :tabindex="scroll === 'content' ? 0 : undefined"
      @mousedown="onPress"
    >
      <slot />
    </main>
    <aside v-if="has($slots.aside)" data-slot="aside" :aria-label="asideLabel"><slot name="aside" /></aside>
    <!-- Straight in the frame, a <footer> is the page's content information. -->
    <footer v-if="has($slots.footer)" data-slot="footer"><slot name="footer" /></footer>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The frame's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .app-layout {
    /* As tall as the screen, toolbars and all. A frame in a box sets the box's height. */
    --app-layout--height: 100dvh;
    /* The Navbar measures itself while it stays. A header of your own sets this one. */
    --app-layout--header--height: var(--navbar--height, 3.5rem);
    --app-layout--header--z-index: 100;
    --app-layout--aside--width: 18rem;
    /* It divides two parts, so it has 3:1 against the page. */
    --app-layout--aside--border-color: color-mix(in srgb, currentColor 55%, transparent);
    --app-layout--skip-link--background: var(--color--neutral);
    --app-layout--skip-link--color: var(--color--neutral-contrast);
    --app-layout--focus--color: var(--color--focus);

    position: relative;
    box-sizing: border-box;
    display: grid;
    /* The parts are placed in the order they have in the code. The sidebar's column is as wide as
       what's in it, so a Sidebar the server drew folded has its width on the first paint. */
    grid-template:
      "header header header" auto
      "sidebar main aside" 1fr
      "footer footer footer" auto
      / auto minmax(0, 1fr) auto;
    min-height: var(--app-layout--height);
    /* With `viewport-fit=cover`, nothing sits under a notch or the home indicator. These are the
       screen's own edges, so they're physical in every direction of text. */
    padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px)
      env(safe-area-inset-left, 0px);
  }
  .app-layout > [data-slot="header"] {
    grid-area: header;
  }
  .app-layout > [data-slot="sidebar"] {
    grid-area: sidebar;
    /* As tall as what's in it, so nothing in it has room to stay on a short screen. */
    align-self: start;
  }
  /* The frame sizes the sidebar's part, and a Sidebar that reads this token fills it. */
  .app-layout > [data-slot="sidebar"] > :deep(*) {
    --sidebar--height: 100%;
  }
  .app-layout > [data-slot="main"] {
    grid-area: main;
    /* It can get narrower than what's in it, and a long word wraps before it widens the page. */
    min-width: 0;
    overflow-wrap: break-word;
  }
  .app-layout > [data-slot="aside"] {
    grid-area: aside;
    width: var(--app-layout--aside--width);
    overflow-wrap: break-word;
    /* A border, since forced colors mode keeps borders and drops shadows. */
    border-inline-start: 1px solid var(--app-layout--aside--border-color);
  }
  .app-layout > [data-slot="footer"] {
    grid-area: footer;
  }

  /* The skip link shows while it has focus, or while people press it. */
  .app-layout > [data-slot="skip-link"] {
    position: absolute;
    inset-block-start: calc(env(safe-area-inset-top, 0px) + 0.5rem);
    inset-inline-start: 0.5rem;
    z-index: calc(var(--app-layout--header--z-index) + 1);
    padding: 0.5rem 0.75rem;
    /* Forced colors mode draws this border, so the link has an edge there too. */
    border: 1px solid transparent;
    border-radius: 0.375rem;
    background: var(--app-layout--skip-link--background);
    color: var(--app-layout--skip-link--color);
    font-weight: 600;
  }
  .app-layout > [data-slot="skip-link"]:not(:focus, :active) {
    width: 1px;
    height: 1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .app-layout > [data-slot="skip-link"]:focus-visible,
  .app-layout > [data-slot="main"]:focus-visible {
    outline: 2px solid var(--app-layout--focus--color);
    outline-offset: 2px;
  }
  /* Inside, where the region's own edge doesn't clip it. */
  .app-layout > [data-slot="main"]:focus-visible {
    outline-offset: -2px;
  }
  /* After the skip link, a ring around the whole page would say nothing. Its start is in view. */
  .app-layout > [data-slot="main"][tabindex="-1"] {
    outline: none;
  }

  /* What stays, and a frame as tall as the screen. On a short screen, like a phone on its side or a
     laptop at 400% zoom, either would take the room people read in, so the page scrolls and
     nothing stays there. */
  @media (height >= 30rem) {
    /* The part stays, and not the bar in it: `sticky` ends where its parent does, and the bar's
       parent is this part, which is only as tall as the bar. */
    .app-layout[data-scroll="page"] > [data-slot="header"]:has([data-position="sticky"]) {
      position: sticky;
      inset-block-start: env(safe-area-inset-top, 0px);
      z-index: var(--app-layout--header--z-index);
    }

    .app-layout[data-scroll="content"] {
      height: var(--app-layout--height);
    }
    .app-layout[data-scroll="content"] > :is([data-slot="sidebar"], [data-slot="main"], [data-slot="aside"]) {
      align-self: stretch;
      overflow-y: auto;
    }
  }

  /* Beside a page that scrolls, the footer is in the content's column, at the end of the page. A
     side part that stays is as tall as the screen, so a footer across the bottom would end up
     under both of them, with whatever has focus in it. */
  @media (width >= 48rem) {
    .app-layout[data-scroll="page"] {
      grid-template-areas:
        "header header header"
        "sidebar main aside"
        "sidebar footer aside";
    }
    /* Or across the bottom, as wide as the frame, when the app asks for it. */
    .app-layout[data-scroll="page"][data-footer="frame"] {
      grid-template-areas:
        "header header header"
        "sidebar main aside"
        "footer footer footer";
    }
  }

  /* The side parts stay beside a page that scrolls, each no taller than the room it has, so its
     last item is in reach. A header that scrolls away takes its room with it. */
  @media (width >= 48rem) and (height >= 30rem) {
    /* Under a footer across the bottom, the part can't be what stays: a `sticky` grid item stays
       inside the whole grid, and the footer is in the grid. So the one element in the part stays,
       inside a part that ends where its row does. */
    .app-layout[data-scroll="page"][data-footer="frame"]
      > :is([data-slot="sidebar"], [data-slot="aside"])
      > :deep(:only-child),
    .app-layout:not([data-footer="frame"])[data-scroll="page"] > :is([data-slot="sidebar"], [data-slot="aside"]) {
      position: sticky;
      inset-block-start: env(safe-area-inset-top, 0px);
      height: calc(var(--app-layout--height) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
      overflow-y: auto;
    }
    .app-layout:not([data-footer="frame"])[data-scroll="page"] > :is([data-slot="sidebar"], [data-slot="aside"]) {
      align-self: start;
    }
    .app-layout[data-scroll="page"][data-footer="frame"]:has(> [data-slot="header"] [data-position="sticky"])
      > :is([data-slot="sidebar"], [data-slot="aside"])
      > :deep(:only-child),
    .app-layout:not([data-footer="frame"])[data-scroll="page"]:has(> [data-slot="header"] [data-position="sticky"])
      > :is([data-slot="sidebar"], [data-slot="aside"]) {
      inset-block-start: calc(env(safe-area-inset-top, 0px) + var(--app-layout--header--height));
      height: calc(
        var(--app-layout--height) - var(--app-layout--header--height) - env(safe-area-inset-top, 0px) -
          env(safe-area-inset-bottom, 0px)
      );
    }

    /* A side part under a footer across the bottom is as tall as its row, so it ends at the footer. */
    .app-layout[data-scroll="page"][data-footer="frame"] > :is([data-slot="sidebar"], [data-slot="aside"]) {
      align-self: stretch;
    }
    /* With one element in it, it adds nothing to the row's height, so a short page stays as tall as
       the screen. It's a column, so text beside the element takes its room first. A part with two
       elements, or none, is as tall as what's in it, and the page grows with it. */
    .app-layout[data-scroll="page"][data-footer="frame"]
      > :is([data-slot="sidebar"], [data-slot="aside"]):has(> :only-child) {
      display: flex;
      flex-direction: column;
      height: 0;
      min-height: 100%;
    }
    /* The element shrinks to the room the part still has, so it never ends past the part. Its
       padding is inside its height, so it's never taller than the room under the header. */
    .app-layout[data-scroll="page"][data-footer="frame"]
      > :is([data-slot="sidebar"], [data-slot="aside"])
      > :deep(:only-child) {
      box-sizing: border-box;
      flex: 0 1 auto;
      min-height: 0;
    }
  }

  /* A small screen: one column, in the order of the code. It's the width where the Sidebar moves
     to its Drawer, so its part holds only its bar. */
  @media (width < 48rem) {
    .app-layout {
      grid-template:
        "header" auto
        "sidebar" auto
        "main" 1fr
        "aside" auto
        "footer" auto
        / minmax(0, 1fr);
    }
    .app-layout > [data-slot="aside"] {
      width: auto;
      border-inline-start: 0;
      border-block-start: 1px solid var(--app-layout--aside--border-color);
    }
  }
  /* In a frame as tall as the screen, the end panel takes two fifths of it at most. */
  @media (width < 48rem) and (height >= 30rem) {
    .app-layout[data-scroll="content"] {
      grid-template-rows: auto auto minmax(0, 1fr) fit-content(40%) auto;
    }
  }

  @media (prefers-contrast: more) {
    .app-layout {
      --app-layout--aside--border-color: currentColor;
    }
  }
  @media (forced-colors: active) {
    .app-layout > [data-slot="skip-link"]:focus-visible,
    .app-layout > [data-slot="main"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
