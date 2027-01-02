---
title: Pagination
description: How to build a pagination that keeps keyboard users' place on the last page, tells screen reader users where they are and never moves Next.
seo:
  title: "Accessible Pagination - Guidelines"
navigation:
  title: Overview
  category: Navigation
---

Paginations take people through a long list of results a page at a time, like orders, invoices or search results, and tell them which page they're on. They look like a row of small buttons, and most of what goes wrong happens after the first press.

Think of a Next button that disappears on the last page and takes a keyboard user's place with it, a page that changes with nothing said to someone who can't see it, or a row that moves under the pointer, so the second press on Next lands on a number.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/pagination/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a pagination looks, from a current page nobody can miss to its variants, its sizes, a row that holds still and its tokens.
:::

:::card{to="/docs/components/pagination/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a pagination behaves for every person and setting, from links and names to the last page, what's announced, small screens and unknown totals.
:::

:::card{to="/docs/components/pagination/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Pagination, with one typed API for links and buttons, a page you can bind, and every word open to translation.
:::

:::card{to="/docs/components/pagination/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a pagination, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Pagination from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can press the pages and tab through the controls as you read.

Inkline's Pagination has the standard's names for its props and its event, and the same defaults. The slot for items of your own is on its headless version, `IPaginationBase`.

Its look comes from recipes in Inkline's theme, and not from our reference implementation's variables. [Tokens](/docs/components/pagination/ui#tokens) says what that changes.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Pagination with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/pagination/ax#deterministic).

A Pagination is for a long list that people search, compare or come back to. For browsing with no goal, a "Load more" button works better. [Which one to use](/docs/components/pagination/ux#which-one-to-use) has the whole list.

The playground shows React when you pick Astro. The other examples stay on the page they start on there, since Inkline's Astro preview runs no client code.

::inkline-example{example="pagination/PaginationPlayground" title="Pagination playground" controls :height="420"}
::

| Aspect    | Pagination                                                                              |
| --------- | --------------------------------------------------------------------------------------- |
| Element   | `<nav>`, with a `<ul>` of links or buttons in it                                        |
| Role      | `navigation`                                                                            |
| Name      | `label`, which is "Pagination" until you change it. Each page is named "Page 3"         |
| Keyboard  | `Tab` through the controls, `Enter` to go to a page, and `Space` too when it's a button |
| States    | The current page, and Previous or Next disabled at the ends                             |
| Variants  | `solid`, `outline`, `soft`, `subtle`, `ghost` and `link`                                |
| Colors    | `neutral`, `light` and `dark`                                                           |
| Sizes     | `sm`, `md` and `lg`                                                                     |
| Parts     | The list, its items, the arrows and the ellipses                                        |
| Announces | "Page 4", after someone asks for that page and it changes in place                      |
| WCAG 2.2  | 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.4, 2.4.7, 2.4.13, 2.5.3, 2.5.5, 2.5.8, 4.1.2 and 4.1.3 |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A pagination meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Pagination, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like scrolling to the new results, so they're the ones to check when you review a screen.

**Both** rules need the two to work together, and there are two. The Pagination renders links when you give it an `href`, and Next works for as long as your `hasNext` says there's more.

The basis says where a rule comes from. We follow **WCAG** 2.2, and 14 of the rules rest on it and name the success criteria behind them. Two go up to level AAA: the focus ring's thickness and the size of a touch target.

Others come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like an ellipsis that never stands for a single page.

A rule that asks for more than its criterion says **beyond** in its basis. There are two, and one is `pagination/visible-words`. WCAG accepts an arrow with a hidden name, and we also want words that everyone can see.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/pagination/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/pagination/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/pagination/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/pagination/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It's built from three files of the [Button](/docs/components/button#reference-implementation)'s reference implementation, `Button.vue`, `announce.ts` and `tokens.css`, along with the [Link](/docs/components/link#reference-implementation)'s `Link.vue`, so copy those too.

The tests are in `Pagination.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Pagination.vue]
<script setup lang="ts">
import { computed, watch } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import "./pagination.css";
import PaginationButton from "./PaginationButton.vue";
import PaginationLink from "./PaginationLink.vue";
import { fillPage, paginationRange, wholeNumber } from "./range";

export interface PaginationProps {
  /** How many pages there are. Leave it out when nobody knows, and set `hasNext`. */
  pages?: number;
  /** Whether there's a page after this one. Read only when `pages` is left out. */
  hasNext?: boolean;
  /** Makes every page a link, where `{page}` stands for its number, like "/orders?page={page}". */
  href?: string;
  /** How many pages show on each side of the current one. */
  siblings?: number;
  /** Names the landmark. */
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** Names each page, where `{page}` stands for its number. */
  pageLabel?: string;
  /** Announced after a change in place, with `{page}` and `{pages}` filled in. An empty string announces nothing. */
  changedLabel?: string;
  /** `neutral` follows the color mode. `light` and `dark` are for a surface that's always light or always dark. */
  color?: "neutral" | "light" | "dark";
  variant?: "solid" | "outline" | "soft" | "subtle" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
}

const {
  pages,
  hasNext = false,
  href,
  siblings = 1,
  label = "Pagination",
  previousLabel = "Previous",
  nextLabel = "Next",
  pageLabel = "Page {page}",
  changedLabel = "Page {page}",
  color = "neutral",
  variant = "ghost",
  size = "md",
} = defineProps<PaginationProps>();

/** The current page. It works with or without a binding. */
const page = defineModel<number>("page", { default: 1 });

defineSlots<{
  /** The items of the list, when you draw your own from the two item parts. */
  default?: () => unknown;
}>();

// A list that's still loading can have 0 pages, and a filter can leave the page past the last one.
const last = computed(() => (pages === undefined ? undefined : wholeNumber(pages, 1)));
const current = computed(() => Math.min(wholeNumber(page.value, 1), last.value ?? Number.POSITIVE_INFINITY));

const items = computed(() => [
  {
    key: "previous",
    kind: "previous" as const,
    page: current.value - 1,
    label: previousLabel,
    disabled: current.value === 1,
  },
  ...paginationRange(current.value, last.value, wholeNumber(siblings, 0)).map((entry) => ({
    ...entry,
    label: String(entry.page),
    ariaLabel: fillPage(pageLabel, entry.page, last.value),
    current: entry.page === current.value,
  })),
  {
    key: "next",
    kind: "next" as const,
    page: current.value + 1,
    label: nextLabel,
    disabled: last.value === undefined ? !hasNext : current.value === last.value,
  },
]);

// The page someone asked for with a press, until the page changes. Focus can't tell us that, since
// Safari doesn't focus a button when it's clicked.
let asked: number | undefined;

// It runs before a router's own listener on the root, which may change the page at once. It waits for
// the click to get here, though. In the capture phase, a press that reaches the last page would
// disable Next first, and the Button would then stop the click before your listeners hear it.
function onPress(event: MouseEvent) {
  const control = (event.target as Element).closest<HTMLElement>("a[data-page], button[data-page]");
  if (!control || control.getAttribute("aria-disabled") === "true") {
    return;
  }
  const isLink = control.tagName === "A";
  // These open the link somewhere else, like a new tab, so this page stays as it is.
  if (isLink && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
    return;
  }
  asked = Number(control.dataset.page);
  // A link's new address changes the page, so only a button does it here.
  if (!isLink) {
    page.value = asked;
  }
}

watch(current, (next) => {
  if (next === asked && changedLabel) {
    announce(fillPage(changedLabel, next, last.value));
  }
  // A filter that goes back to page 1 has its own result to announce, so it says nothing here.
  asked = undefined;
});
</script>

<template>
  <!-- The announcer's region has to be in the page before it's needed, and either of these comes before a press. -->
  <nav
    class="pagination"
    :aria-label="label"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    @click="onPress"
    @focusin="prepareAnnouncer"
    @pointerdown="prepareAnnouncer"
  >
    <!-- Safari drops the list from the accessibility tree once its bullets are gone, unless it has the role. -->
    <ul data-slot="list" role="list">
      <slot>
        <template v-for="{ key, ...item } in items" :key="key">
          <li v-if="item.kind === 'gap'" data-slot="item" aria-hidden="true">
            <span data-slot="ellipsis">…</span>
          </li>
          <li v-else data-slot="item">
            <PaginationButton v-if="href === undefined" v-bind="item" :kind="item.kind" />
            <PaginationLink v-else v-bind="item" :kind="item.kind" :href="fillPage(href, item.page, last)" />
          </li>
        </template>
      </slot>
    </ul>
  </nav>
</template>
```

```vue [PaginationLink.vue]
<script setup lang="ts">
import Link from "../link/Link.vue";
import type { PaginationItemProps } from "./PaginationButton.vue";

export interface PaginationLinkProps extends PaginationItemProps {
  /** The page's address. */
  href: string;
}

const { kind, page, label, ariaLabel, href, current = false, disabled = false } = defineProps<PaginationLinkProps>();
</script>

<template>
  <!-- A disabled link has no href, which is how HTML turns one off. The role and the tabindex keep
       it a link that can hold focus, so people who follow Next to the last page don't lose their place. -->
  <Link
    variant="standalone"
    color="neutral"
    :href="disabled ? undefined : href"
    :role="disabled ? 'link' : undefined"
    :tabindex="disabled ? 0 : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :label="label"
    :aria-label="ariaLabel"
    :aria-current="current ? 'page' : undefined"
    :data-kind="kind"
    :data-page="page"
  >
    <template v-if="kind === 'previous'" #leading>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m10 4-4 4 4 4" /></svg>
    </template>
    <template v-if="kind === 'next'" #trailing>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>
    </template>
  </Link>
</template>
```

```vue [PaginationButton.vue]
<script setup lang="ts">
import Button from "../button/Button.vue";

export interface PaginationItemProps {
  kind: "page" | "previous" | "next";
  /** The page a press goes to. */
  page: number;
  /** What people see: a page's number, or the words of Previous and Next. */
  label: string;
  /** The whole name, like "Page 3", when the label alone doesn't say enough. */
  ariaLabel?: string;
  /** Marks the current page, which can still be pressed. */
  current?: boolean;
  /** Stays in place and keeps its focus, and does nothing. */
  disabled?: boolean;
}

const { kind, page, label, ariaLabel, current = false, disabled = false } = defineProps<PaginationItemProps>();
</script>

<template>
  <!-- Focusable when disabled: people who press Next until the last page still have their focus on it. -->
  <Button
    variant="ghost"
    :disabled="disabled"
    focusable-when-disabled
    :label="label"
    :aria-label="ariaLabel"
    :aria-current="current ? 'page' : undefined"
    :data-kind="kind"
    :data-page="page"
  >
    <template v-if="kind === 'previous'" #leading>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m10 4-4 4 4 4" /></svg>
    </template>
    <template v-if="kind === 'next'" #trailing>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>
    </template>
  </Button>
</template>
```

```ts [range.ts]
export interface PaginationEntry {
  /** The same for a page wherever it shows, so its element stays, and keeps its focus, as the row changes. */
  key: string;
  /** A page, or a gap that stands for the ones left out. */
  kind: "page" | "gap";
  page: number;
}

/** A whole number that's never under `least`, whatever comes in, like the `Infinity` of a total divided by 0. */
export function wholeNumber(value: number, least: number): number {
  return Number.isFinite(value) ? Math.max(least, Math.floor(value)) : least;
}

/** `template` with its `{page}` and `{pages}` filled in. */
export function fillPage(template: string, page: number, pages?: number): string {
  return template.replaceAll("{page}", String(page)).replaceAll("{pages}", String(pages ?? ""));
}

const run = (from: number, to: number): Array<PaginationEntry> =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ key: `page-${from + index}`, kind: "page", page: from + index }));
const gap = (side: "start" | "end"): PaginationEntry => ({ key: `gap-${side}`, kind: "gap", page: 0 });

/**
 * The pages to show: the first, the last, the current one and its siblings, with a gap for the rest.
 * With a total, there are as many entries on every page, so Next stays where it is. A gap always
 * stands for two pages or more, since a single page would take the same room.
 */
export function paginationRange(page: number, pages: number | undefined, siblings: number): Array<PaginationEntry> {
  const gapBefore = page - siblings > 3;
  if (pages === undefined) {
    return gapBefore ? [...run(1, 1), gap("start"), ...run(page - siblings, page)] : run(1, page);
  }
  // An end with no gap shows this many pages: the first or last, the two a gap would hide, and the
  // current one with its siblings.
  const edge = siblings * 2 + 3;
  if (pages <= edge + 2) {
    return run(1, pages);
  }
  if (!gapBefore) {
    return [...run(1, edge), gap("end"), ...run(pages, pages)];
  }
  if (page + siblings >= pages - 2) {
    return [...run(1, 1), gap("start"), ...run(pages - edge + 1, pages)];
  }
  return [...run(1, 1), gap("start"), ...run(page - siblings, page + siblings), gap("end"), ...run(pages, pages)];
}
```

```css [pagination.css]
/* What the Pagination draws. The root sets every variable, so one class on it restyles the row.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .pagination {
    --pagination--gap: 0.25rem;
    /* The height of every item, and the least width of a page and an ellipsis. */
    --pagination--item--size: 2.5rem;
    --pagination--item--padding: 0.75rem;
    --pagination--item--gap: 0.375rem;
    --pagination--item--radius: 0.5rem;
    --pagination--item--font-size: 0.875rem;
    --pagination--item--color: var(--color--neutral-text);
    --pagination--item--background: transparent;
    --pagination--item--border-color: transparent;
    /* The current page: the text's color as its fill, and the color behind the text as its text. */
    --pagination--current--color: var(--color--neutral-contrast);
    --pagination--current--background: var(--color--neutral-text);
    --pagination--current--border-color: transparent;
    --pagination--icon--size: 1rem;

    color: var(--color--neutral-text);
    font-size: var(--pagination--item--font-size);
    line-height: 1.25;
    /* Every digit is as wide as the next, so a page is as wide as any other with as many digits. */
    font-variant-numeric: tabular-nums;
  }
  /* The theme's tokens use light-dark(), so a surface that's always light, or always dark, picks its side. */
  .pagination[data-color="light"] {
    color-scheme: light;
  }
  .pagination[data-color="dark"] {
    color-scheme: dark;
  }

  .pagination[data-size="sm"] {
    --pagination--item--size: 2rem;
    --pagination--item--padding: 0.5rem;
    --pagination--item--gap: 0.25rem;
    --pagination--item--radius: 0.375rem;
    --pagination--item--font-size: 0.75rem;
    --pagination--icon--size: 0.875rem;
  }
  .pagination[data-size="lg"] {
    --pagination--item--size: 3rem;
    --pagination--item--padding: 1rem;
    --pagination--item--gap: 0.5rem;
    --pagination--item--font-size: 1rem;
    --pagination--icon--size: 1.25rem;
  }

  .pagination[data-variant="solid"] {
    --pagination--item--color: var(--color--neutral-contrast);
    --pagination--item--background: var(--color--neutral);
    --pagination--current--color: var(--color--neutral);
    --pagination--current--background: var(--color--neutral-contrast);
    /* The fill is the page's own color here, so the border gives it its shape. */
    --pagination--current--border-color: var(--color--neutral);
  }
  .pagination[data-variant="outline"] {
    --pagination--item--border-color: color-mix(in srgb, var(--color--neutral-text) 40%, transparent);
  }
  .pagination:is([data-variant="soft"], [data-variant="subtle"]) {
    --pagination--item--background: color-mix(in srgb, var(--color--neutral) 12%, transparent);
  }
  .pagination[data-variant="subtle"] {
    --pagination--item--border-color: color-mix(in srgb, var(--color--neutral-text) 25%, transparent);
  }

  /* It wraps, in its own order, and drops nothing on a small screen. */
  .pagination > [data-slot="list"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--pagination--gap);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pagination [data-slot="item"] {
    display: flex;
    max-width: 100%;
    margin: 0;
    padding: 0;
  }

  /* The Link and the Button share this look. Both attributes are here to outrank their own styles,
     which are in this layer too. */
  .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page] {
    --link--gap: 0px;
    --link--icon--size: var(--pagination--icon--size);
    --button--icon--size: var(--pagination--icon--size);
    /* The state layer lays the text's color over the background. */
    --pagination--state: 0%;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--pagination--item--gap);
    box-sizing: border-box;
    min-width: var(--pagination--item--size);
    min-height: var(--pagination--item--size);
    padding: 0.125rem 0.25rem;
    /* Transparent until a variant colors it. Forced colors mode draws it either way. */
    border: 1px solid var(--pagination--item--border-color);
    border-radius: var(--pagination--item--radius);
    background-color: var(--pagination--item--background);
    background-image: linear-gradient(color-mix(in srgb, currentColor var(--pagination--state), transparent) 0 0);
    color: var(--pagination--item--color);
    font: inherit;
    font-weight: 500;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
  }
  .pagination [data-slot="list"] > [data-slot="item"] > :is([data-kind="previous"], [data-kind="next"])[data-page] {
    padding-inline: var(--pagination--item--padding);
  }
  .pagination[data-variant="link"] [data-slot="list"] > [data-slot="item"] > [data-kind][data-page] {
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  .pagination [data-slot="item"] > * > :is([data-slot="leading"], [data-slot="trailing"]) {
    display: inline-flex;
    flex-shrink: 0;
  }
  .pagination [data-slot="icon"] {
    flex-shrink: 0;
    width: var(--pagination--icon--size);
    height: var(--pagination--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .pagination [data-slot="icon"]:dir(rtl) {
    scale: -1 1;
  }
  .pagination [data-slot="ellipsis"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--pagination--item--size);
    min-height: var(--pagination--item--size);
  }

  /* States. Each one reads the attribute that exposes it. */
  @media (hover: hover) {
    .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page]:hover {
      --pagination--state: 8%;
    }
  }
  .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page]:active {
    --pagination--state: 12%;
  }
  .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  /* After hover, so the current page keeps its fill under the pointer. */
  .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page][aria-current="page"] {
    --pagination--state: 0%;

    border-color: var(--pagination--current--border-color);
    background-color: var(--pagination--current--background);
    color: var(--pagination--current--color);
    text-decoration: none;
  }
  /* It still takes the pointer. A click that passed through it would land on the page, and take focus away. */
  .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page][aria-disabled="true"] {
    --pagination--state: 0%;

    opacity: 0.5;
    cursor: not-allowed;
  }

  /* On touch screens, every item is at least 44 × 44px. The ellipsis grows with the controls, or
     Next would move whenever a page takes its place. */
  @media (any-pointer: coarse) {
    .pagination [data-slot="list"] > [data-slot="item"] > :is([data-kind][data-page], [data-slot="ellipsis"]) {
      min-width: max(2.75rem, var(--pagination--item--size));
      min-height: max(2.75rem, var(--pagination--item--size));
    }
  }

  /* Forced colors mode drops every background, and draws every border. */
  @media (forced-colors: active) {
    .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page]:focus-visible {
      outline-color: Highlight;
    }
    .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page][aria-current="page"] {
      /* We set a system color pair ourselves, so opt out, or the browser puts a
         Canvas backplate behind the number. */
      forced-color-adjust: none;
      border-color: Highlight;
      background-color: Highlight;
      color: HighlightText;
    }
    .pagination [data-slot="list"] > [data-slot="item"] > [data-kind][data-page][aria-disabled="true"] {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
  }
}
```

```ts [Pagination.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Pagination from "./Pagination.vue";
import PaginationButton from "./PaginationButton.vue";
import PaginationLink from "./PaginationLink.vue";

const HREF = "/orders?page={page}";

const nav = () => document.querySelector("nav")!;
const control = (name: string) => screen.getByRole("button", { name });
const next = () => nav().querySelector<HTMLElement>('[data-kind="next"]')!;
const previous = () => nav().querySelector<HTMLElement>('[data-kind="previous"]')!;
const currentPages = () => [...nav().querySelectorAll("[aria-current]")].map((el) => el.textContent!.trim());
// The row as people see it, without Previous and Next.
const row = () =>
  [...nav().querySelectorAll("li")]
    .slice(1, -1)
    .map((item) => item.textContent!.trim())
    .join(" ");
// jsdom has no layout, but it keeps every message the announcer adds, for 5 seconds.
const said = () => [...document.querySelectorAll('[role="status"] > *')].map((message) => message.textContent);

// The window hears a click last. jsdom can't navigate, so a click on a link is cancelled there.
const stay = (event: MouseEvent) => event.preventDefault();

beforeEach(() => {
  window.addEventListener("click", stay);
  document.querySelector('[role="status"]')?.remove();
});
afterEach(() => {
  window.removeEventListener("click", stay);
  vi.useRealTimers();
});

// A Pagination of links behind a router, which answers after `delay` milliseconds.
function renderRouted(delay = 0, props: Record<string, unknown> = {}) {
  const page = ref(1);
  const visited: Array<string> = [];
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    visited.push(link.getAttribute("href")!);
    // Read now, since the control can point at another page by the time the router answers.
    const target = Number(link.getAttribute("data-page"));
    const go = () => (page.value = target);
    if (delay) {
      setTimeout(go, delay);
    } else {
      go();
    }
  };
  render({ render: () => h(Pagination, { pages: 3, href: HREF, page: page.value, onClick, ...props }) });
  return { page, visited };
}

describe("Pagination", () => {
  it.each([
    [1, "1 2 3 4 5 … 10"],
    [4, "1 2 3 4 5 … 10"],
    [5, "1 … 4 5 6 … 10"],
    [6, "1 … 5 6 7 … 10"],
    [7, "1 … 6 7 8 9 10"],
    [10, "1 … 6 7 8 9 10"],
  ])("pagination/first-and-last: page %d of 10 shows %s", (page, shown) => {
    render(Pagination, { props: { page, pages: 10 } });

    expect(row()).toBe(shown);
    expect(currentPages()).toEqual([String(page)]);
  });

  // Every total up to 14, with every number of siblings up to 3. Each is a test of its own, since
  // one test that renders them all can pass its time limit on a busy machine.
  const rows = [0, 1, 2, 3].flatMap((siblings) =>
    Array.from({ length: 14 }, (_, index) => ({ pages: index + 1, siblings })),
  );
  const everyPage = (pages: number, siblings: number, check: (page: number) => void) => {
    for (let page = 1; page <= pages; page++) {
      const { unmount } = render(Pagination, { props: { page, pages, siblings } });
      check(page);
      unmount();
    }
  };

  it.each(rows)(
    "pagination/steady-row: shows 2 × siblings + 5 entries, or every page when there are fewer ($pages pages, $siblings siblings)",
    ({ pages, siblings }) => {
      everyPage(pages, siblings, (page) => {
        expect(row().split(" "), `page ${page} of ${pages}, ${siblings} siblings`).toHaveLength(
          Math.min(pages, siblings * 2 + 5),
        );
      });
    },
  );

  it.each(rows)(
    "pagination/honest-ellipsis: an ellipsis stands for two pages or more ($pages pages, $siblings siblings)",
    ({ pages, siblings }) => {
      everyPage(pages, siblings, (page) => {
        const shown = row().split(" ");
        shown.forEach((entry, index) => {
          if (entry === "…") {
            const hidden = Number(shown[index + 1]) - Number(shown[index - 1]) - 1;
            expect(hidden, `page ${page} of ${pages}, ${siblings} siblings`).toBeGreaterThanOrEqual(2);
          }
        });
      });
    },
  );

  it("pagination/links-navigate: renders links with an href, and buttons without one", () => {
    const { unmount } = render(Pagination, { props: { page: 2, pages: 3, href: HREF } });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/orders?page=1",
      "/orders?page=1",
      "/orders?page=2",
      "/orders?page=3",
      "/orders?page=3",
    ]);
    unmount();

    render(Pagination, { props: { page: 2, pages: 3 } });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(5);
    // It never submits a form it's in.
    screen.getAllByRole("button").forEach((button) => expect(button).toHaveAttribute("type", "button"));
  });

  it("pagination/links-navigate: a link leaves the page to its address, and lets the click through", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const followed = vi.fn<(prevented: boolean) => void>();
    render(Pagination, {
      props: { pages: 3, href: HREF, "onUpdate:page": onUpdate },
      attrs: { onClick: (event: MouseEvent) => followed(event.defaultPrevented) },
    });

    await user.click(next());
    expect(followed.mock.calls).toEqual([[false]]);
    expect(onUpdate).not.toHaveBeenCalled();
    expect(currentPages()).toEqual(["1"]);
  });

  it.each([
    ["buttons", undefined],
    ["links", HREF],
  ])("pagination/keyboard: Tab reaches the %s in the order they're shown", async (_, href) => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10, href } });

    const reached: Array<string> = [];
    for (let index = 0; index < 8; index++) {
      await user.tab();
      reached.push(document.activeElement!.textContent!.trim());
    }
    expect(reached).toEqual(["Previous", "1", "2", "3", "4", "5", "10", "Next"]);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("pagination/keyboard: Enter and Space change the page", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10 } });

    next().focus();
    await user.keyboard("{Enter}");
    expect(currentPages()).toEqual(["2"]);
    await user.keyboard(" ");
    expect(currentPages()).toEqual(["3"]);
  });

  it("pagination/landmark: is a navigation landmark, named Pagination or what you call it", async () => {
    const { rerender } = render(Pagination, { props: { pages: 3 } });
    expect(screen.getByRole("navigation", { name: "Pagination" }).tagName).toBe("NAV");

    await rerender({ label: "Orders" });
    expect(screen.getByRole("navigation", { name: "Orders" })).toBeInTheDocument();
  });

  it("pagination/list: keeps every control in one list, whose role survives without bullets", () => {
    render(Pagination, { props: { page: 5, pages: 10 } });

    const list = within(nav()).getByRole("list");
    expect(list).toHaveAttribute("role", "list");
    // Seven controls are heard, and the two ellipses aren't.
    expect(within(list).getAllByRole("listitem")).toHaveLength(7);
    within(nav())
      .getAllByRole("button")
      .forEach((button) => expect(button.parentElement!.parentElement).toBe(list));
  });

  it.each([
    ["button", undefined],
    ["link", HREF],
  ] as const)("pagination/page-names: names each %s after its page, with the number people see", (role, href) => {
    render(Pagination, { props: { pages: 3, href } });

    for (const number of ["1", "2", "3"]) {
      expect(screen.getByRole(role, { name: `Page ${number}` })).toHaveTextContent(new RegExp(`^${number}$`));
    }
  });

  it("pagination/visible-words: Previous and Next are named by the words they show", () => {
    render(Pagination, { props: { page: 2, pages: 3 } });

    for (const name of ["Previous", "Next"]) {
      expect(control(name)).toHaveTextContent(new RegExp(`^${name}$`));
      expect(control(name)).not.toHaveAttribute("aria-label");
    }
  });

  it("pagination/decorative-icons: hides the arrows and the ellipses", () => {
    render(Pagination, { props: { page: 5, pages: 10 } });

    const icons = nav().querySelectorAll("svg");
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => expect(icon).toHaveAttribute("aria-hidden", "true"));
    const ellipses = nav().querySelectorAll('[data-slot="ellipsis"]');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((ellipsis) => expect(ellipsis.closest("li")).toHaveAttribute("aria-hidden", "true"));
  });

  it.each([
    ["button", undefined],
    ["link", HREF],
  ])("pagination/aria-current: marks one page, a %s that still works", (_, href) => {
    render(Pagination, { props: { page: 2, pages: 3, href } });

    const marked = nav().querySelectorAll("[aria-current]");
    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveAttribute("aria-current", "page");
    expect(marked[0]).toHaveAccessibleName("Page 2");
    expect(marked[0]).not.toHaveAttribute("aria-disabled");
    expect(marked[0]!.getAttribute("href")).toBe(href ? "/orders?page=2" : null);
  });

  it("pagination/ends-keep-focus: Next and Previous keep their focus at the ends, and do nothing there", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { pages: 3, "onUpdate:page": onUpdate } });

    for (const [end, updates] of [[next(), [2, 3]], [previous(), [2, 1]]] as const) {
      onUpdate.mockClear();
      end.focus();
      await user.keyboard("{Enter}{Enter}");
      expect(end).toHaveFocus();
      expect(end).toHaveAttribute("aria-disabled", "true");
      expect(end).not.toBeDisabled();

      await user.keyboard("{Enter}");
      await user.click(end);
      expect(end).toHaveFocus();
      expect(onUpdate.mock.calls.flat()).toEqual(updates);
    }
  });

  it("pagination/ends-keep-focus: a link at the end has no address, and is still a link that holds focus", async () => {
    const user = userEvent.setup();
    const { visited } = renderRouted();

    const link = next();
    link.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(next()).toBe(link);
    expect(link).toHaveFocus();
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("aria-disabled", "true");

    await user.keyboard("{Enter}");
    await user.click(link);
    expect(visited).toEqual(["/orders?page=2", "/orders?page=3"]);

    // On the way back it's an ordinary link again.
    await user.click(previous());
    expect(link).toHaveAttribute("href", "/orders?page=3");
    expect(link).not.toHaveAttribute("role");
    expect(link).not.toHaveAttribute("tabindex");
  });

  it("pagination/focus-stays: a page that's pressed keeps its focus, wherever the row puts it", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10 } });

    for (const page of ["5", "6", "7", "10", "6", "5", "4", "1"]) {
      const button = control(`Page ${page}`);
      button.focus();
      await user.keyboard("{Enter}");
      expect(control(`Page ${page}`)).toBe(button);
      expect(button).toHaveFocus();
      expect(currentPages()).toEqual([page]);
    }
  });

  it("pagination/announces-page: says the page once, when someone presses a control", async () => {
    vi.useFakeTimers();
    render(Pagination, { props: { pages: 10 } });

    // Nothing has focus, as in Safari, which doesn't focus a button that's clicked.
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);
    await fireEvent.click(next());
    expect(document.body).toHaveFocus();
    expect(said()).toEqual(["Page 2"]);

    await fireEvent.click(control("Page 5"));
    expect(said()).toEqual(["Page 2", "Page 5"]);
    // The current page is where they already are.
    await fireEvent.click(control("Page 5"));
    expect(said()).toEqual(["Page 2", "Page 5"]);
  });

  it("pagination/announces-page: prepares the live region before a press, by keyboard too", () => {
    render(Pagination, { props: { pages: 10, href: HREF } });
    expect(document.querySelector('[role="status"]')).toBeNull();

    next().focus();
    expect(document.querySelector('[role="status"]')).toBeEmptyDOMElement();
  });

  it("pagination/announces-page: says nothing when the page changes from outside", async () => {
    const { rerender } = render(Pagination, { props: { page: 4, pages: 10 } });
    next().focus();

    await rerender({ page: 1 });
    // A shorter list moves the current page too.
    await rerender({ page: 10 });
    await rerender({ pages: 3 });
    expect(currentPages()).toEqual(["3"]);
    expect(said()).toEqual([]);
  });

  it("pagination/announces-page: forgets a press once the page goes somewhere else", async () => {
    vi.useFakeTimers();
    const { page } = renderRouted(300);
    await fireEvent.focusIn(next());
    vi.advanceTimersByTime(200);

    // Page 2 is asked for, and a filter goes to page 3 before the router answers.
    await fireEvent.click(next());
    page.value = 3;
    await nextTick();
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual([]);
  });

  it.each([0, 300])("pagination/announces-page: works for links behind a router that takes %dms", async (delay) => {
    vi.useFakeTimers();
    renderRouted(delay);
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);

    await fireEvent.click(next());
    vi.advanceTimersByTime(delay);
    await nextTick();
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual(["Page 2"]);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "pagination/announces-page: a link pressed with %s opens elsewhere, so it asks for nothing here",
    async (modifier) => {
      const { page } = renderRouted();
      next().focus();
      await fireEvent.click(next(), { [modifier]: true });
      page.value = 2;
      await nextTick();
      expect(said()).toEqual([]);
    },
  );

  it("pagination/announces-page: a button works with a modifier key, and says so", async () => {
    vi.useFakeTimers();
    render(Pagination, { props: { pages: 10 } });
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);

    await fireEvent.click(next(), { ctrlKey: true });
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual(["Page 2"]);
  });

  it("pagination/announces-page: a press on a disabled control asks for nothing", async () => {
    const { rerender } = render(Pagination, { props: { page: 3, pages: 3 } });
    next().focus();
    await fireEvent.click(next());
    await rerender({ page: 4, pages: 5 });
    expect(currentPages()).toEqual(["4"]);
    expect(said()).toEqual([]);
  });

  it("pagination/unknown-total: shows no last page, and Next follows hasNext", async () => {
    const user = userEvent.setup();
    const { rerender } = render(Pagination, { props: { hasNext: true } });

    const rows = [row()];
    for (let page = 2; page <= 6; page++) {
      await user.click(next());
      rows.push(row());
    }
    expect(rows).toEqual(["1", "1 2", "1 2 3", "1 2 3 4", "1 … 4 5", "1 … 5 6"]);

    await rerender({ hasNext: false });
    expect(next()).toHaveAttribute("aria-disabled", "true");
    await user.click(next());
    expect(currentPages()).toEqual(["6"]);

    // With a total, hasNext isn't read.
    await rerender({ hasNext: true, pages: 6 });
    expect(next()).toHaveAttribute("aria-disabled", "true");
  });

  it("pagination/works-without-scripts: the server renders every address", async () => {
    const html = await renderToString(createSSRApp({ render: () => h(Pagination, { page: 2, pages: 3, href: HREF }) }));
    const page = document.createElement("div");
    page.innerHTML = html;

    expect([...page.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
      "/orders?page=1",
      "/orders?page=1",
      "/orders?page=2",
      "/orders?page=3",
      "/orders?page=3",
    ]);
    expect(page.querySelector("[aria-current]")).toHaveTextContent("2");
  });

  it("pagination/translatable: replaces every word it shows or announces", async () => {
    vi.useFakeTimers();
    render(Pagination, {
      props: {
        pages: 3,
        label: "Seitennavigation",
        previousLabel: "Zurück",
        nextLabel: "Weiter",
        pageLabel: "Seite {page}",
        changedLabel: "Seite {page} von {pages}",
      },
    });
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);
    await fireEvent.click(control("Weiter"));

    expect(screen.getByRole("navigation", { name: "Seitennavigation" })).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label") ?? button.textContent)).toEqual([
      "Zurück",
      "Seite 1",
      "Seite 2",
      "Seite 3",
      "Weiter",
    ]);
    expect(said()).toEqual(["Seite 2 von 3"]);
  });

  it("pagination/translatable: fills in a placeholder everywhere it's used", () => {
    render(Pagination, { props: { pages: 3, pageLabel: "Page {page} ({page} of {pages})" } });
    expect(control("Page 2 (2 of 3)")).toBeInTheDocument();
  });

  it("pagination/translatable: announces nothing with an empty changedLabel", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 3, changedLabel: "" } });

    await user.click(next());
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual([]);
  });

  it("pagination/controllable: follows a binding both ways, and works without one", async () => {
    const user = userEvent.setup();
    const page = ref(3);
    render({
      render: () => h(Pagination, { pages: 10, page: page.value, "onUpdate:page": (value: number) => (page.value = value) }),
    });

    expect(currentPages()).toEqual(["3"]);
    await user.click(next());
    expect(page.value).toBe(4);
    page.value = 9;
    await nextTick();
    expect(currentPages()).toEqual(["9"]);
  });

  it("pagination/controllable: stays where it is when the page outside doesn't follow", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 3, pages: 10, "onUpdate:page": onUpdate } });

    await user.click(next());
    expect(onUpdate.mock.calls).toEqual([[4]]);
    expect(currentPages()).toEqual(["3"]);
    expect(said()).toEqual([]);
  });

  it.each([
    { page: 0, pages: 10, siblings: 1, current: "1", shown: "1 2 3 4 5 … 10" },
    { page: -3, pages: 10, siblings: 1, current: "1", shown: "1 2 3 4 5 … 10" },
    { page: 99, pages: 10, siblings: 1, current: "10", shown: "1 … 6 7 8 9 10" },
    { page: 2.7, pages: 3.9, siblings: 1, current: "2", shown: "1 2 3" },
    { page: Number.NaN, pages: 3, siblings: 1, current: "1", shown: "1 2 3" },
    // A list that's still loading, and a total divided by a page size of 0.
    { page: 1, pages: 0, siblings: 1, current: "1", shown: "1" },
    { page: 4, pages: -1, siblings: 1, current: "1", shown: "1" },
    { page: 1, pages: Number.POSITIVE_INFINITY, siblings: 1, current: "1", shown: "1" },
    { page: 5, pages: 10, siblings: -2, current: "5", shown: "1 … 5 … 10" },
    { page: 5, pages: 10, siblings: 1.9, current: "5", shown: "1 … 4 5 6 … 10" },
    { page: 5, pages: 10, siblings: 1000, current: "5", shown: "1 2 3 4 5 6 7 8 9 10" },
  ])("pagination/safe-page: page $page of $pages with $siblings siblings is page $current", ({ current, shown, ...props }) => {
    render(Pagination, { props });

    expect(currentPages()).toEqual([current]);
    expect(row()).toBe(shown);
  });

  it("pagination/safe-page: starts from the page it shows, and Next stops with it", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 99, pages: 10, "onUpdate:page": onUpdate } });

    expect(next()).toHaveAttribute("aria-disabled", "true");
    await user.click(previous());
    expect(onUpdate.mock.calls).toEqual([[9]]);
  });

  it("pagination/root-attributes: puts attributes, a class, listeners and refs on the root", async () => {
    const user = userEvent.setup();
    const pagination = ref<{ $el: HTMLElement }>();
    const onClick = vi.fn();
    render({
      render: () => h(Pagination, { ref: pagination, id: "orders", class: "brand", pages: 3, onClick }),
    });

    expect(nav()).toHaveAttribute("id", "orders");
    expect(nav()).toHaveClass("pagination", "brand");
    expect(pagination.value?.$el).toBe(nav());
    await user.click(next());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  // A browser renders between two listeners of a real click, so changing the page any sooner would
  // disable Next before the click that reaches the last page gets to it.
  it("pagination/root-attributes: leaves the page alone until the click reaches the root", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 2, pages: 3, "onUpdate:page": onUpdate } });
    const updatesBefore: Array<number> = [];
    next().addEventListener("click", () => updatesBefore.push(onUpdate.mock.calls.length));

    await user.click(next());
    expect(updatesBefore).toEqual([0]);
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(3);
  });

  it("pagination/root-attributes: ignores a data-page that isn't one of its controls", async () => {
    const onUpdate = vi.fn();
    render({
      render: () => h("main", { "data-page": "orders" }, h(Pagination, { page: 5, pages: 10, "onUpdate:page": onUpdate })),
    });

    await fireEvent.click(nav().querySelector('[data-slot="ellipsis"]')!);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("pagination/controllable: works with items of your own in the default slot", async () => {
    const user = userEvent.setup();
    render({
      render: () =>
        h(Pagination, { pages: 2, label: "Orders" }, () => [
          h("li", { "data-slot": "item" }, h(PaginationButton, { kind: "page", page: 2, label: "2", ariaLabel: "Page 2" })),
          h("li", { "data-slot": "item" }, h(PaginationLink, { kind: "next", page: 3, label: "More", href: "/more" })),
        ]),
    });

    expect(nav().querySelectorAll("li")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "More" })).toHaveAttribute("href", "/more");
    await user.click(control("Page 2"));
    await vi.waitFor(() => expect(said()).toEqual(["Page 2"]));
  });

  it("pagination/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const options = { props: { page: 5, pages: 10, href: HREF } };
    const first = render(Pagination, options).container.innerHTML;
    const second = render(Pagination, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("pagination/data-attributes: gives each control its kind and its page, and each part its slot", async () => {
    const { rerender } = render(Pagination, { props: { page: 5, pages: 10 } });

    expect([...nav().querySelectorAll("[data-kind]")].map((el) => `${el.getAttribute("data-kind")} ${el.getAttribute("data-page")}`)).toEqual([
      "previous 4",
      "page 1",
      "page 4",
      "page 5",
      "page 6",
      "page 10",
      "next 6",
    ]);
    expect(nav().firstElementChild).toHaveAttribute("data-slot", "list");
    expect(nav().querySelectorAll('li[data-slot="item"]')).toHaveLength(9);
    expect(nav().querySelectorAll('[data-slot="icon"]')).toHaveLength(2);
    expect(nav().querySelectorAll('[data-slot="ellipsis"]')).toHaveLength(2);
    expect(nav().dataset).toMatchObject({ color: "neutral", variant: "ghost", size: "md" });

    await rerender({ color: "dark", variant: "soft", size: "lg" });
    expect(nav().dataset).toMatchObject({ color: "dark", variant: "soft", size: "lg" });
  });
});
```
:::
::

## Sources

- [HTML Standard: the nav element](https://html.spec.whatwg.org/multipage/sections.html), for a section of links that move people around
- [WAI-ARIA 1.2: aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current), for the current page in a set of pages
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), for a disabled link with no `href`
- [ARIA Authoring Practices Guide: landmark regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for naming landmarks, and [keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for disabled controls that keep their focus
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for telling the current page apart
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for a row that wraps
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for what focus does at the ends
- [Understanding SC 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) and [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for "Page 3"
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [SC 2.5.5: Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), for the size of each control
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for announcing the new page
- [a11ysupport.io: aria-current](https://a11ysupport.io/tech/aria/aria-current_attribute), for which screen readers say it
- [eBay Evo: pagination](https://opensource.ebay.com/evo-web/components/pagination/accessibility), for links with addresses, focus that stays put, and an announcement
- [GOV.UK Design System: pagination](https://design-system.service.gov.uk/components/pagination/), for which pages show, the page in the title, and when to leave it out
- [U.S. Web Design System: pagination](https://designsystem.digital.gov/components/pagination/), for the same number of entries on every page, and an unknown total
- [Primer: pagination](https://primer.style/product/components/pagination/accessibility/), for page names, small screens and moving focus to the results
- [Carbon Design System: pagination](https://carbondesignsystem.com/components/pagination/accessibility/), for controls that leave the tab order
- [Scott O'Hara: disabling a link](https://www.scottohara.me/blog/2021/05/28/disabled-links.html), for a link that's turned off and can still be found
- [HTMHell: pagination](https://htmhell.dev/adventcalendar/2024/14/), for the list, and for the case against "Page 3"
- [Smashing Magazine: Infinite Scrolling, Pagination or "Load More" Buttons?](https://www.smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons/), Baymard's tests of the three in shops, and [Nielsen Norman Group: Infinite Scrolling](https://www.nngroup.com/articles/infinite-scrolling-tips/), for when pages work better
- [SvelteKit: accessibility](https://svelte.dev/docs/kit/accessibility), for what a router does to focus and titles
- [Ark UI: Pagination](https://ark-ui.com/docs/components/pagination) and [MUI: Pagination](https://mui.com/material-ui/react-pagination/), for one component that gives both links and buttons
