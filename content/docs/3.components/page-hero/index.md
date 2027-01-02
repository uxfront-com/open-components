---
title: Page Hero
description: How to build a page hero that says what a page is about and what to do first, on a phone, in any language and with a screen reader.
seo:
  title: "Accessible Page Hero - Guidelines"
navigation:
  title: Overview
  category: Layout
---

A page hero is the first thing on a page. It says what the page is about and what to do next, with a heading, a sentence, a button or two and often an image. You'll find one on a home page, a landing page or the front of a section.

It's mostly layout and a heading, and it still goes wrong. Think of a "Welcome" that never says what the site does, white text that disappears over the bright part of a photo, or two columns squeezed side by side on a phone.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/page-hero/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a page hero looks, from its parts, its layout and its sizes to its colors, text over a picture and its tokens.
:::

:::card{to="/docs/components/page-hero/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a page hero behaves for every person, from its heading, its image and its actions to small screens and right-to-left pages.
:::

:::card{to="/docs/components/page-hero/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Page Hero, with five typed props, four slots and an image that stays theirs.
:::

:::card{to="/docs/components/page-hero/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a page hero, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

Every example on these pages runs on our reference implementation. The code under each one comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Page Hero with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/page-hero/ax#deterministic).

The heroes you see here are an `<h2>`, since this page already has its `<h1>`. The code under them has the default, an `<h1>`.

Many pages need only a heading and a sentence. [Page Hero or something else?](/docs/components/page-hero/ux#page-hero-or-something-else) says which ones.

::page-hero-playground
::

| Aspect    | Page Hero                                                                          |
| --------- | ---------------------------------------------------------------------------------- |
| Element   | A `<section>`, with a real heading in it                                           |
| Role      | None, so it's not a landmark. An `aria-label` of yours makes it a region           |
| Name      | None. Its heading says what the page is about                                      |
| Heading   | An `<h1>` by default. `headingLevel` changes it                                    |
| Parts     | An eyebrow, a heading, a text, actions and media. Only the heading is required     |
| Order     | Text, actions, then media, in the code and on the screen                           |
| Layout    | One column, or the media beside the text while each has `20rem`                    |
| Keyboard  | `Tab` reaches its links and its actions, and nothing else in it                    |
| States    | None                                                                               |
| WCAG 2.2  | 1.1.1, 1.3.1, 1.3.2, 1.4.3, 1.4.8, 1.4.10, 1.4.11, 2.2.2, 2.4.3, 2.4.6 and 3.1.2   |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A page hero meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Page Hero, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like the image's `alt`, so they're the ones to check when you review a page. One rule needs **both**: the heading's level, which the component lets you set and the page gets right.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. The rest are our own **Open Components** rules, like one main action.

A rule that asks for more than its criterion says **beyond** in its basis, like the one `<h1>` on a page. WCAG asks for headings that are marked up as headings, and doesn't count them.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/page-hero/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/page-hero/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/page-hero/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/page-hero/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `PageHero.test.ts`, and each one that checks a rule starts with its ID. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. They put the [Button](/docs/components/button#reference-implementation)'s reference implementation in the actions.

::code-collapse
:::code-group
```vue [PageHero.vue]
<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";

export interface PageHeroProps {
  /** Says what the page is about. It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading: string;
  /** The heading's level. Keep 1 when the hero names the page, and use 2 when the page has its `<h1>` somewhere else. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** `horizontal` puts the media beside the text, for as long as there's room for both. */
  orientation?: "vertical" | "horizontal";
  /** Where the text goes in a `vertical` hero. A `horizontal` one has its text at the start. */
  alignment?: "start" | "center" | "end";
  size?: "sm" | "md" | "lg";
}

const {
  heading,
  headingLevel = 1,
  orientation = "vertical",
  alignment = "center",
  size = "md",
} = defineProps<PageHeroProps>();

defineSlots<{
  /** A sentence or two under the heading. */
  default?: () => unknown;
  /** A short line above the heading, like "New". It's a paragraph, so it holds text or a Badge. */
  eyebrow?: () => unknown;
  /** Buttons and Links, with the main one first. */
  actions?: () => unknown;
  /** An image or a video. Its `alt`, its size and how soon it loads are yours to set. */
  media?: () => unknown;
}>();

const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  if (import.meta.env.DEV && !heading?.trim()) {
    console.warn("[PageHero] has no heading: give it one, since it's what says what the page is about.", root.value);
  }
});
</script>

<template>
  <!-- No name here, so it's no landmark: the heading already takes people to it. -->
  <section
    ref="root"
    class="page-hero"
    :data-orientation="orientation"
    :data-alignment="orientation === 'vertical' ? alignment : undefined"
    :data-size="size"
  >
    <div data-slot="content">
      <div data-slot="headline">
        <!-- A paragraph, since a second heading would be one more stop that says little by itself. -->
        <p v-if="$slots.eyebrow" data-slot="eyebrow">
          <slot name="eyebrow" />
        </p>
        <component :is="`h${headingLevel}`" data-slot="heading">{{ heading }}</component>
        <div v-if="$slots.default" data-slot="body">
          <slot />
        </div>
      </div>
      <div v-if="$slots.actions" data-slot="actions">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="$slots.media" data-slot="media">
      <slot name="media" />
    </div>
  </section>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The hero's styles go in `components`, so a class
   of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .page-hero {
    /* How wide the content gets. The hero stays as wide as its container, so its background does too. */
    --page-hero--width: 80rem;
    --page-hero--padding-block: 4rem;
    --page-hero--padding-inline: 1.5rem;
    /* Between the text and the media. */
    --page-hero--gap: 3rem;
    --page-hero--background: transparent;
    --page-hero--color: var(--color--neutral-text);
    --page-hero--font-size: 1.125rem;
    --page-hero--eyebrow--font-size: 0.875rem;
    --page-hero--heading--font-size: 2.5rem;
    /* Mixed from the hero's own color, so it follows any background you pair the two with. */
    --page-hero--body--color: color-mix(in srgb, currentColor 75%, transparent);
    /* Keeps a line under 80 characters, since most letters are narrower than a `0`. */
    --page-hero--body--max-width: 50ch;
    /* With less room than this for each of the two, the media goes under the text. */
    --page-hero--column--min-width: 20rem;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--page-hero--gap);
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding-block: var(--page-hero--padding-block);
    padding-inline: var(--page-hero--padding-inline);
    background: var(--page-hero--background);
    color: var(--page-hero--color);
    font-family: inherit;
    font-size: var(--page-hero--font-size);
    line-height: 1.5;
    text-align: center;
    /* Long words, like a German compound, wrap rather than overflow. */
    overflow-wrap: anywhere;
  }
  /* Once there's more room than the content takes, the margins share the rest, so it stays in the
     middle. They're on the parts since a percentage here is of the hero. In the hero's own padding,
     it would be of its container, which is wider than the hero in a flex row. */
  .page-hero > * {
    max-width: min(100%, var(--page-hero--width));
    margin-inline: max(0px, (100% - var(--page-hero--width)) / 2);
  }
  .page-hero[data-size="sm"] {
    --page-hero--padding-block: 2.5rem;
    --page-hero--gap: 2rem;
    --page-hero--font-size: 1rem;
    --page-hero--heading--font-size: 2rem;
  }
  .page-hero[data-size="lg"] {
    --page-hero--padding-block: 6rem;
    --page-hero--gap: 4rem;
    --page-hero--font-size: 1.25rem;
    --page-hero--heading--font-size: 3rem;
  }

  /* `start` and `end`, and never left and right, so a right-to-left page mirrors it. */
  .page-hero[data-alignment="start"] {
    align-items: start;
    text-align: start;
  }
  .page-hero[data-alignment="end"] {
    align-items: end;
    text-align: end;
  }

  /* Two equal columns, which become one when the room runs out. The room decides and not the
     screen, so it needs no media query. */
  .page-hero[data-orientation="horizontal"] {
    flex-flow: row wrap;
    text-align: start;
  }
  .page-hero[data-orientation="horizontal"] > * {
    flex: 1 1 var(--page-hero--column--min-width);
  }
  /* Side by side, only the outer sides have a margin. */
  .page-hero[data-orientation="horizontal"] > [data-slot="content"] {
    margin-inline-end: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="media"] {
    margin-inline-start: auto;
  }

  .page-hero > [data-slot="content"],
  .page-hero > [data-slot="content"] > [data-slot="headline"] {
    display: flex;
    flex-direction: column;
    align-items: inherit;
    gap: 2rem;
    box-sizing: border-box;
    min-width: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="content"] {
    align-items: start;
  }
  /* The lines that belong together are closer than the actions under them. */
  .page-hero > [data-slot="content"] > [data-slot="headline"] {
    gap: 1rem;
    max-width: 100%;
  }
  .page-hero [data-slot="headline"] > * {
    max-width: 100%;
    margin: 0;
  }
  .page-hero [data-slot="headline"] > [data-slot="eyebrow"] {
    font-size: var(--page-hero--eyebrow--font-size);
    font-weight: 500;
  }
  .page-hero [data-slot="headline"] > [data-slot="heading"] {
    color: inherit;
    font-size: var(--page-hero--heading--font-size);
    font-weight: 700;
    line-height: 1.15;
    /* Evens out the lines of a long title. */
    text-wrap: balance;
  }
  .page-hero [data-slot="headline"] > [data-slot="body"] {
    max-width: min(100%, var(--page-hero--body--max-width));
    color: var(--page-hero--body--color);
  }
  .page-hero [data-slot="body"] > :slotted(:first-child) {
    margin-block-start: 0;
  }
  .page-hero [data-slot="body"] > :slotted(:last-child) {
    margin-block-end: 0;
  }
  /* A plain link takes the hero's text color, since a theme's link color is picked for the page,
     and not for the hero's background. A link with a class, like a Button, keeps its look. Vue Router
     always adds a class, which is empty until the link leads to the page people are on. */
  .page-hero
    [data-slot="body"]
    :deep(a:is(:not([class]), [class=""], [class="router-link-active"], [class="router-link-active router-link-exact-active"])) {
    color: var(--page-hero--color);
    text-decoration-line: underline;
  }
  .page-hero > [data-slot="content"] > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: start;
    gap: 0.75rem;
  }
  .page-hero[data-alignment="center"] > [data-slot="content"] > [data-slot="actions"] {
    justify-content: center;
  }
  .page-hero[data-alignment="end"] > [data-slot="content"] > [data-slot="actions"] {
    justify-content: end;
  }

  /* As wide as the hero, and never as wide as a large image in it. */
  .page-hero > [data-slot="media"] {
    align-self: stretch;
    min-width: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="media"] {
    align-self: center;
  }
  /* Inline, so an image narrower than the hero follows the text's alignment. */
  .page-hero > [data-slot="media"] :deep(:is(img, video)) {
    display: inline-block;
    max-width: 100%;
    height: auto;
    vertical-align: middle;
  }
}
</style>
```

```ts [PageHero.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { createMemoryHistory, createRouter, RouterLink } from "vue-router";
import Button from "../button/Button.vue";
import PageHero from "./PageHero.vue";
import type { PageHeroProps } from "./PageHero.vue";
import source from "./PageHero.vue?raw";

const HEADING = "Programs for the Analytical Engine";
const FULL = {
  props: { heading: HEADING, orientation: "horizontal" } satisfies PageHeroProps,
  slots: {
    default: () => h("p", ["Write a program on cards. ", h("a", { href: "/cards" }, "See a card")]),
    eyebrow: () => "New",
    actions: () => [
      h(Button, { href: "/start" }, () => "Write a program"),
      h(Button, { href: "/tour", variant: "outline" }, () => "Take the tour"),
    ],
    media: () => h("img", { src: "/engine.png", alt: "", width: 960, height: 600 }),
  },
};

const hero = (container: Element) => container.querySelector<HTMLElement>(".page-hero")!;
const part = (container: Element, name: string) => hero(container).querySelector(`[data-slot="${name}"]`);
const parts = (container: Element) =>
  // The parts inside a Button are its own business.
  [...hero(container).querySelectorAll("[data-slot]:not(.button *)")].map((element) => element.getAttribute("data-slot"));

describe("PageHero", () => {
  it("page-hero/heading: has a real heading, named by its text alone", () => {
    render(PageHero, FULL);
    expect(screen.getByRole("heading", { name: HEADING })).toHaveTextContent(HEADING);
  });

  it("page-hero/heading-level: is an h1 by default, and the level it's given", async () => {
    const { rerender } = render(PageHero, { props: { heading: HEADING } });
    expect(screen.getByRole("heading", { level: 1 }).tagName).toBe("H1");

    for (const headingLevel of [1, 2, 3, 4, 5, 6] as const) {
      await rerender({ headingLevel });
      expect(screen.getByRole("heading", { level: headingLevel })).toHaveTextContent(HEADING);
    }
  });

  it("page-hero/eyebrow-not-heading: has the line above the heading as a paragraph, outside the heading", () => {
    const { container } = render(PageHero, FULL);
    expect(part(container, "eyebrow")!.tagName).toBe("P");
    expect(part(container, "eyebrow")).toHaveTextContent("New");
    expect(part(container, "eyebrow")!.nextElementSibling).toBe(screen.getByRole("heading"));
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  describe("page-hero/source-order", () => {
    it.each(["vertical", "horizontal"] as const)("has the text, the actions and then the media, when %s", (orientation) => {
      const { container } = render(PageHero, { ...FULL, props: { heading: HEADING, orientation } });
      expect(parts(container)).toEqual(["content", "headline", "eyebrow", "heading", "body", "actions", "media"]);
    });

    it("reaches the link in the text, then the actions from first to last", async () => {
      const user = userEvent.setup();
      render(PageHero, FULL);
      for (const name of ["See a card", "Write a program", "Take the tour"]) {
        await user.tab();
        expect(screen.getByRole("link", { name })).toHaveFocus();
      }
    });

    // jsdom has no layout, so this reads the stylesheet for the ways CSS has to move a part.
    it("has no style that moves a part", () => {
      const styles = source.slice(source.indexOf("<style"));
      expect(styles).toContain("flex-flow: row wrap");
      expect(styles).not.toMatch(/\border:|-reverse|\bposition:|\bfloat:|grid-(?:area|row|column|template)|\b(?:translate|transform):/);
    });
  });

  it("page-hero/no-landmark: has no landmark role until the app names it", () => {
    const { container } = render({
      render: () => [h(PageHero, FULL.props, FULL.slots), h(PageHero, { heading: "Second", "aria-label": "Introduction" })],
    });
    expect(hero(container).tagName).toBe("SECTION");
    for (const attribute of ["role", "aria-label", "aria-labelledby", "title"]) {
      expect(hero(container)).not.toHaveAttribute(attribute);
    }
    expect(screen.getAllByRole("region")).toEqual([screen.getByRole("region", { name: "Introduction" })]);
  });

  describe("page-hero/attributes", () => {
    it("says how it's laid out, where its text is and its size", async () => {
      const { container, rerender } = render(PageHero, { props: { heading: HEADING } });
      expect({ ...hero(container).dataset }).toMatchObject({ orientation: "vertical", alignment: "center", size: "md" });

      await rerender({ alignment: "end", size: "lg" });
      expect({ ...hero(container).dataset }).toMatchObject({ orientation: "vertical", alignment: "end", size: "lg" });
    });

    it("has no alignment when horizontal, where it has no effect", () => {
      const { container } = render(PageHero, { props: { heading: HEADING, orientation: "horizontal", alignment: "end" } });
      expect(hero(container)).toHaveAttribute("data-orientation", "horizontal");
      expect(hero(container)).not.toHaveAttribute("data-alignment");
    });
  });

  it.each([
    ["eyebrow", ["content", "headline", "eyebrow", "heading"]],
    ["default", ["content", "headline", "heading", "body"]],
    ["actions", ["content", "headline", "heading", "actions"]],
    ["media", ["content", "headline", "heading", "media"]],
    [undefined, ["content", "headline", "heading"]],
  ])("page-hero/empty-parts: only renders the parts it's given, with %s filled", (slot, expected) => {
    const { container } = render(PageHero, { props: { heading: HEADING }, slots: slot ? { [slot]: () => "Text" } : {} });
    expect(parts(container)).toEqual(expected);
  });

  it("page-hero/no-script: is whole as the server sends it, with the markup it has in the browser", async () => {
    // Plain links, since this compares the hero's own markup, and not a Button's.
    const slots = { ...FULL.slots, actions: () => h("a", { href: "/start" }, "Write a program") };
    const server = document.createElement("div");
    server.innerHTML = await renderToString(createSSRApp({ render: () => h(PageHero, FULL.props, slots) }));
    const { container } = render(PageHero, { props: FULL.props, slots });

    // Leaves out what Vue adds for itself: its comments and its scoping attributes.
    const own = (html: string) => {
      const page = document.createElement("div");
      page.innerHTML = html.replaceAll(/<!--.*?-->| data-v-[\w-]+=""/g, "");
      return page;
    };
    expect(own(server.innerHTML).isEqualNode(own(container.innerHTML))).toBe(true);
    expect(parts(server)).toEqual(["content", "headline", "eyebrow", "heading", "body", "actions", "media"]);
    expect(server.querySelector("[style], [hidden], script")).toBeNull();
    expect(server.innerHTML).not.toMatch(/\bid=/);
  });

  // jsdom has no layout. In CSS, a percentage in the hero's own padding, margin or width is a part of its
  // container, which is wider than the hero in a flex row. In one of its children, it's a part of the hero.
  it("keeps its content in the middle by the hero's own width, and not its container's", () => {
    const styles = source.slice(source.indexOf("<style"));
    const own = [...styles.matchAll(/\n {2}\.page-hero(?:\[[^\]]+\])? \{([^}]*)\}/g)].map(([, rules]) => rules!);
    expect(own.join("")).toContain("padding-inline: var(--page-hero--padding-inline);");
    expect(own.join("").replaceAll(/\/\*.*?\*\//gs, "")).not.toMatch(/\b(?:padding|margin|width)[\w-]*:[^;]*%/);
    expect(styles).toMatch(/\.page-hero > \* \{[^}]*margin-inline: max\(0px, \(100% - var\(--page-hero--width\)\) \/ 2\);/);
    expect(styles).toMatch(/"horizontal"\] > \[data-slot="content"\] \{\s*margin-inline-end: 0;/);
    expect(styles).toMatch(/"horizontal"\] > \[data-slot="media"\] \{\s*margin-inline-start: auto;/);
  });

  it("gives the links in the text its own color, a router's too, and leaves a Button's alone", async () => {
    const component = { render: () => null };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component },
        { path: "/cards", component, children: [{ path: "new", component }] },
      ],
    });
    await router.push("/cards/new");
    const links = {
      plain: () => h("a", { href: "/" }, "plain"),
      router: () => h(RouterLink, { to: "/" }, () => "router"),
      parent: () => h(RouterLink, { to: "/cards" }, () => "parent"),
      current: () => h(RouterLink, { to: "/cards/new" }, () => "current"),
    };
    render(PageHero, {
      props: { heading: HEADING },
      slots: {
        default: () => [
          ...Object.values(links).map((link) => link()),
          h(Button, { href: "/" }, () => "button"),
          h(RouterLink, { to: "/cards/new", class: "button" }, () => "router button"),
        ],
      },
      global: { plugins: [router] },
    });
    const selector = source.match(/\[data-slot="body"\]\s+:deep\((a.*)\) \{\s*color: var\(--page-hero--color\);/)![1]!;
    const colored = screen.getAllByRole("link").filter((link) => link.matches(selector));
    expect(colored.map((link) => link.textContent)).toEqual(Object.keys(links));
  });

  it("puts classes, attributes, listeners and refs on its root", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const instance = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () => h(PageHero, { ref: instance, id: "top", class: "home", lang: "de", heading: "Programme", onClick }),
    });
    expect(hero(container)).toHaveAttribute("id", "top");
    expect(hero(container)).toHaveAttribute("lang", "de");
    expect(hero(container)).toHaveClass("page-hero", "home");
    expect(instance.value?.$el).toBe(hero(container));
    await user.click(screen.getByRole("heading"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("warns in development about an empty heading, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(PageHero, FULL);
      expect(warn).not.toHaveBeenCalled();

      render(PageHero, { props: { heading: " " } });
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("[PageHero] has no heading"), expect.any(HTMLElement));
    } finally {
      warn.mockRestore();
    }
  });
});
```
:::
::

## Sources

- [HTML Standard: Sections](https://html.spec.whatwg.org/multipage/sections.html), for the `<section>`, the heading levels and a line beside a heading that's a paragraph
- [HTML Standard: Embedded content](https://html.spec.whatwg.org/multipage/embedded-content.html), for an image's `width` and `height`
- [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/), for a `<section>` with no name that isn't a region, and a `<header>` that's the page's banner
- [APG: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for the label each region needs
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) and [WAI: Decorative Images](https://www.w3.org/WAI/tutorials/images/decorative/), for when an image is decoration
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) and [WAI: Headings](https://www.w3.org/WAI/tutorials/page-structure/headings/), for the heading and its level
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [technique C27](https://www.w3.org/WAI/WCAG22/Techniques/css/C27), for one order in the code and on the screen
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for text over a picture, and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the focus ring
- [Understanding SC 1.4.8: Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) and [SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for the length of a line and a small screen
- [Understanding SC 3.1.2: Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), for the `lang` of a hero that isn't in the page's language
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for motion that lasts more than 5 seconds
- [WebAIM: Screen Reader User Survey #10](https://webaim.org/projects/screenreadersurvey10/), for how people find their way on a long page
- [web.dev: Largest Contentful Paint](https://web.dev/articles/lcp), [Optimize LCP](https://web.dev/articles/optimize-lcp), [Fetch Priority](https://web.dev/articles/fetch-priority) and [Optimize CLS](https://web.dev/articles/optimize-cls), and the [Web Almanac 2024: Performance](https://almanac.httparchive.org/en/2024/performance), for how soon the image loads and the room it holds
- [MDN: text-wrap-style](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap-style), for how many lines `balance` evens out
- [GOV.UK: Headings](https://design-system.service.gov.uk/styles/headings/), for a caption before the `<h1>` and outside it
- [Harvard: Hero](https://designsystem.harvardsites.harvard.edu/hero) and the [California Design System: Banner](https://template.webstandards.ca.gov/patterns/banner.html), for when to use one, one to a page, no carousel and a solid panel behind text
- [Primer Brand: Hero](https://primer.style/brand/components/Hero), for an `<h1>` by default and two actions
- Nielsen Norman Group: [Homepage Design Principles](https://www.nngroup.com/articles/homepage-design-principles/), [Text Over Images](https://www.nngroup.com/articles/text-over-images/) and ["Get Started" Stops Users](https://www.nngroup.com/articles/get-started/), for saying what the site does, text on a photo and an action's words
