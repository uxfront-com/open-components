---
title: Skeleton
description: How to build a skeleton that holds a page's layout while its content loads, moves nothing when it arrives and never gets in a screen reader's way.
seo:
  title: "Accessible Skeleton - Guidelines"
navigation:
  title: Overview
  category: Feedback
---

Skeletons show people the shape of what's coming, like the lines of an article or the photo on a card, so the page holds still while its content loads. They're a few gray boxes, and most of the work is in what happens around them.

Think of a page that jumps by a few pixels when the text arrives, a gray so faint that nobody can see it in dark mode, or a screen reader user who hears nothing at all, since the only sign of loading is a picture.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/skeleton/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a skeleton looks, from its three shapes and the height of its lines to its contrast, its pulse and its tokens.
:::

:::card{to="/docs/components/skeleton/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a skeleton behaves for every person and setting, from what screen readers hear to the swap, failures and motion.
:::

:::card{to="/docs/components/skeleton/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Skeleton, with two typed props, a class for its size and no state to manage.
:::

:::card{to="/docs/components/skeleton/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a skeleton, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Skeleton from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard, and its Skeleton has the same two props, `shape` and `lines`.

Our [reference implementation](/docs/components/skeleton#reference-implementation) does its part of every rule in the [checklist](/docs/components/skeleton#checklist).

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Skeleton with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/skeleton/ax#deterministic).

A Skeleton is for the first load of content whose layout you know. When you don't know the layout, use a [Spinner](/docs/components/spinner). [Which one to use](/docs/components/skeleton/ux#which-one-to-use) has the whole list.

The playground shows React when you pick Astro. Pick `block` in it and the skeleton disappears. A block fills its container, and nothing in the playground gives it a height. On your page, [a class does](/docs/components/skeleton/ui#circles-and-blocks).

::inkline-example{example="skeleton/SkeletonPlayground" title="Skeleton playground" controls :height="215"}
::

| Aspect    | Skeleton                                                                             |
| --------- | ------------------------------------------------------------------------------------ |
| Element   | `<span>`, so it can go inside a paragraph                                            |
| Role      | None. It's hidden from assistive technologies                                        |
| Name      | None                                                                                 |
| Keyboard  | None, since it can't be focused                                                      |
| States    | None. The page shows the skeleton or the content                                     |
| Shapes    | `text`, `circle` and `block`                                                         |
| Size      | A line is as tall as the text around it. A class sizes a circle or a block           |
| Parts     | The root, and a line for each line of text                                           |
| Animation | Two pulses in 4 seconds, then it rests. None with reduced motion                     |
| Announces | Nothing. The page has one status message for the whole region                        |
| WCAG 2.2  | 1.4.11, 2.2.2, 2.4.3, 2.4.6 and 4.1.3                                                |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A skeleton meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Skeleton, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like saying what's loading, so they're the ones to check when you review a screen.

**Both** rules need the two to work together, and there's only one: nothing moves when the content arrives. The Skeleton's lines are as tall as your text, as long as you ask for the right number of them.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and four of the rules rest on it and name the success criteria behind them. One comes from **WAI-ARIA**. The rest are our own **Open Components** rules, like a shorter last line.

A rule that asks for more than its criterion says **beyond** in its basis. There are five, and one is `skeleton/visible-fill`. WCAG gives no contrast for a skeleton, so we set one.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/skeleton/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/skeleton/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/skeleton/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/skeleton/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Skeleton.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Skeleton.vue]
<script setup lang="ts">
import { computed } from "vue";

export interface SkeletonProps {
  /** What it stands in for: lines of text, something round like an avatar, or a box like an image. */
  shape?: "text" | "circle" | "block";
  /** How many lines of text it draws. A circle and a block have none. */
  lines?: number;
}

const { shape = "text", lines = 1 } = defineProps<SkeletonProps>();

// A whole number of lines, and at least one. A count that isn't a number, or that never
// ends, is one line too, since the placeholder has to show something.
const lineCount = computed(() => (Number.isFinite(lines) ? Math.max(1, Math.floor(lines)) : 1));
</script>

<template>
  <!-- A <span>, so it can go inside a paragraph, where the text will be. It's hidden from
       assistive technologies, and the page's status message says what's loading. -->
  <span class="skeleton" aria-hidden="true" :data-shape="shape">
    <template v-if="shape === 'text'">
      <span v-for="line in lineCount" :key="line" data-slot="line" />
    </template>
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The skeleton's styles go in `components`, so they
   win over the resets in `base`, and give way to utilities and to any style outside a
   layer, like a class of yours that sets its size. */
@layer theme, base, components, utilities;

@layer components {
  .skeleton {
    /* See-through, so it has at least 1.4:1 on a page and on a card, in light and dark mode. */
    --skeleton--background: color-mix(in srgb, var(--color--neutral) 20%, transparent);
    --skeleton--radius: 0.25rem;

    display: block;
    box-sizing: border-box;
  }

  /* A line holds a zero-width space, so it's a real line of the text around it, and exactly
     as tall. The bar is painted over it and takes no room. */
  .skeleton > [data-slot="line"] {
    position: relative;
    display: block;
  }
  .skeleton > [data-slot="line"]::before {
    content: "\200b";
  }
  .skeleton > [data-slot="line"]::after {
    content: "";
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc(50% - 0.375em);
    block-size: 0.75em;
    border-radius: var(--skeleton--radius);
    background-color: var(--skeleton--background);
  }
  /* The last of several lines ends early, as in a paragraph. */
  .skeleton > [data-slot="line"]:last-child:not(:first-child) {
    inline-size: 60%;
  }

  /* A width is all a circle needs. */
  .skeleton[data-shape="circle"] {
    --skeleton--radius: 50%;

    flex-shrink: 0;
    width: 2.5rem;
    /* A row that stretches its items leaves it round, which it wouldn't with `auto`. */
    height: fit-content;
    aspect-ratio: 1;
  }
  /* A block fills its container, so it needs a height from there or from a class. */
  .skeleton[data-shape="block"] {
    --skeleton--radius: 0.375rem;

    width: 100%;
    height: 100%;
  }
  .skeleton:is([data-shape="circle"], [data-shape="block"]) {
    border-radius: var(--skeleton--radius);
    background-color: var(--skeleton--background);
  }

  /* Two pulses of 2 seconds, then it rests. Anything that moves for over 5 seconds beside
     other content needs a way to stop it. */
  @media (prefers-reduced-motion: no-preference) {
    .skeleton {
      animation: skeleton-pulse 2s ease-in-out 2;
    }
  }
  @keyframes skeleton-pulse {
    50% {
      opacity: 0.5;
    }
  }

  /* With more contrast, the fill has at least 3:1 and doesn't fade. */
  @media (prefers-contrast: more) {
    .skeleton {
      --skeleton--background: color-mix(in srgb, var(--color--neutral) 55%, transparent);

      animation: none;
    }
  }

  /* Forced colors mode drops every background but a system color. */
  @media (forced-colors: active) {
    .skeleton:is([data-shape="circle"], [data-shape="block"]),
    .skeleton > [data-slot="line"]::after {
      background-color: GrayText;
    }
  }
}
</style>
```

```ts [Skeleton.test.ts]
import { render } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Skeleton from "./Skeleton.vue";

// It has no role and no name to find it by, which is the point, so the tests look for its class.
const skeleton = () => document.querySelector<HTMLElement>(".skeleton")!;
const lines = () => skeleton().querySelectorAll('[data-slot="line"]');

describe("Skeleton", () => {
  it.each(["text", "circle", "block"] as const)(
    "skeleton/decorative: hides a %s from assistive technologies, with no role, no name and no text",
    (shape) => {
      render(Skeleton, { props: { shape } });

      expect(skeleton().tagName).toBe("SPAN");
      expect(skeleton()).toHaveAttribute("aria-hidden", "true");
      expect(skeleton()).not.toHaveAttribute("role");
      expect(skeleton()).not.toHaveAttribute("aria-label");
      expect(skeleton().textContent).toBe("");
    },
  );

  it("skeleton/nothing-interactive: has nothing to focus or press", () => {
    render(Skeleton, { props: { lines: 3 } });

    const elements = [skeleton(), ...skeleton().querySelectorAll<HTMLElement>("*")];
    expect(elements.map((element) => element.tagName)).toEqual(["SPAN", "SPAN", "SPAN", "SPAN"]);
    for (const element of elements) {
      expect(element).not.toHaveAttribute("tabindex");
      element.focus();
      expect(element).not.toHaveFocus();
    }
  });

  it.each([
    { given: undefined, drawn: 1 },
    { given: 1, drawn: 1 },
    { given: 3, drawn: 3 },
    { given: 2.7, drawn: 2 },
    { given: 0.5, drawn: 1 },
    { given: 0, drawn: 1 },
    { given: -1, drawn: 1 },
    { given: Number.NaN, drawn: 1 },
    // An array this long would throw, and take the page down with it.
    { given: Number.POSITIVE_INFINITY, drawn: 1 },
  ])("skeleton/lines: draws $drawn when lines is $given", ({ given, drawn }) => {
    render(Skeleton, { props: { lines: given } });

    expect(lines()).toHaveLength(drawn);
  });

  it.each(["circle", "block"] as const)("skeleton/lines: gives a %s none, whatever lines says", (shape) => {
    render(Skeleton, { props: { shape, lines: 3 } });

    expect(skeleton().childElementCount).toBe(0);
  });

  it("skeleton/root-attributes: puts attributes, a class and refs on the root", () => {
    const instance = ref<{ $el: HTMLElement }>();
    render({
      render: () => h(Skeleton, { ref: instance, id: "photo", class: "photo", "data-test": "photo", shape: "circle" }),
    });

    expect(skeleton()).toHaveAttribute("id", "photo");
    expect(skeleton()).toHaveClass("skeleton", "photo");
    expect(skeleton()).toHaveAttribute("data-test", "photo");
    expect(instance.value?.$el).toBe(skeleton());
  });

  it("skeleton/stateless: sets no timer, announces nothing and shows the props it's given last", async () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(Skeleton, { props: { lines: 3 } });
      expect(vi.getTimerCount()).toBe(0);
      expect(document.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();

      await rerender({ lines: 2 });
      expect(lines()).toHaveLength(2);
      await rerender({ shape: "circle" });
      expect(lines()).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("skeleton/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const first = render(Skeleton, { props: { lines: 3 } }).container.innerHTML;
    const second = render(Skeleton, { props: { lines: 3 } }).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("skeleton/data-attributes: marks its shape and each of its lines", async () => {
    const { rerender } = render(Skeleton, { props: { lines: 2 } });

    expect(skeleton()).toHaveAttribute("data-shape", "text");
    expect([...skeleton().children].map((part) => part.getAttribute("data-slot"))).toEqual(["line", "line"]);

    for (const shape of ["circle", "block"] as const) {
      await rerender({ shape });
      expect(skeleton()).toHaveAttribute("data-shape", shape);
    }
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2: aria-hidden](https://www.w3.org/TR/wai-aria-1.2/#aria-hidden), for keeping the shapes out of the accessibility tree
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the 3:1, and [the W3C's discussion of skeletons](https://github.com/w3c/wcag/issues/2048), which closed with no ruling on whether they need it
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for the 5 seconds, and for when a loading animation is essential
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for keeping focus where it is
- [Understanding SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), and [axe: empty-heading](https://dequeuniversity.com/rules/axe/4.11/empty-heading), for headings that say something
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for announcing the start and the end
- [Adrian Roselli: more accessible skeletons](https://adrianroselli.com/2020/11/more-accessible-skeletons.html), for hiding the shapes, their contrast, forced colors and an animation that stops
- [Gerard K. Cohen: aria-busy is not your friend](https://www.gerardkcohen.me/writing/2025/aria-busy-not-your-friend.html), for how little screen readers do with `aria-busy`
- [Chrome's guide to skeletons](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/skeleton), for `GrayText`, for moving only when people have no preference and for messages that VoiceOver skips
- [Nielsen Norman Group: Skeleton Screens](https://www.nngroup.com/articles/skeleton-screens/) and [Progress Indicators](https://www.nngroup.com/articles/progress-indicators/), for the waits of 1 and 10 seconds
- [Primer: Loading](https://primer.style/product/ui-patterns/loading/), for showing nothing under a second, and for an error with a way to try again
- [web.dev: Cumulative Layout Shift](https://web.dev/articles/cls) and [how to optimize it](https://web.dev/articles/optimize-cls), for reserving the space
- [Viget: a bone to pick with skeleton screens](https://www.viget.com/articles/a-bone-to-pick-with-skeleton-screens) and [Bill Chung: everything you need to know about skeleton screens](https://www.breakfreegraphics.com/design-blog/everything-you-need-to-know-about-skeleton-screens/), for two studies that disagree on how long a wait feels
- [MUI: Skeleton](https://mui.com/material-ui/react-skeleton/), [Chakra UI: Skeleton](https://chakra-ui.com/docs/components/skeleton) and [Radix Themes: Skeleton](https://www.radix-ui.com/themes/docs/components/skeleton), for shapes, a line count and the `loading` prop we left out
