---
title: App Layout
description: How to build an app's frame, with the top bar, the sidebar and the page in it, one main landmark, a skip link and nothing that covers what has focus.
seo:
  title: "Accessible App Layout - Guidelines"
navigation:
  title: Overview
  category: Layout
---

An app layout is the frame around every page of an app. It holds the top bar, the sidebar, the page and a panel beside it, and it decides what scrolls and what stays in view.

Think of an app with no skip link, a sidebar whose last links sit below the screen, or a content area that scrolls in a box and ignores the arrow keys in Safari. Some people go through 30 links on every page, some never reach "Settings", and some can't read past the first screen.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/app-layout/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an app layout looks, from its six parts and where each one sits to the end panel's line, the skip link and its tokens.
:::

:::card{to="/docs/components/app-layout/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an app layout behaves for every person, input and screen, from its landmarks and its skip link to what scrolls and what stays.
:::

:::card{to="/docs/components/app-layout/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the App Layout, with three typed props, and five slots that take your Navbar, your Sidebar and your page as they are.
:::

:::card{to="/docs/components/app-layout/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an app layout, from its landmarks in the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the App Layout from [Inkline](https://inkline.io), in the framework you pick, with Inkline's [Navbar](/docs/components/navbar) and [Sidebar](/docs/components/sidebar) inside. Inkline is a UI library built to follow this standard. Each example is in a box that stands in for the screen.

Inkline's App Layout has the standard's names for its props and slots, and the same defaults. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an App Layout with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/app-layout/ax#deterministic). Its examples show React, since Inkline doesn't have Vanilla.

Each example goes by the width of its own frame, and that's narrower than your window. Under 768px it's [one column](/docs/components/app-layout/ux#small-screens), and you'll see that on some laptops too. The Sidebar's links stay in the page there, since the examples set its `drawer` to `false`.

Press `Tab` from the start of an example to see its skip link. The links in the Sidebar don't go anywhere. With Astro picked, the examples run [with no script](/docs/components/app-layout/ux#before-the-script-runs). The playground shows React there.

In the playground, set `scroll` to `content` and scroll the page inside the frame. `footerAnchor` changes something only while the frame has its columns. On a wide screen, the controls leave the content so little room that its text runs into the end panel. The "Controls" button closes them.

::inkline-example{example="app-layout/AppLayoutPlayground" title="App Layout playground" controls :height="923"}
::

| Aspect | App Layout |
| --- | --- |
| Element | A `<div>`, with a skip link, a `<main>`, an `<aside>` and a `<footer>` in it |
| Role | None for the frame. Its parts are `main`, `complementary` and `contentinfo`. The `banner` and the `navigation` are what you put in |
| Name | None. The end panel takes one when the page has another `<aside>` |
| Order | The skip link, the header, the sidebar, the content, the end panel and the footer, on the screen and for `Tab` |
| Keyboard | The first `Tab` reaches the skip link. `Enter` on it moves focus to the content |
| What scrolls | The page. With `scroll="content"`, the content |
| Staying | A header that says it stays, and the side panels, on a screen at least 480px tall |
| Small screens | One column under 768px, with the end panel under the content |
| Not in it | A page with no app navigation, columns inside the content and a panel people resize |
| Pattern | The APG's [landmark regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) |
| WCAG 2.2 | 1.3.2, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.1, 2.4.3 and 2.4.11, among others |

The frame holds your app's bar and its links, and draws neither. Those are the [Navbar](/docs/components/navbar)'s and the [Sidebar](/docs/components/sidebar)'s jobs. [App Layout or something else?](/docs/components/app-layout/ux#app-layout-or-something-else) says when a page needs no frame.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An app layout meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the App Layout, so they're the ones to check when you build or review one. **Usage** rules are met by the app that uses it, like what goes in the `header` slot, so they're the ones to check when you review an app. **Both** rules need the two to work together, like one `<main>`: the App Layout renders it, and your page brings no second one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and name the success criteria behind each rule that rests on it. The landmarks come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like a first paint that has every part where it stays.

A rule that asks for more than its criterion says **beyond**, like the skip link. WCAG accepts landmarks alone, and those do nothing for someone who has a keyboard and no screen reader.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/app-layout/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/app-layout/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/app-layout/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/app-layout/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one file. The template has the six parts in their order. The script does one thing, for the skip link. Everything about what scrolls, what stays and the small screen is in the styles, so copy those too.

It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `AppLayout.test.ts`. They put our Navbar and our Sidebar in the frame as they are, so copy those too. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [AppLayout.vue]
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
```

```ts [AppLayout.test.ts]
import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Navbar from "../navbar/Navbar.vue";
import Sidebar from "../sidebar/Sidebar.vue";
import AppLayout from "./AppLayout.vue";
import type { AppLayoutProps } from "./AppLayout.vue";
import source from "./AppLayout.vue?raw";

// jsdom has no layout, so it can't scroll a page, see a header cover a link or fold a frame into
// one column. For those rules, these tests read the stylesheet: what stays is inside the query for
// a tall screen, and so on. The checklist checks the rest in a browser.
const styles = source.slice(source.indexOf("<style"), source.indexOf("</style>"));

/** Where every `@media` block whose query has `condition` in it starts and ends. */
function blocks(condition: string) {
  const found: Array<{ from: number; body: number; to: number }> = [];
  for (const { 0: start, index } of styles.matchAll(/@media ([^{]+)\{/g)) {
    if (!start.includes(condition)) {
      continue;
    }
    let depth = 1;
    let to = index + start.length;
    for (; depth > 0; to++) {
      depth += styles[to] === "{" ? 1 : styles[to] === "}" ? -1 : 0;
    }
    found.push({ from: index, body: index + start.length, to });
  }
  return found;
}
/** The rules inside those blocks. */
const inside = (condition: string) =>
  blocks(condition)
    .map(({ body, to }) => styles.slice(body, to - 1))
    .join("\n");
/** The stylesheet without them. */
const outside = (condition: string) =>
  blocks(condition).reduceRight((rest, { from, to }) => rest.slice(0, from) + rest.slice(to), styles);
const TALL = "height >= 30rem";
const SMALL = "width < 48rem";
/** A rule's selectors, without the comment above them. */
const selectorsOf = (text: string) =>
  text
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .split(/,(?![^(]*\))/)
    .map((selector) => selector.replaceAll(/\s+/g, " ").trim());
const areas = (template: string) => [...template.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row!.split(" ")[0]);

// The contrast of two of the theme's colors, which are written in OKLCH, in light and in dark.
const tokens = readFileSync("app/reference/button/tokens.css", "utf8");
function luminance([lightness, chroma, hue]: Array<number>) {
  const a = chroma! * Math.cos((hue! * Math.PI) / 180);
  const b = chroma! * Math.sin((hue! * Math.PI) / 180);
  const l = (lightness! + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness! - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness! - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [red, green, blue] = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}
/** A theme color's luminance, in light and in dark. */
function theme(name: string) {
  const value = tokens.match(new RegExp(`${name}: light-dark\\((.+)\\);`))![1]!;
  return [...value.matchAll(/oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/g)].map(([, l, c, hue]) =>
    luminance([Number(l) / 100, Number(c), Number(hue)]),
  );
}
const contrast = (one: number, other: number) => (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
// The browsers' own page colors: white, and the lightest of their dark ones, Safari's #1e1e1e.
const PAGE = [1, 0.0130];

const items = [
  { id: "inbox", label: "Inbox", href: "/inbox" },
  { id: "projects", label: "Projects", href: "/projects" },
];

/** A frame around the published Navbar and Sidebar, as they are, with every part filled. */
function frame(props: AppLayoutProps = {}, attrs: Record<string, unknown> = {}) {
  return () =>
    h(
      AppLayout,
      { ...props, ...attrs },
      {
        header: () => h(Navbar, { position: "sticky" }, { brand: () => h("a", { href: "/" }, "Acme") }),
        sidebar: () => h(Sidebar, { id: "workspace", label: "Workspace", items, current: "/inbox" }),
        default: () => [h("h1", "Inbox"), h("p", "Three new messages."), h("a", { href: "/inbox/1" }, "First message")],
        aside: () => h("a", { href: "/help" }, "Help"),
        footer: () => h("a", { href: "/terms" }, "Terms"),
      },
    );
}
const mount = (props?: AppLayoutProps, attrs?: Record<string, unknown>) => render({ render: frame(props, attrs) });
const root = () => document.querySelector<HTMLElement>(".app-layout")!;
const parts = () => [...root().children].map((part) => part.getAttribute("data-slot"));
const skipLink = () => screen.getByRole("link", { name: "Skip to content" });

beforeAll(() => {
  // jsdom has no scrolling and no layout, and the Navbar measures itself with an observer it
  // doesn't have either.
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.checkVisibility = () => true;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

describe("AppLayout", () => {
  describe("landmarks", () => {
    it("app-layout/one-main: renders the page's one main, with the page in it", () => {
      mount();
      const main = screen.getByRole("main");
      expect(screen.getAllByRole("main")).toHaveLength(1);
      expect(within(main).getByRole("heading", { name: "Inbox" })).toBeInTheDocument();
    });

    it("app-layout/one-main: still renders it with nothing in any slot", () => {
      render(AppLayout);
      expect(screen.getByRole("main").children).toHaveLength(0);
      expect(parts()).toEqual(["skip-link", "main"]);
    });

    it("app-layout/banner-outside: keeps the header and the footer outside the main and every sectioning element", () => {
      mount();
      const scoping = "article, aside, main, nav, section";
      const header = screen.getByRole("banner");
      const footer = screen.getByRole("contentinfo");
      expect(header.closest(scoping)).toBeNull();
      expect(footer.closest(scoping)).toBeNull();
      expect(footer.parentElement).toBe(root());
      expect(within(footer).getByRole("link", { name: "Terms" })).toBeInTheDocument();
    });

    it("app-layout/takes-components: adds no landmark around the Navbar and the Sidebar, which go in unchanged", () => {
      mount();
      for (const slot of ["header", "sidebar"]) {
        const part = root().querySelector(`[data-slot="${slot}"]`)!;
        expect(part.tagName).toBe("DIV");
        expect(part).not.toHaveAttribute("role");
        expect(part).not.toHaveAttribute("aria-label");
      }
      expect(screen.getAllByRole("banner")).toHaveLength(1);
      expect(screen.getByRole("banner")).toHaveClass("navbar");
      expect(screen.getByRole("navigation", { name: "Workspace" })).toHaveClass("sidebar");
      expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
    });

    it("app-layout/named-twice: names the end panel when the app says so, and adds no name of its own", async () => {
      const label = ref<string | undefined>("Details");
      render({
        render: () =>
          h(AppLayout, { asideLabel: label.value }, { default: () => h("aside", { "aria-label": "Related" }), aside: () => "Notes" }),
      });
      expect(screen.getByRole("complementary", { name: "Details" })).toHaveTextContent("Notes");
      expect(screen.getByRole("complementary", { name: "Related" })).toBeInTheDocument();

      label.value = undefined;
      await nextTick();
      expect(root().querySelector('[data-slot="aside"]')).not.toHaveAttribute("aria-label");
    });
  });

  describe("the skip link", () => {
    it("app-layout/skip-link: is the first thing Tab reaches, and goes to the main", async () => {
      mount();
      await userEvent.tab();
      expect(skipLink()).toHaveFocus();
      expect(skipLink()).toHaveAttribute("href", `#${screen.getByRole("main").id}`);
      // Hidden with a clip, and never with `display` or `hidden`, which would take it from Tab.
      expect(skipLink()).toBeVisible();
      expect(styles).toMatch(/\[data-slot="skip-link"\]:not\(:focus, :active\) \{[^}]*clip-path: inset\(50%\);/);
    });

    it("app-layout/skip-link: takes its text from skipLabel", () => {
      mount({ skipLabel: "Zum Inhalt springen" });
      expect(screen.getByRole("link", { name: "Zum Inhalt springen" })).toBe(root().firstElementChild);
    });

    it("app-layout/skip-target: moves focus to the main, and the next Tab goes to its first control", async () => {
      const user = userEvent.setup();
      mount();
      const main = screen.getByRole("main");
      // With a tabindex from the start, a click on plain text would send the next Tab back here.
      expect(main).not.toHaveAttribute("tabindex");

      await user.tab();
      await user.keyboard("{Enter}");
      expect(main).toHaveFocus();
      expect(main).toHaveAttribute("tabindex", "-1");
      expect(main.scrollIntoView).toHaveBeenLastCalledWith({ block: "start" });
      // No `#` in the address, so Back never steps through a skip.
      expect(location.hash).toBe("");

      await user.tab();
      expect(screen.getByRole("link", { name: "First message" })).toHaveFocus();
      expect(main).not.toHaveAttribute("tabindex");
    });

    it("app-layout/skip-target: leaves a press with a modifier to the browser", async () => {
      const user = userEvent.setup();
      mount();
      await user.keyboard("{Control>}");
      await user.click(skipLink());
      await user.keyboard("{/Control}");
      expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      expect(screen.getByRole("main")).not.toHaveFocus();
    });

    it("app-layout/skip-target: works again after focus has moved on", async () => {
      const user = userEvent.setup();
      mount();
      for (const _ of [1, 2]) {
        await user.click(skipLink());
        expect(screen.getByRole("main")).toHaveFocus();
        await user.tab();
        expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      }
    });
  });

  describe("a click in the page", () => {
    it("app-layout/skip-target: takes focus off the main after a skip, so Tab goes on from the click", async () => {
      const user = userEvent.setup();
      mount();
      const main = screen.getByRole("main");
      await user.click(skipLink());
      expect(main).toHaveFocus();

      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      expect(main).not.toHaveAttribute("tabindex");
    });

    it("app-layout/skip-target: gives a main that scrolls no focus on a click, and keeps its place in the Tab order", async () => {
      const user = userEvent.setup();
      mount({ scroll: "content" });
      const main = screen.getByRole("main");

      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      await vi.waitFor(() => expect(main).toHaveAttribute("tabindex", "0"));

      // It had focus from the keyboard, and the click takes it away.
      main.focus();
      await user.click(screen.getByText("Three new messages."));
      expect(main).not.toHaveFocus();
      await vi.waitFor(() => expect(main).toHaveAttribute("tabindex", "0"));

      // A click on a control in it still gives that control focus.
      await user.click(screen.getByRole("link", { name: "First message" }));
      expect(screen.getByRole("link", { name: "First message" })).toHaveFocus();
    });
  });

  describe("what scrolls", () => {
    it("app-layout/page-scrolls: lets the page scroll unless the app asks for the content", () => {
      mount();
      expect(root()).toHaveAttribute("data-scroll", "page");
      expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
      // Only a frame that asked for it has a height of its own and a region that scrolls.
      expect(styles).toMatch(/\.app-layout \{[^}]*min-height: var\(--app-layout--height\);/);
      expect(styles).toMatch(/\.app-layout\[data-scroll="content"\] \{\s*height: var\(--app-layout--height\);/);
      for (const [selector] of styles.matchAll(/[^{}]+(?=\{[^{}]*overflow-y: auto;)/g)) {
        expect(selector).toMatch(/data-scroll="content"|data-slot="(sidebar|aside)"/);
      }
    });

    it("app-layout/scroller-focusable: gives a main that scrolls a place in the Tab order", async () => {
      const user = userEvent.setup();
      mount({ scroll: "content" });
      const main = screen.getByRole("main");
      expect(root()).toHaveAttribute("data-scroll", "content");
      expect(main).toHaveAttribute("tabindex", "0");

      // The skip link goes there too, and the main keeps its place afterwards.
      await user.tab();
      await user.keyboard("{Enter}");
      expect(main).toHaveFocus();
      await user.tab();
      expect(main).toHaveAttribute("tabindex", "0");

      // It scrolls, and so do the panels beside it, in a frame as tall as the screen.
      const region = inside(TALL).match(/\[data-scroll="content"\] > :is\(([^)]*)\) \{([^}]*)\}/)!;
      expect(region[1]).toBe('[data-slot="sidebar"], [data-slot="main"], [data-slot="aside"]');
      expect(region[2]).toMatch(/overflow-y: auto;/);
    });

    it("app-layout/focus-not-covered: keeps the side parts below a header that stays, and the header above a region that scrolls", () => {
      // The header's part stays only while the header in it says so, and the side parts start
      // under it, so none of the three is over another.
      expect(inside(TALL)).toMatch(
        /\[data-scroll="page"\] > \[data-slot="header"\]:has\(\[data-position="sticky"\]\) \{\s*position: sticky;/,
      );
      expect(inside(TALL)).toMatch(
        /:has\(> \[data-slot="header"\] \[data-position="sticky"\]\)\s*> :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*inset-block-start: calc\(env\(safe-area-inset-top, 0px\) \+ var\(--app-layout--header--height\)\);/,
      );
      // When the content scrolls, nothing is `sticky`: the header and the footer are outside the region.
      expect(styles).not.toMatch(/data-scroll="content"[^{]*\{[^}]*position: sticky/);
      mount({ scroll: "content" });
      expect(screen.getByRole("main")).not.toContainElement(screen.getByRole("banner"));
      expect(screen.getByRole("main")).not.toContainElement(screen.getByRole("contentinfo"));
    });

    it("app-layout/focus-not-covered: ends the page's footer between the side parts that stay", () => {
      // A side part that stays is as tall as the screen at the end of the page too, so a footer
      // across the bottom would be under it there.
      const wide = inside("width >= 48rem").match(/\.app-layout\[data-scroll="page"\] \{\s*grid-template-areas:([^;]+);/)![1]!;
      expect([...wide.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row)).toEqual([
        "header header header",
        "sidebar main aside",
        "sidebar footer aside",
      ]);
      // Across the bottom it stays where nothing is beside it: in one column, and under a region that scrolls.
      expect(styles).toMatch(/"footer footer footer" auto\s*\/ auto minmax\(0, 1fr\) auto;/);
      expect(styles).not.toMatch(/data-scroll="content"\] \{[^}]*grid-template-areas/);
    });

    it("app-layout/focus-not-covered: puts the footer across the bottom of the frame when the app asks", () => {
      const frame = inside("width >= 48rem").match(
        /\.app-layout\[data-scroll="page"\]\[data-footer="frame"\] \{\s*grid-template-areas:([^;]+);/,
      )![1]!;
      expect([...frame.matchAll(/"([a-z ]+)"/g)].map(([, row]) => row)).toEqual([
        "header header header",
        "sidebar main aside",
        "footer footer footer",
      ]);
      // Only a page that scrolls, at 48rem and wider, has two places for it.
      expect(outside("width >= 48rem")).not.toMatch(/data-footer/);
      expect(styles).not.toMatch(/data-scroll="content"\]\[data-footer/);
    });

    it("app-layout/focus-not-covered: ends a side part above a footer across the bottom, where its row does", () => {
      // A part that stays would stay over the footer, so with `frame` no part does.
      for (const [selectors] of inside(TALL).matchAll(/[^{}]+(?=\{[^{}]*position: sticky;)/g)) {
        for (const selector of selectorsOf(selectors).filter((one) => one.includes('data-footer="frame"'))) {
          expect(selector).toMatch(/^\.app-layout:not\(\[data-footer="frame"\]\)|> :deep\(:only-child\)$/);
        }
      }
      expect(inside(TALL)).toMatch(
        /\[data-scroll="page"\]\[data-footer="frame"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*align-self: stretch;\s*\}/,
      );
      // The part with the default footer still stays, and starts at its row's start.
      expect(inside(TALL)).toMatch(
        /\.app-layout:not\(\[data-footer="frame"\]\)\[data-scroll="page"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{\s*align-self: start;/,
      );
    });

    it("app-layout/focus-not-covered: lets only a side part with one element add nothing to its row, under a footer across the bottom", () => {
      // Its row is then as tall as the content, so a short page ends at the screen's end. A part
      // with two elements, or none, is as tall as what's in it, and the footer comes after it.
      const flat = [...styles.matchAll(/([^{}]+)\{[^{}]*[^-]height: 0;[^{}]*\}/g)].flatMap(([, selector]) => selectorsOf(selector!));
      expect(flat).toEqual([
        '.app-layout[data-scroll="page"][data-footer="frame"] > :is([data-slot="sidebar"], [data-slot="aside"]):has(> :only-child)',
      ]);
      const part = inside(TALL).match(/:has\(> :only-child\) \{([^}]*)\}/)![1]!;
      expect(part).toMatch(/min-height: 100%;/);
      // A column, so text beside the element takes its room first.
      expect(part).toMatch(/display: flex;\s*flex-direction: column;/);
    });

    it("app-layout/panel-in-reach: keeps the one element in a side part in view above a footer across the bottom, no taller than its room", () => {
      const one = String.raw`\[data-scroll="page"\]\[data-footer="frame"\]\s*> :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\)\s*> :deep\(:only-child\)`;
      const part = String.raw`\.app-layout:not\(\[data-footer="frame"\]\)\[data-scroll="page"\] > :is\([^)]*\)`;
      // It stays as the part does with the default footer: the two share their declarations.
      const stays = inside(TALL).match(new RegExp(String.raw`${one},\s*${part} \{([^}]*)\}`))![1]!;
      expect(stays).toMatch(/position: sticky;/);
      expect(stays).toMatch(/height: calc\(var\(--app-layout--height\) - /);
      expect(stays).toMatch(/overflow-y: auto;/);
      // Under a header that stays, it starts below it.
      expect(inside(TALL)).toMatch(
        /\[data-footer="frame"\]:has\(> \[data-slot="header"\] \[data-position="sticky"\]\)\s*> :is\([^)]*\)\s*> :deep\(:only-child\),/,
      );
      // And it shrinks to the room its part has, so it ends where the part does, at the footer.
      const shrinks = inside(TALL).match(new RegExp(String.raw`${one} \{([^}]*)\}`))![1]!;
      expect(shrinks).toMatch(/flex: 0 1 auto;/);
      expect(shrinks).toMatch(/min-height: 0;/);
      // Its padding is inside its height, so a panel with padding is no taller than the room.
      expect(shrinks).toMatch(/box-sizing: border-box;/);
    });

    it("app-layout/focus-not-covered: keeps the skip link over a header that stays", () => {
      const link = styles.match(/\.app-layout > \[data-slot="skip-link"\] \{([^}]*)\}/)![1]!;
      expect(link).toMatch(/z-index: calc\(var\(--app-layout--header--z-index\) \+ 1\);/);
    });

    it("app-layout/scroller-focusable: hides the ring only on a main that has focus from the skip link", () => {
      const [, selector] = styles.match(/(\.app-layout[^{}]*)\{\s*outline: none;\s*\}/)!;
      expect(selector!.trim()).toBe('.app-layout > [data-slot="main"][tabindex="-1"]');
      expect(styles.match(/outline: none;/g)).toHaveLength(1);
      // Forced colors mode draws both rings in the color it uses for focus.
      expect(inside("forced-colors: active")).toMatch(
        /\[data-slot="skip-link"\]:focus-visible,\s*\.app-layout > \[data-slot="main"\]:focus-visible \{\s*outline-color: Highlight;/,
      );
    });

    it("app-layout/panel-in-reach: makes a side part that stays as tall as the room under the header, and lets it scroll", () => {
      const stays = inside(TALL).match(/\[data-scroll="page"\] > :is\(\[data-slot="sidebar"\], \[data-slot="aside"\]\) \{([^}]*)\}/)![1]!;
      expect(stays).toMatch(/position: sticky;/);
      expect(stays).toMatch(/height: calc\(var\(--app-layout--height\) - /);
      expect(stays).toMatch(/overflow-y: auto;/);
      expect(inside(TALL)).toMatch(/height: calc\(\s*var\(--app-layout--height\) - var\(--app-layout--header--height\) - /);
      // A Sidebar is as tall as its part, and never as tall as the screen under a header.
      expect(styles).toMatch(/\[data-slot="sidebar"\] > :deep\(\*\) \{\s*--sidebar--height: 100%;/);
    });

    it("app-layout/short-screen: lets nothing stay, and gives the frame no fixed height, on a short screen", () => {
      expect(inside(TALL)).toMatch(/position: sticky/);
      const short = outside(TALL);
      expect(short).not.toMatch(/position: (sticky|fixed)/);
      expect(short).not.toMatch(/[^-]height: var\(--app-layout--height\)/);
      expect(short).not.toMatch(/overflow-y: auto/);
      // A Sidebar that sticks by itself has no room to: its part is only as tall as it is.
      expect(short).toMatch(/\[data-slot="sidebar"\] \{[^}]*align-self: start;/);
    });
  });

  describe("on a small screen", () => {
    it("app-layout/reflow: is one column under 48rem, with nothing wider than the screen", () => {
      const template = inside(SMALL).match(/\.app-layout \{\s*grid-template:([^;]+);/)![1]!;
      expect(template).toMatch(/\/ minmax\(0, 1fr\)$/);
      expect(areas(template)).toEqual(["header", "sidebar", "main", "aside", "footer"]);
      // The end panel gives up its width, and the main can get narrower than what's in it.
      expect(inside(SMALL)).toMatch(/\[data-slot="aside"\] \{\s*width: auto;/);
      // In a frame as tall as the screen, the end panel under the content takes 40% of it at most.
      expect(inside(SMALL)).toMatch(/grid-template-rows: auto auto minmax\(0, 1fr\) fit-content\(40%\) auto;/);
      expect(styles).toMatch(/\[data-slot="main"\] \{[^}]*min-width: 0;\s*overflow-wrap: break-word;/);
    });

    it("app-layout/end-panel-below: puts the end panel under the content, where the code has it", () => {
      mount();
      expect(parts().indexOf("aside")).toBe(parts().indexOf("main") + 1);
      const template = inside(SMALL).match(/\.app-layout \{\s*grid-template:([^;]+);/)![1]!;
      expect(areas(template).indexOf("aside")).toBe(areas(template).indexOf("main") + 1);
    });

    it("app-layout/safe-areas: pads each edge of the screen with its safe area", () => {
      const padding = styles.match(/\.app-layout \{[^}]*[^-]padding:([^;]+);/)![1]!;
      expect(padding.match(/safe-area-inset-(top|right|bottom|left)/g)).toEqual([
        "safe-area-inset-top",
        "safe-area-inset-right",
        "safe-area-inset-bottom",
        "safe-area-inset-left",
      ]);
      // What stays is clear of the top one too.
      expect(inside(TALL)).toMatch(/position: sticky;\s*inset-block-start: env\(safe-area-inset-top, 0px\);/);
    });
  });

  describe("order and direction", () => {
    it("app-layout/source-order: has the parts in the code in the order people see them", async () => {
      const user = userEvent.setup();
      mount();
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
      // The grid places each part where the code has it, and no style moves one.
      const template = styles.match(/\.app-layout \{[^}]*grid-template:([^;]+);/)![1]!;
      expect(areas(template)).toEqual(["header", "sidebar", "footer"]);
      expect(template).toMatch(/"sidebar main aside"/);
      expect(styles).not.toMatch(/\sorder:|reading-flow|reading-order|-reverse|dense/);

      const stops: Array<string | null | undefined> = [];
      for (let stop = 0; stop < 12 && document.activeElement !== screen.getByRole("link", { name: "Terms" }); stop++) {
        await user.tab();
        stops.push(document.activeElement?.closest("[data-slot]:is(.app-layout > *)")?.getAttribute("data-slot"));
      }
      expect([...new Set(stops)]).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
    });

    it("app-layout/mirrors: places everything with logical properties, so right-to-left mirrors it", () => {
      // The safe areas are the screen's own edges, so they stay physical.
      const logical = styles.replaceAll(/safe-area-inset-(left|right)/g, "");
      expect(logical).not.toMatch(/\b(left|right)\b/);
      expect(logical).toMatch(/border-inline-start:/);
      expect(logical).toMatch(/inset-inline-start:/);
    });
  });

  describe("on the server", () => {
    const html = (props?: AppLayoutProps) => renderToString(createSSRApp({ render: frame(props) }));

    it("app-layout/no-script: has every part in the server's markup, and a skip link that goes to the main", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html();
      const link = container.querySelector<HTMLAnchorElement>('[data-slot="skip-link"]')!;
      expect([...container.querySelector(".app-layout")!.children].map((part) => part.getAttribute("data-slot"))).toEqual([
        "skip-link",
        "header",
        "sidebar",
        "main",
        "aside",
        "footer",
      ]);
      expect(link.getAttribute("href")).toMatch(/^#.+-main$/);
      // The browser's own jump moves where Tab starts from, with no tabindex to wait for.
      expect(container.querySelector(link.getAttribute("href")!)).toBe(container.querySelector("main"));
      expect(within(container).getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    });

    it("app-layout/first-paint: changes nothing in its own markup as the script loads", async () => {
      const container = document.createElement("div");
      document.body.append(container);
      container.innerHTML = await html({ scroll: "content" });
      const own = () => {
        const copy = container.querySelector(".app-layout")!.cloneNode(true) as HTMLElement;
        for (const part of copy.querySelectorAll(':scope > :is([data-slot="header"], [data-slot="sidebar"])')) {
          part.replaceChildren();
        }
        return copy.outerHTML;
      };
      const server = own();
      const app = createSSRApp({ render: frame({ scroll: "content" }) });
      app.mount(container);
      await nextTick();
      expect(own()).toBe(server);
      // The frame keeps no state and measures nothing, so it writes no style either.
      expect(container.querySelector(".app-layout")).not.toHaveAttribute("style");
      // The sidebar's column is as wide as the Sidebar the server drew, folded or not.
      expect(styles).toMatch(/"footer footer footer" auto\s*\/ auto minmax\(0, 1fr\) auto;/);
      expect(source).not.toMatch(/onMounted|ResizeObserver|localStorage|cookie|matchMedia/);
      app.unmount();
      container.remove();
    });

    it("app-layout/same-markup: renders the same markup for the same props, on the server too", async () => {
      expect(await html({ scroll: "content", asideLabel: "Details" })).toBe(await html({ scroll: "content", asideLabel: "Details" }));
      expect(await html()).toContain('data-scroll="page"');
    });
  });

  describe("for developers and agents", () => {
    it("app-layout/attributes: says what scrolls, names each part, and passes attributes to the root", () => {
      mount({ scroll: "content" }, { id: "app", class: "docs-frame", "data-testid": "frame" });
      expect(root()).toHaveAttribute("data-scroll", "content");
      expect(root()).toHaveAttribute("id", "app");
      expect(root()).toHaveClass("app-layout", "docs-frame");
      expect(screen.getByTestId("frame")).toBe(root());
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
    });

    it("app-layout/attributes: says where the footer goes, under the content unless the app asks for the frame", () => {
      const { unmount } = mount();
      expect(root()).toHaveAttribute("data-footer", "content");
      const markup = root().innerHTML;
      unmount();
      mount({ footerAnchor: "frame" });
      expect(root()).toHaveAttribute("data-footer", "frame");
      // The same parts in the same order, with no element added.
      expect(parts()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
      expect(root().innerHTML.replaceAll(/v-\d+(-\d+)*|v:[a-z0-9]+|_r_\w+_/g, "")).toBe(markup.replaceAll(/v-\d+(-\d+)*|v:[a-z0-9]+|_r_\w+_/g, ""));
    });

    it("renders no part for a slot with nothing in it", async () => {
      const shown = ref(false);
      render({
        render: () => h(AppLayout, null, { aside: () => (shown.value ? "Notes" : undefined), default: () => "Page" }),
      });
      expect(parts()).toEqual(["skip-link", "main"]);
      shown.value = true;
      await nextTick();
      expect(parts()).toEqual(["skip-link", "main", "aside"]);
    });

    it("app-layout/contrast: gives the skip link's text 4.5:1 on its background, and both focus rings 3:1 on the page", () => {
      expect(styles).toMatch(/--app-layout--skip-link--background: var\(--color--neutral\);/);
      expect(styles).toMatch(/--app-layout--skip-link--color: var\(--color--neutral-contrast\);/);
      expect(styles).toMatch(/--app-layout--focus--color: var\(--color--focus\);/);
      const background = theme("--color--neutral");
      const text = theme("--color--neutral-contrast");
      const ring = theme("--color--focus");
      for (const mode of [0, 1]) {
        expect(contrast(text[mode]!, background[mode]!)).toBeGreaterThanOrEqual(4.5);
        // The link's ring is on the page, 2px outside it, and so is the ring on a main that scrolls.
        expect(contrast(ring[mode]!, PAGE[mode]!)).toBeGreaterThanOrEqual(3);
      }
    });

    it("warns about nothing on the way", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const { unmount } = mount();
      await userEvent.click(skipLink());
      unmount();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    });
  });
});
```
:::
::

## Sources

We read all of these on December 29, 2026.

- [WAI-ARIA Authoring Practices: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for one banner, the landmarks at the top level, a name for a role that comes twice and everything in a landmark
- The HTML Standard on [`<main>`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-main-element), [`<nav>` and `<aside>`](https://html.spec.whatwg.org/multipage/sections.html) and [where `Tab` starts from](https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation-starting-point), for one `<main>`, a `<nav>` for the app's links and what a link to an ID does with no script
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), for a `<header>` and a `<footer>` that are landmarks only outside `<main>` and the sectioning elements
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), with [technique C27](https://www.w3.org/WAI/WCAG22/Techniques/css/C27), for one order in the code and on the screen
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the skip link, the rings and the end panel's line
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [technique C34](https://www.w3.org/WAI/WCAG22/Techniques/css/C34), for 320 by 256px and for nothing that stays on a short screen
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [axe's `scrollable-region-focusable`](https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable) and [WebKit's bug 277290](https://bugs.webkit.org/show_bug.cgi?id=277290), for a region that scrolls and takes focus
- [Understanding SC 2.4.1: Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html), [technique ARIA11](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA11) and [technique G1](https://www.w3.org/WAI/WCAG22/Techniques/general/G1), for the skip link, who needs it and where focus goes
- [WebAIM: "Skip Navigation" Links](https://webaim.org/techniques/skipnav/), for a link that shows with focus and is never `display: none`
- [GOV.UK: Skip link](https://design-system.service.gov.uk/components/skip-link/) and [its script](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/skip-link/skip-link.mjs), for a link outside the landmarks and a `tabindex` that goes on blur
- [WebKit's bug 185264](https://bugs.webkit.org/show_bug.cgi?id=185264), for where `Tab` starts after a link to an ID in Safari
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [technique C43](https://www.w3.org/WAI/WCAG22/Techniques/css/C43), for what a part that stays never covers
- [Vaadin: App Layout](https://vaadin.com/docs/latest/components/app-layout), for what a phone's toolbars do in each way of scrolling
- [TanStack Router: Scroll Restoration](https://tanstack.com/router/latest/docs/guide/scroll-restoration.md), for what Back and Forward restore
- [web.dev: The large, small, and dynamic viewport units](https://web.dev/blog/viewport-units) and [Chrome: Viewport resize behavior](https://developer.chrome.com/blog/viewport-resize-behavior), for `100dvh` and the on-screen keyboard
- [WebKit: Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/), for `viewport-fit=cover` and the safe areas
- [W3C: Structural markup and right-to-left text in HTML](https://www.w3.org/International/questions/qa-html-dir), for `dir` on the `<html>` element
- [Mantine: AppShell](https://mantine.dev/core/app-shell/), [Cloudscape: App layout](https://cloudscape.design/components/app-layout/), [Atlassian: Layout](https://atlassian.design/components/navigation-system/layout/usage) and [PatternFly: Page](https://www.patternfly.org/components/page/), for the parts a frame has, who adds the skip link and where a widest width goes
