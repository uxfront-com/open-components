---
title: Breadcrumb
description: How to build a breadcrumb that shows where a page sits, says which step is the current page, wraps on a phone and can be checked by agents.
seo:
  title: "Accessible Breadcrumb - Guidelines"
  description: "How to build a breadcrumb that shows where a page sits in the site, says which step is the current page and never cuts a name off."
navigation:
  title: Overview
  category: Navigation
---

Breadcrumbs show where a page sits in a site, and take people back up a level. They matter most to someone who arrived from a search, on a page deep in the site, with no idea what's around it. A row of links with slashes looks simple, and a lot of it goes wrong for people who don't see it the way you do.

Think of a trail that a screen reader reads as "Home slash Electronics slash Headphones", one that hides its middle on a phone with no way to open it, or one that never says which page is the current one.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/breadcrumb/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a breadcrumb looks, from its parts, sizes, colors and separators to how it wraps, its states and the tokens that restyle it.
:::

:::card{to="/docs/components/breadcrumb/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a breadcrumb behaves for every person, input and setting, from its name and the current page to the steps that collapse.
:::

:::card{to="/docs/components/breadcrumb/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Breadcrumb, with one typed list of steps that works with any router and keeps no state.
:::

:::card{to="/docs/components/breadcrumb/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a breadcrumb, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Breadcrumb from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can hover them and tab through them as you read.

Inkline's Breadcrumb has the standard's names for its props and slots, and the same defaults. With Astro picked, the playground shows React. The other examples work the same there, since the Breadcrumb needs no script.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Breadcrumb with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/breadcrumb/ax#deterministic). In the code, `trail` is the list of steps.

Each step is the [Link](/docs/components/link), so what the Link does holds here too.

::inkline-example{example="breadcrumb/BreadcrumbPlayground" title="Breadcrumb playground" controls :height="420"}
::

| Aspect   | Breadcrumb                                                                                    |
| -------- | --------------------------------------------------------------------------------------------- |
| Element  | `<nav>`, around an `<ol>` of links                                                            |
| Role     | `navigation`                                                                                  |
| Name     | "Breadcrumb", or your own words                                                               |
| Keyboard | `Tab` reaches each step, and `Enter` follows it                                               |
| States   | Hover, focus and the current page. Collapsed steps are open or closed                         |
| Sizes    | `sm`, `md` and `lg`                                                                           |
| Parts    | A list, its steps, the separators and a button for the collapsed steps, when there are any    |
| Pattern  | [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/) in the APG                 |
| WCAG 2.2 | 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.10, 2.1.1, 2.4.3, 2.4.7, 2.5.8 and 4.1.2, among others        |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A breadcrumb meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Breadcrumb, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like giving each step a page that exists, so they're the ones to check when you review a site. **Both** rules need the two to work together, like a router's links: the Breadcrumb hands you the step, and your page renders the link.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. Others come from **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like collapsing only a trail that takes several lines on a phone.

Where a rule goes further than WCAG asks at level AA, its basis says so. One names a criterion at level **AAA**, for the size of the focus outline. A rule that asks for more than its criterion says **beyond**. There are two: names that are never cut off, and a trail that comes before the main content.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/breadcrumb/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/breadcrumb/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/breadcrumb/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/breadcrumb/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It renders the Link, so copy [`Link.vue`](/docs/components/link#reference-implementation) too, and [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme.

The tests are in `Breadcrumb.test.ts`, and each one is named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

If you build with Vite, check that your CSS keeps `:dir(rtl)`. Lightning CSS can rewrite it into a list of languages, and the chevrons then follow the language instead of `dir`.

::code-collapse
:::code-group
```vue [Breadcrumb.vue]
<script setup lang="ts">
import { computed } from "vue";
import Link from "../link/Link.vue";
import type { LinkProps } from "../link/Link.vue";

export interface BreadcrumbItem {
  /** The step's name. We recommend its page's own title. */
  label: string;
  /** The step's page, unique in the trail. Every step has one, the current page too. */
  href: string;
}

export interface BreadcrumbProps {
  /** The steps, from the top of the site down. The last one is the current page. */
  items: Array<BreadcrumbItem>;
  /** The navigation's name, for screen readers. They add the word "navigation" themselves. */
  label?: string;
  /** How many steps show before the ones after the first collapse. Two at the least, and all of them without it. */
  maxItems?: number;
  /** The name of the button for the collapsed steps. It says what's inside, since it's the same open and closed. */
  moreLabel?: string;
  size?: "sm" | "md" | "lg";
  /** The color of the steps, passed on to each Link. */
  color?: LinkProps["color"];
}

const {
  items,
  label = "Breadcrumb",
  maxItems = Number.POSITIVE_INFINITY,
  moreLabel = "More pages",
  size = "md",
  color = "primary",
} = defineProps<BreadcrumbProps>();

defineSlots<{
  /** A step's link, when it's your router's. Set `aria-current="page"` on it when `current` is true. */
  item?: (props: { item: BreadcrumbItem; current: boolean }) => unknown;
  /** What's between two steps, in place of the chevron. It's hidden from assistive technologies. */
  separator?: () => unknown;
}>();

// The first step always shows, then the button for the collapsed ones, then the last steps.
const trail = computed(() => {
  const hidden = items.length - Math.max(2, maxItems);
  const collapses = hidden > 0;
  return {
    first: items.slice(0, 1),
    collapsed: collapses ? items.slice(1, 1 + hidden) : [],
    last: items.slice(collapses ? 1 + hidden : 1),
  };
});
const isCurrent = (item: BreadcrumbItem) => item === items.at(-1);
</script>

<template>
  <nav class="breadcrumb" :aria-label="label" :data-size="size" :data-color="color">
    <!-- An ordered list, so screen readers say how many steps there are. role="list" keeps it
         a list in Safari, which drops the role from a list without markers. -->
    <ol data-slot="list" role="list">
      <li v-for="item in trail.first" :key="item.href" data-slot="item">
        <slot name="item" :item="item" :current="isCurrent(item)">
          <Link
            variant="standalone"
            :label="item.label"
            :href="item.href"
            :color="color"
            :aria-current="isCurrent(item) ? 'page' : undefined"
          />
        </slot>
      </li>
      <!-- Native, so the browser opens it with any input, and before any script runs. -->
      <li v-if="trail.collapsed.length" data-slot="item">
        <span data-slot="separator" aria-hidden="true">
          <slot name="separator">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
          </slot>
        </span>
        <details data-slot="more">
          <summary data-slot="trigger" :aria-label="moreLabel">…</summary>
          <ol data-slot="list" role="list">
            <li v-for="item in trail.collapsed" :key="item.href" data-slot="item">
              <span data-slot="separator" aria-hidden="true">
                <slot name="separator">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
                </slot>
              </span>
              <slot name="item" :item="item" :current="false">
                <Link variant="standalone" :label="item.label" :href="item.href" :color="color" />
              </slot>
            </li>
          </ol>
        </details>
      </li>
      <li v-for="item in trail.last" :key="item.href" data-slot="item">
        <span data-slot="separator" aria-hidden="true">
          <slot name="separator">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
          </slot>
        </span>
        <slot name="item" :item="item" :current="isCurrent(item)">
          <Link
            variant="standalone"
            :label="item.label"
            :href="item.href"
            :color="color"
            :aria-current="isCurrent(item) ? 'page' : undefined"
          />
        </slot>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The breadcrumb's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .breadcrumb {
    --breadcrumb--font-size: 0.875rem;
    --breadcrumb--line-height: 1.25rem;
    /* The least height of a step and of the button, so each is at least 24px to press. */
    --breadcrumb--item--height: 1.5rem;
    /* The space on each side of a separator. */
    --breadcrumb--gap: 0.25rem;
    --breadcrumb--separator--size: 1rem;
    --breadcrumb--separator--color: color-mix(in srgb, currentColor 60%, transparent);
    --breadcrumb--trigger--color: var(--color--primary-text);
    --breadcrumb--current--color: currentColor;
    --breadcrumb--current--font-weight: 600;

    font-size: var(--breadcrumb--font-size);
    line-height: var(--breadcrumb--line-height);
  }
  .breadcrumb[data-color="neutral"] {
    --breadcrumb--trigger--color: currentColor;
  }
  .breadcrumb[data-size="sm"] {
    --breadcrumb--font-size: 0.75rem;
    --breadcrumb--line-height: 1rem;
    --breadcrumb--separator--size: 0.875rem;
  }
  .breadcrumb[data-size="lg"] {
    --breadcrumb--font-size: 1rem;
    --breadcrumb--line-height: 1.5rem;
    --breadcrumb--separator--size: 1.125rem;
  }

  /* The steps are boxes in a line of text, so the trail wraps between them, and the
     collapsed ones can join the same line once they're open. */
  .breadcrumb [data-slot="list"] {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* A long name wraps inside its step, beside its separator. The Link's own least width lets it
     shrink that far, and keeps a short name 24px wide, so nothing here sets another. */
  .breadcrumb [data-slot="item"] {
    display: inline-flex;
    align-items: flex-start;
    max-width: 100%;
    margin: 0;
    padding: 0;
    vertical-align: top;
  }

  /* As tall as a step's first line, and mirrored in right-to-left, whatever is in it. */
  .breadcrumb [data-slot="separator"] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: var(--breadcrumb--separator--size);
    height: max(var(--breadcrumb--item--height), var(--breadcrumb--line-height));
    margin-inline: var(--breadcrumb--gap);
    color: var(--breadcrumb--separator--color);
    vertical-align: top;
  }
  .breadcrumb [data-slot="separator"]:dir(rtl) {
    scale: -1 1;
  }
  .breadcrumb [data-slot="separator"] > :deep(svg) {
    width: var(--breadcrumb--separator--size);
    height: var(--breadcrumb--separator--size);
  }

  /* The collapsed steps. The separator stays on the same line as their button. */
  .breadcrumb [data-slot="item"]:has(> [data-slot="more"]) {
    display: inline;
    white-space: nowrap;
  }
  /* Closed, it's a box as small as its button, since what it hides is still a block that
     would break the line. */
  .breadcrumb [data-slot="more"] {
    display: inline-block;
    vertical-align: top;
    white-space: normal;
  }
  /* Open, everything around the steps is inline, so they go on in the same line. */
  .breadcrumb [data-slot="more"][open],
  .breadcrumb [data-slot="more"] > [data-slot="list"] {
    display: inline;
  }
  /* A rule of its own, since a browser that doesn't know ::details-content drops the whole rule.
     It then shows the steps on a line of their own. */
  .breadcrumb [data-slot="more"][open]::details-content {
    display: inline;
  }
  .breadcrumb [data-slot="trigger"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: 1.5rem;
    height: max(var(--breadcrumb--item--height), var(--breadcrumb--line-height));
    border-radius: 0.125rem;
    color: var(--breadcrumb--trigger--color);
    vertical-align: top;
    list-style: none;
    cursor: pointer;
  }
  .breadcrumb [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  .breadcrumb [data-slot="trigger"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .breadcrumb [data-slot="trigger"]:hover {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  }

  /* The Link's own variables, set from the trail's. These selectors outrank the Link's,
     so they hold whichever stylesheet loads first. */
  .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep(.link) {
    --link--height: var(--breadcrumb--item--height);
  }
  /* The current page: heavier, in the color of the text around it, and with no underline until
     hover. It's the last step, so its heavier text moves nothing after it. */
  .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep([aria-current="page"]) {
    --link--color: var(--breadcrumb--current--color);
    --link--current--underline--thickness: 1px;

    font-weight: var(--breadcrumb--current--font-weight);
    text-decoration-line: none;
  }
  @media (hover: hover) {
    .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep([aria-current="page"]:hover) {
      text-decoration-line: underline;
    }
  }

  @media (forced-colors: active) {
    .breadcrumb [data-slot="separator"] {
      color: CanvasText;
    }
    .breadcrumb [data-slot="trigger"] {
      color: LinkText;
    }
    .breadcrumb [data-slot="trigger"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Breadcrumb.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Link from "../link/Link.vue";
import Breadcrumb from "./Breadcrumb.vue";
import type { BreadcrumbItem } from "./Breadcrumb.vue";

const items: Array<BreadcrumbItem> = [
  { label: "Home", href: "/" },
  { label: "Electronics", href: "/electronics" },
  { label: "Audio", href: "/audio" },
  { label: "Headphones", href: "/headphones" },
  { label: "Studio One", href: "/studio-one" },
];
const labels = items.map((item) => item.label);

const textOf = (elements: Iterable<Element>) => [...elements].map((element) => element.textContent);
const collapsedIn = (root: Element) => textOf(root.querySelectorAll("details a"));
const visibleIn = (root: Element) =>
  textOf([...root.querySelectorAll("a")].filter((link) => !link.closest("details")));

describe("Breadcrumb", () => {
  it("breadcrumb/named-landmark: is a navigation named Breadcrumb, or in your own words", () => {
    render({
      render: () => [
        h(Breadcrumb, { items }),
        h(Breadcrumb, { items, label: "Brotkrumen" }),
        h("h2", { id: "place" }, "Where you are"),
        h(Breadcrumb, { items, "aria-labelledby": "place" }),
      ],
    });

    const [first, second, third] = screen.getAllByRole("navigation");
    expect(first!.tagName).toBe("NAV");
    expect(first).toHaveAccessibleName("Breadcrumb");
    expect(second).toHaveAccessibleName("Brotkrumen");
    expect(third).toHaveAccessibleName("Where you are");
  });

  it("breadcrumb/ordered-list: puts the steps in an ordered list that Safari keeps as one, collapsed or not", () => {
    const { container } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const lists = [...container.querySelectorAll("[data-slot='list']")];
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
      expect([...list.children].every((child) => child.tagName === "LI")).toBe(true);
    }
  });

  it.each([undefined, 3])("breadcrumb/steps-are-links: makes every step a Link with its href, with maxItems at %s", (maxItems) => {
    const { container } = render(Breadcrumb, { props: { items, maxItems } });

    const links = [...container.querySelectorAll("a")];
    expect(textOf(links)).toEqual(labels);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(items.map((item) => item.href));
    expect(links.every((link) => link.matches("a.link[data-variant='standalone']"))).toBe(true);
  });

  it("breadcrumb/current-page: marks the last step alone, which keeps its href", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const current = () => [...container.querySelectorAll("[aria-current]")];
    expect(textOf(current())).toEqual(["Studio One"]);
    expect(current()[0]).toHaveAttribute("aria-current", "page");
    expect(current()[0]).toHaveAttribute("href", "/studio-one");

    // A router that keeps the trail on the page only changes its steps.
    await rerender({ items: items.slice(0, 4), maxItems: 3 });
    expect(textOf(current())).toEqual(["Headphones"]);
    await rerender({ items: items.slice(0, 1) });
    expect(textOf(current())).toEqual(["Home"]);
  });

  it("breadcrumb/silent-separators: hides a separator before every step but the first", () => {
    const { container } = render(Breadcrumb, {
      props: { items, maxItems: 3 },
      slots: { separator: () => "/" },
    });

    const separators = [...container.querySelectorAll("[data-slot='separator']")];
    // One before each of the four steps after the first, and one before the button.
    expect(textOf(separators)).toEqual(["/", "/", "/", "/", "/"]);
    expect(separators.every((separator) => separator.getAttribute("aria-hidden") === "true")).toBe(true);
    const [first, ...others] = container.querySelectorAll("li");
    expect(first!.firstElementChild!.tagName).toBe("A");
    expect(others.every((step) => step.firstElementChild!.matches("[data-slot='separator']"))).toBe(true);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAccessibleName("Home");
  });

  it("breadcrumb/collapsed-steps: puts them behind a native button with a name, closed at first", () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    const trigger = details.firstElementChild!;
    expect(trigger.tagName).toBe("SUMMARY");
    expect(trigger).toHaveAttribute("aria-label", "More pages");
    // The steps come right after their button, so that's where focus goes next.
    expect(textOf(trigger.nextElementSibling!.querySelectorAll("a"))).toEqual(["Electronics", "Audio"]);

    return rerender({ items, maxItems: 3, moreLabel: "Weitere Seiten" }).then(() => {
      expect(trigger).toHaveAttribute("aria-label", "Weitere Seiten");
    });
  });

  it("breadcrumb/collapsed-steps: has every step in the server's HTML, before any script runs", async () => {
    const html = await renderToString(createSSRApp(Breadcrumb, { items, maxItems: 3 }));

    const page = document.createElement("div");
    page.innerHTML = html;
    expect(textOf(page.querySelectorAll("a"))).toEqual(labels);
    expect(collapsedIn(page)).toEqual(["Electronics", "Audio"]);
  });

  it("breadcrumb/collapsed-ends: keeps the first step, the parent and the current page", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    expect(visibleIn(container)).toEqual(["Home", "Headphones", "Studio One"]);
    await rerender({ items, maxItems: 4 });
    expect(visibleIn(container)).toEqual(["Home", "Audio", "Headphones", "Studio One"]);
    expect(collapsedIn(container)).toEqual(["Electronics"]);
  });

  it.each([-1, 0, 1, 2])("breadcrumb/collapsed-ends: shows two steps at the least, with maxItems at %i", (maxItems) => {
    const { container } = render(Breadcrumb, { props: { items, maxItems } });

    expect(visibleIn(container)).toEqual(["Home", "Studio One"]);
    expect(collapsedIn(container)).toEqual(["Electronics", "Audio", "Headphones"]);
  });

  it.each([undefined, 5, 6, Number.POSITIVE_INFINITY, Number.NaN])(
    "breadcrumb/collapsed-ends: collapses nothing when the trail isn't longer, with maxItems at %s",
    (maxItems) => {
      const { container } = render(Breadcrumb, { props: { items, maxItems } });

      expect(container.querySelector("details")).toBeNull();
      expect(visibleIn(container)).toEqual(labels);
    },
  );

  it("breadcrumb/root-element: renders the nav itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onFocusin = vi.fn();
    const trail = ref<{ $el: HTMLElement }>();
    render({
      render: () => h(Breadcrumb, { ref: trail, id: "trail", class: "page-trail", lang: "en", items, onFocusin }),
    });

    const root = screen.getByRole("navigation");
    expect(root).toHaveClass("breadcrumb", "page-trail");
    expect(root).toHaveAttribute("id", "trail");
    expect(root).toHaveAttribute("lang", "en");
    expect(trail.value?.$el).toBe(root);
    await user.tab();
    expect(onFocusin).toHaveBeenCalledTimes(1);
  });

  it("breadcrumb/router-links: hands each step to the item slot, and the click to your router", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn((event: MouseEvent) => event.preventDefault());
    const seen: Array<[string, boolean]> = [];
    const { container } = render(Breadcrumb, {
      props: { items, maxItems: 3 },
      slots: {
        item: ({ item, current }: { item: BreadcrumbItem; current: boolean }) => {
          seen.push([item.label, current]);
          return h(Link, {
            variant: "standalone",
            label: item.label,
            href: item.href,
            "aria-current": current ? "page" : undefined,
            onClick: navigate,
          });
        },
      },
    });

    expect(seen).toEqual(labels.map((label) => [label, label === "Studio One"]));
    expect(textOf(container.querySelectorAll("a"))).toEqual(labels);
    expect(textOf(container.querySelectorAll("[aria-current='page']"))).toEqual(["Studio One"]);
    await user.click(screen.getByRole("link", { name: "Headphones" }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0]![0]).toBeInstanceOf(MouseEvent);
  });

  it("breadcrumb/role-and-name: is found by its role and name, and so are its links", () => {
    render({
      render: () => [
        h("nav", { "aria-label": "Main" }, h("a", { href: "/audio" }, "Audio")),
        h(Breadcrumb, { items }),
      ],
    });

    const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
    for (const { label, href } of items) {
      expect(within(trail).getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });

  it("breadcrumb/deterministic-dom: renders the same markup every time, and parts only when needed", () => {
    const html = (props: { items: Array<BreadcrumbItem>; maxItems?: number }) =>
      render(Breadcrumb, { props }).container.innerHTML;

    const collapsed = html({ items, maxItems: 3 });
    expect(html({ items, maxItems: 3 })).toBe(collapsed);
    expect(collapsed).not.toMatch(/\bid=/);
    expect(html({ items })).not.toContain("details");
    expect(html({ items: items.slice(0, 1) })).not.toContain("separator");
  });

  it("breadcrumb/data-attributes: marks its parts with data-slot, and mirrors its size and color", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 4 } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).toHaveAttribute("data-color", "primary");
    const slots = new Set([...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot")));
    // `label` is the Link's own.
    expect([...slots]).toEqual(["list", "item", "label", "separator", "more", "trigger"]);

    await rerender({ items, size: "sm", color: "neutral" });
    expect(root).toHaveAttribute("data-size", "sm");
    expect(root).toHaveAttribute("data-color", "neutral");
    expect([...root.querySelectorAll("a")].every((link) => link.dataset.color === "neutral")).toBe(true);
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/), for a named navigation around an ordered list, a current page that's a link, and separators nobody hears
- [WAI-ARIA Authoring Practices: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for a name of its own for each navigation, without the word "navigation"
- [WAI-ARIA 1.2: aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current), for marking one element in a set
- [HTML Standard: the details element](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element), for the collapsed steps, and [its idea for breadcrumbs](https://html.spec.whatwg.org/multipage/semantics-other.html#rel-up), links in a paragraph, which we left for the APG's list
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and technique [G65](https://www.w3.org/WAI/WCAG22/Techniques/general/G65), for a trail in the same place on each page
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for hidden separators
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the ordered list
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the current page's weight and the text
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for wrapping at 320px, and for what it allows a cut-off name
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for the steps and the button that opens the collapsed ones
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [SC 2.4.13: Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html), for the focus outline
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for 24 × 24px targets
- [Understanding SC 3.2.3: Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html), for the same order on each page
- [WebKit bug 170179](https://bugs.webkit.org/show_bug.cgi?id=170179), for `role="list"` on a list without markers
- [Accessibility Support: aria-current](https://a11ysupport.io/tests/tech__aria__aria-current), for which screen readers say "current page"
- [Scott O'Hara: Accessible breadcrumbs](https://scottaohara.github.io/a11y_breadcrumbs/), for keeping the current page a link
- [Scott O'Hara: The details and summary elements, again](https://www.scottohara.me/blog/2022/09/12/details-summary.html) and [Greg Hoffman: The state of details](https://hellogreg.org/posts/the-state-of-details/), for what screen readers say for a `<summary>`
- [NN/g: Breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/), for the site's order, real pages and visible parents, and for its advice against linking the current page and against wrapping, which we didn't follow
- [GOV.UK Design System: Breadcrumbs](https://design-system.service.gov.uk/components/breadcrumbs/), for a trail before `<main>`
- [U.S. Web Design System: Breadcrumb](https://designsystem.digital.gov/components/breadcrumb/), for wrapping by default, the ordered list, page titles as names and JSON-LD
- [Primer: Breadcrumbs](https://primer.style/product/components/breadcrumbs/) and [Truncation](https://primer.style/accessibility/patterns/truncation/), for wrapping, and for never cutting off a link's text
- [Carbon: Breadcrumb](https://carbondesignsystem.com/components/breadcrumb/usage/), [Material UI: Breadcrumbs](https://mui.com/material-ui/react-breadcrumbs/) and [React Spectrum: Breadcrumbs](https://react-spectrum.adobe.com/react-spectrum/Breadcrumbs.html), for collapsing the middle of a deep trail
- [Google Search: Breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) and [its change to mobile results](https://developers.google.com/search/blog/2025/01/simplifying-breadcrumbs), for `BreadcrumbList` and where it shows
