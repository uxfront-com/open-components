---
title: Placeholder
description: How to build a placeholder that marks where content will go in a wireframe, says what belongs there and never gets mistaken for something broken.
seo:
  title: "Accessible Placeholder - Guidelines"
navigation:
  title: Overview
  category: Feedback
---

Placeholders mark where content will go on a page that isn't finished, so everyone can see what belongs there and how much room it takes. They're for wireframes and prototypes. Content that's loading is the [Skeleton](/docs/components/skeleton)'s job, and some libraries, like Bootstrap, call theirs a placeholder.

It's a dashed box with a few words in it, and it still goes wrong. Think of an empty box that people report as a broken image, a label so faint that nobody can read it, or a "Map goes here" that a customer finds on the live site.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/placeholder/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a placeholder looks, from its box and its label to its size, its contrast and its tokens.
:::

:::card{to="/docs/components/placeholder/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a placeholder behaves for every person, from when to use one and what it says to finding every one before a release.
:::

:::card{to="/docs/components/placeholder/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Placeholder, with one prop, one slot and a class for its size.
:::

:::card{to="/docs/components/placeholder/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a placeholder, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Placeholder from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. It calls its Placeholder `IPlaceholder`, with the same `label` and the same slot.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Placeholder with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/placeholder/ax#deterministic).

A Placeholder is for content nobody has built or chosen yet. [Which one to use](/docs/components/placeholder/ux#which-one-to-use) says what to show when content is loading, when there's none and when an image failed to load.

Type a label in the playground to see it in the box. With Astro picked, the playground shows React.

::inkline-example{example="placeholder/PlaceholderPlayground" title="Placeholder playground" controls :height="160"}
::

| Aspect        | Placeholder                                                                      |
| ------------- | -------------------------------------------------------------------------------- |
| Element       | `<div>`                                                                          |
| Role          | None. Its label is read as plain text                                            |
| Name          | None. ARIA doesn't allow one on a plain `<div>`                                  |
| Keyboard      | None, since it can't be focused                                                  |
| States        | None. It's there until the real content is                                       |
| Size          | As wide as its container. A class sets its height or its ratio                   |
| Parts         | The box and its label                                                            |
| Announces     | Nothing                                                                          |
| In production | None. Your app checks for them before a release                                  |
| WCAG 2.2      | 1.1.1, 1.4.3, 1.4.10 and 1.4.11                                                  |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A placeholder meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Placeholder, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like saying what will go there, so they're the ones to check when you review a page. No rule here needs both.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and four of the rules rest on it and name the success criteria behind them. One comes from **WAI-ARIA**. The rest are our own **Open Components** rules, like a box that never collapses.

A rule that asks for more than its criterion says **beyond** in its basis. There's one, `placeholder/edge-contrast`. WCAG asks for no contrast in a decoration, and the edge is all an empty box has to show.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/placeholder/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/placeholder/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/placeholder/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/placeholder/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Placeholder.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Placeholder.vue]
<script setup lang="ts">
export interface PlaceholderProps {
  /** What will go here, like "Hero image", when it's plain text. The default slot takes its place. */
  label?: string;
}

const { label } = defineProps<PlaceholderProps>();

defineSlots<{
  /** What will go here, when it's more than plain text. */
  default?: () => unknown;
}>();
</script>

<template>
  <!-- A plain <div> with no role, so screen readers read the label as text, and say nothing
       without one. The label's <span> is always there, so the markup has one shape. -->
  <div class="placeholder">
    <span data-slot="label"><slot>{{ label }}</slot></span>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The placeholder's styles go in `components`, so
   they win over the resets in `base`, and give way to utilities and to any style outside
   a layer, like a class of yours that sets its height. */
@layer theme, base, components, utilities;

@layer components {
  .placeholder {
    /* On all four sides, so the box is there with no label and no size. */
    --placeholder--padding: 1rem;
    --placeholder--radius: 0.375rem;
    /* At least 3:1 on a page and on a card, since an empty box has only its edge to show. */
    --placeholder--border-color: color-mix(in srgb, var(--color--neutral) 55%, transparent);
    /* Faint enough to keep the label's contrast. */
    --placeholder--pattern--color: color-mix(in srgb, var(--color--neutral) 6%, transparent);

    /* No overflow here: clipping would cut a long label, and stop a box with a ratio from
       growing with it. */
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: var(--placeholder--padding);
    border: 1px dashed var(--placeholder--border-color);
    border-radius: var(--placeholder--radius);
    background-image: repeating-linear-gradient(
      -45deg,
      transparent 0 7px,
      var(--placeholder--pattern--color) 7px 8px
    );
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    text-align: center;
    /* A long word, like a German compound, wraps rather than overflows. */
    overflow-wrap: anywhere;
  }

  /* Browsers print no backgrounds unless people ask for them, so a dark page's pale edge
     would be white on white. This gray has over 3:1 on white paper and on a dark page. */
  @media print {
    .placeholder {
      --placeholder--border-color: oklch(55.2% 0.016 285.938);
    }
  }
}
</style>
```

```ts [Placeholder.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Placeholder from "./Placeholder.vue";

// It has no role and no name to find it by, so the tests look for its class.
const placeholder = () => document.querySelector<HTMLElement>(".placeholder")!;
const label = () => placeholder().querySelector<HTMLElement>('[data-slot="label"]')!;

describe("Placeholder", () => {
  it("placeholder/quiet: announces nothing, warns about nothing and takes no focus", async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { container, rerender } = render(Placeholder);
      await rerender({ label: "Hero image" });

      expect(container.querySelector("[role], [aria-live], [tabindex]")).toBeNull();
      await user.tab();
      expect(document.body).toHaveFocus();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  it("placeholder/label-slot: shows its label, and the new one when it changes", async () => {
    const { rerender } = render(Placeholder, { props: { label: "Hero image" } });
    expect(label()).toHaveTextContent(/^Hero image$/);

    await rerender({ label: "Map" });
    expect(label()).toHaveTextContent(/^Map$/);
  });

  it("placeholder/label-slot: shows what its slot holds in place of the label", () => {
    render(Placeholder, { props: { label: "Hero image" }, slots: { default: () => h("strong", "Map") } });

    expect(label().querySelector("strong")).toHaveTextContent("Map");
    expect(placeholder()).not.toHaveTextContent("Hero image");
  });

  it("placeholder/root-element: puts attributes, a class, listeners and refs on the root", async () => {
    const user = userEvent.setup();
    const instance = ref<{ $el: HTMLElement }>();
    const onClick = vi.fn();
    render({
      render: () =>
        h(Placeholder, { ref: instance, id: "hero", class: "hero", "aria-hidden": "true", label: "Hero image", onClick }),
    });

    expect(placeholder()).toHaveAttribute("id", "hero");
    expect(placeholder()).toHaveClass("placeholder", "hero");
    expect(placeholder()).toHaveAttribute("aria-hidden", "true");
    expect(instance.value?.$el).toBe(placeholder());
    await user.click(label());
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("placeholder/label-is-text: has its label as text in the page, with no role and no aria-label", () => {
    render(Placeholder, { props: { label: "Hero image" } });

    expect(screen.getByText("Hero image")).toBe(label());
    expect(placeholder().tagName).toBe("DIV");
    for (const element of [placeholder(), label()]) {
      expect(element).not.toHaveAttribute("role");
      expect(element).not.toHaveAttribute("aria-label");
      expect(element).not.toHaveAttribute("aria-hidden");
    }
  });

  it("placeholder/pattern-is-css: has no element, text or inline style for the pattern and the edge", () => {
    render(Placeholder);

    expect([...placeholder().querySelectorAll("*")]).toEqual([label()]);
    expect(placeholder().textContent).toBe("");
    expect(placeholder()).not.toHaveAttribute("style");
  });

  it("placeholder/deterministic-dom: renders the same markup every time, on the server too", async () => {
    // A server writes attributes in another order, and comments of its own, so this compares elements.
    const element = (html: string) => {
      const page = document.createElement("div");
      page.innerHTML = html.replaceAll(/<!--.*?-->/gs, "");
      return page.querySelector(".placeholder")!;
    };
    const first = render(Placeholder, { props: { label: "Hero image" } }).container.innerHTML;
    const second = render(Placeholder, { props: { label: "Hero image" } }).container.innerHTML;
    const server = await renderToString(createSSRApp(Placeholder, { label: "Hero image" }));

    expect(second).toBe(first);
    expect(element(server).isEqualNode(element(first))).toBe(true);
    expect(first).not.toMatch(/\bid=/);
  });

  it.each([{ label: "Hero image" }, { label: "" }, {}])(
    "placeholder/data-attributes: marks its one part, the label, with %o",
    (props) => {
      render(Placeholder, { props });

      expect([...placeholder().children].map((part) => part.getAttribute("data-slot"))).toEqual(["label"]);
    },
  );
});
```
:::
::

## Sources

- [WAI-ARIA 1.2: generic](https://www.w3.org/TR/wai-aria-1.2/#generic) and [APG: Providing Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/), for why a plain `<div>` takes no `aria-label`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), for a failed image's alt text, and for decoration that assistive technologies skip
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the label's 4.5:1, measured over the pattern
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for a label that isn't cut at 320px
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the edge's 3:1, which goes beyond it
- [HTML Standard: Images](https://html.spec.whatwg.org/multipage/images.html), for alt text as the replacement for an image, and [the `placeholder` attribute](https://html.spec.whatwg.org/multipage/input.html), for a field's hint
- [CSS Color 4](https://www.w3.org/TR/css-color-4/), for opacity that fades the label along with the box
- [CSS Box Sizing 4](https://www.w3.org/TR/css-sizing-4/), for a box with a ratio that grows with its content, and [CSS Text 3](https://www.w3.org/TR/css-text-3/), for `overflow-wrap: anywhere`
- [MDN: forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors) and [print-color-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/print-color-adjust), for when the pattern goes
- [Nielsen Norman Group: Skeleton Screens](https://www.nngroup.com/articles/skeleton-screens/) and [How to Draw a Wireframe](https://www.nngroup.com/articles/draw-wireframe-even-if-you-cant-draw/), for what's loading and what isn't built yet
- [Bootstrap: Placeholders](https://getbootstrap.com/docs/5.3/components/placeholders/) and [Semantic UI: Placeholder](https://semantic-ui.com/elements/placeholder.html), which give a loading skeleton this name
- [WordPress: Placeholder](https://raw.githubusercontent.com/WordPress/gutenberg/trunk/packages/components/src/placeholder/README.md) and the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/), for prototypes that are real builds, and a component that doesn't warn about them
