---
title: Chip
description: How to build a chip that puts a count or a dot on the corner of a button, an icon or an avatar, and gives screen reader users the same news.
seo:
  title: "Accessible Chip - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Chips put a count or a dot on the corner of something else, like the number of unread messages on a bell. People notice it without opening anything. Some design systems give this name to a small label that people remove or select. Ours does neither: removing is the [Tag](/docs/components/tag)'s job, and selecting is the [Toggle Group](/docs/components/toggle-group)'s.

It's a few pixels on the edge of a button, and it's easy to get wrong for everyone who can't see it. Think of a bell with a red "5" that a screen reader calls "Notifications", a dot that swallows the press meant for the button under it, or a count that clears and takes the button and your keyboard user's place with it.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/chip/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a chip looks, from its parts and its colors to its sizes, its corners and the ring that sets it apart from what it marks.
:::

:::card{to="/docs/components/chip/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a chip behaves for every person, from the name that says the count to presses that go through, zero and who announces a change.
:::

:::card{to="/docs/components/chip/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Chip, with eight typed props, one slot, no events and a warning when a count goes unsaid.
:::

:::card{to="/docs/components/chip/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a chip, from the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

Every example on these pages runs on our reference implementation. The code under each one comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Chip with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/chip/ax#deterministic).

A count that sits in the text, a heading or a tab is a [Badge](/docs/components/badge). [Which one to use](/docs/components/chip/ux#which-one-to-use) has the whole list.

::chip-playground
::

| Aspect    | Chip                                                                                      |
| --------- | ----------------------------------------------------------------------------------------- |
| Element   | A `<span>` around what it marks, with the indicator in a second `<span>`                  |
| Role      | None                                                                                      |
| Name      | None. What it marks says the count in its own name, like "Notifications, 5 unread"        |
| Shows     | A short text, a dot or nothing                                                            |
| Keyboard  | None. It isn't focusable, and `Tab` goes to what it marks                                 |
| Presses   | They go through the indicator to what it marks                                            |
| Announced | Never. The page announces a change that people caused                                     |
| Corners   | `top-start`, `top-end`, `bottom-start` and `bottom-end`, which follow the text's direction |
| Variants  | `solid` and `soft`                                                                        |
| Colors    | `primary`, `secondary`, `neutral`, `success`, `info`, `warning` and `error`               |
| Sizes     | `xs`, `sm`, `md`, `lg` and `xl`                                                           |
| Pattern   | None in the APG                                                                           |
| WCAG 2.2  | 1.1.1, 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.4.7, 2.5.3 and 4.1.3                        |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A chip meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Chip, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like saying the count in the button's name, and you check those when you review a screen. No rule here has the scope **Both**.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and nine of the rules name the success criteria behind them. One comes from **WAI-ARIA** and one from **HTML**. The rest are our own **Open Components** rules, like letting presses through.

A rule that asks for more than its criterion says **beyond** in its basis. There's one, `chip/name-has-the-text`. WCAG asks a control's name to contain its visible label, and it doesn't say whether a count on the corner is part of that label. We treat it as one.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/chip/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/chip/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/chip/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/chip/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Chip.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. Some of them read the stylesheet from `app/reference/chip/Chip.vue`, so change that path to yours.

::code-collapse
:::code-group
```vue [Chip.vue]
<script lang="ts">
/** The controls whose name a chip inside them is part of. */
const CONTROLS = "a, button, summary, [role='button'], [role='link'], [role='tab'], [role^='menuitem']";

/** What a screen reader gets from a node, close enough to look for a count in it. */
function spoken(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  const element = node as Element;
  if (node.nodeType !== Node.ELEMENT_NODE || element.getAttribute("aria-hidden") === "true") {
    return "";
  }
  // These replace everything inside the element.
  const label = element.getAttribute("aria-label") || element.getAttribute("alt");
  return label || [...element.childNodes].map(spoken).join(" ").trim() || (element.getAttribute("title") ?? "");
}

/** Whether what the chip marks, or the control around it, says the count in its name. */
function says(root: Element, count: string) {
  const scope = root.closest(CONTROLS) ?? root;
  // These take their name from elsewhere on the page, so there's nothing here to compare.
  if (scope.matches("[aria-labelledby]") || scope.querySelector("[aria-labelledby]")) {
    return true;
  }
  // As a whole number, so "5" isn't found in "15 unread", "1.5" or "5+".
  const text = count.trim().replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(`(?<!\\p{N}|\\p{N}[.,])${text}(?![\\p{N}+]|[.,]\\p{N})`, "iu").test(spoken(scope));
}
</script>

<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from "vue";

export interface ChipProps {
  /** What the indicator shows, like "5" or "99+". Without it or `dot`, there's no indicator. */
  label?: string;
  /** Shows a dot when there's no `label`. */
  dot?: boolean;
  /** The corner it sits on. The start and the end follow the text's direction. */
  position?: "top-start" | "top-end" | "bottom-start" | "bottom-end";
  /** What it means. The name of what it marks has to say it too. */
  color?: "primary" | "secondary" | "neutral" | "success" | "info" | "warning" | "error";
  /** How much it stands out. */
  variant?: "solid" | "soft";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** The shape of what it marks, so the indicator sits on its edge. */
  shape?: "square" | "circle";
  /** Keeps the indicator inside the corner, for a parent that cuts off what overflows. */
  inset?: boolean;
}

const {
  label,
  dot = false,
  position = "top-end",
  color = "primary",
  variant = "solid",
  size = "md",
  shape = "square",
  inset = false,
} = defineProps<ChipProps>();

defineSlots<{
  /** What it marks, like a button. Its name says the count, or what the dot means. */
  default?: () => unknown;
}>();

if (import.meta.env.DEV) {
  const root = useTemplateRef<HTMLElement>("root");
  const check = () => {
    if (root.value && label && !says(root.value, label)) {
      console.warn(
        `[Chip] shows "${label}" and what it marks doesn't say it, so screen reader users miss it: put it in that element's name, like "Notifications, 5 unread".`,
        root.value,
      );
    }
  };
  onMounted(check);
  // Once the page shows the new count, so the new name is there to read.
  watch(() => label, check, { flush: "post" });
}
</script>

<template>
  <!-- Only spans, with no role, so it's valid around a button and around an icon inside one. It
       stays when there's nothing to show, so what it marks is never rebuilt and keeps its focus. -->
  <span ref="root" class="chip">
    <slot />
    <!-- Hidden, since what it marks says the count in its own name. It isn't a live region: the
         page announces changes. -->
    <span
      v-if="label || dot"
      data-slot="indicator"
      :data-position="position"
      :data-dot="label ? undefined : ''"
      :data-color="color"
      :data-variant="variant"
      :data-size="size"
      :data-shape="shape"
      :data-inset="inset ? '' : undefined"
      aria-hidden="true"
      >{{ label }}</span
    >
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The chip's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style of yours outside a layer. */
@layer theme, base, components, utilities;

@layer components {
  .chip {
    /* What the corners are measured from, as large as what it marks. It clips nothing. */
    position: relative;
    display: inline-flex;
    vertical-align: middle;
  }

  .chip > [data-slot="indicator"] {
    position: absolute;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border: 1px solid;
    border-radius: 999px;
    /* A ring in the page's color, so its edge has one color to contrast with, whatever it marks. */
    box-shadow: 0 0 0 2px Canvas;
    font-family: inherit;
    font-weight: 600;
    font-style: normal;
    font-variant-numeric: tabular-nums;
    letter-spacing: normal;
    line-height: 1;
    text-transform: none;
    white-space: nowrap;
    /* Presses go to what it marks. */
    pointer-events: none;
    user-select: none;
  }

  /* Sizes. Each height is a minimum in rem, so the indicator grows with larger text. The negative
     margin is half of it, which puts the indicator's middle, and not its edge, on the corner's
     point below. Only the two sides by the corner have an inset, so the other two do nothing. */
  .chip > [data-size="xs"] {
    min-width: 0.75rem;
    min-height: 0.75rem;
    margin: -0.375rem;
    padding-inline: 0.125rem;
    font-size: 0.5625rem;
  }
  .chip > [data-size="sm"] {
    min-width: 0.875rem;
    min-height: 0.875rem;
    margin: -0.4375rem;
    padding-inline: 0.125rem;
    font-size: 0.625rem;
  }
  .chip > [data-size="md"] {
    min-width: 1rem;
    min-height: 1rem;
    margin: -0.5rem;
    padding-inline: 0.1875rem;
    font-size: 0.6875rem;
  }
  .chip > [data-size="lg"] {
    min-width: 1.25rem;
    min-height: 1.25rem;
    margin: -0.625rem;
    padding-inline: 0.25rem;
    font-size: 0.75rem;
  }
  .chip > [data-size="xl"] {
    min-width: 1.5rem;
    min-height: 1.5rem;
    margin: -0.75rem;
    padding-inline: 0.3125rem;
    font-size: 0.875rem;
  }

  /* A dot has no text, so it's smaller than a count of the same size. */
  .chip > [data-dot] {
    padding: 0;
  }
  .chip > [data-dot][data-size="xs"] {
    min-width: 0.375rem;
    min-height: 0.375rem;
    margin: -0.1875rem;
  }
  .chip > [data-dot][data-size="sm"] {
    min-width: 0.5rem;
    min-height: 0.5rem;
    margin: -0.25rem;
  }
  .chip > [data-dot][data-size="md"] {
    min-width: 0.625rem;
    min-height: 0.625rem;
    margin: -0.3125rem;
  }
  .chip > [data-dot][data-size="lg"] {
    min-width: 0.75rem;
    min-height: 0.75rem;
    margin: -0.375rem;
  }
  .chip > [data-dot][data-size="xl"] {
    min-width: 0.875rem;
    min-height: 0.875rem;
    margin: -0.4375rem;
  }

  /* Corners. Each holds the indicator by its two outer sides, so a longer count grows inward. The
     point is 4px in from a square's corner, past the curve of the roundest Button's, which is 3.5px
     in, so a press in the middle lands on what it marks. */
  .chip > [data-position="top-start"] {
    inset-block-start: 0.25rem;
    inset-inline-start: 0.25rem;
  }
  .chip > [data-position="top-end"] {
    inset-block-start: 0.25rem;
    inset-inline-end: 0.25rem;
  }
  .chip > [data-position="bottom-start"] {
    inset-block-end: 0.25rem;
    inset-inline-start: 0.25rem;
  }
  .chip > [data-position="bottom-end"] {
    inset-block-end: 0.25rem;
    inset-inline-end: 0.25rem;
  }

  /* The corner of a circle's box is outside the circle. Its edge is 14.65% in from both sides, and
     the point is 1px further, so a press there can't round to the outside. */
  .chip > [data-shape="circle"][data-position="top-start"] {
    inset-block-start: calc(14.65% + 0.0625rem);
    inset-inline-start: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="top-end"] {
    inset-block-start: calc(14.65% + 0.0625rem);
    inset-inline-end: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="bottom-start"] {
    inset-block-end: calc(14.65% + 0.0625rem);
    inset-inline-start: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="bottom-end"] {
    inset-block-end: calc(14.65% + 0.0625rem);
    inset-inline-end: calc(14.65% + 0.0625rem);
  }

  /* With no margin, all of it is inside what it marks, and 4px leaves room for the ring. */
  .chip > [data-slot="indicator"][data-size][data-inset] {
    margin: 0;
  }

  /* Colors. The fill is the color's own on `solid`, and a tint of it on `soft`, which is opaque,
     since a chip sits on other things. The edge takes the shade for text in both, since a fill
     like the warning's yellow is too light to see on white. */
  .chip > [data-variant="solid"][data-color="primary"] {
    border-color: var(--color--primary-text);
    background-color: var(--color--primary);
    color: var(--color--primary-contrast);
  }
  .chip > [data-variant="solid"][data-color="secondary"] {
    border-color: var(--color--secondary-text);
    background-color: var(--color--secondary);
    color: var(--color--secondary-contrast);
  }
  .chip > [data-variant="solid"][data-color="neutral"] {
    border-color: var(--color--neutral-text);
    background-color: var(--color--neutral);
    color: var(--color--neutral-contrast);
  }
  .chip > [data-variant="solid"][data-color="success"] {
    border-color: var(--color--success-text);
    background-color: var(--color--success);
    color: var(--color--success-contrast);
  }
  .chip > [data-variant="solid"][data-color="info"] {
    border-color: var(--color--info-text);
    background-color: var(--color--info);
    color: var(--color--info-contrast);
  }
  .chip > [data-variant="solid"][data-color="warning"] {
    border-color: var(--color--warning-text);
    background-color: var(--color--warning);
    color: var(--color--warning-contrast);
  }
  .chip > [data-variant="solid"][data-color="error"] {
    border-color: var(--color--error-text);
    background-color: var(--color--error);
    color: var(--color--error-contrast);
  }
  .chip > [data-variant="soft"][data-color="primary"] {
    background-color: color-mix(in srgb, var(--color--primary) 12%, Canvas);
    color: var(--color--primary-text);
  }
  .chip > [data-variant="soft"][data-color="secondary"] {
    background-color: color-mix(in srgb, var(--color--secondary) 12%, Canvas);
    color: var(--color--secondary-text);
  }
  .chip > [data-variant="soft"][data-color="neutral"] {
    background-color: color-mix(in srgb, var(--color--neutral) 12%, Canvas);
    color: var(--color--neutral-text);
  }
  .chip > [data-variant="soft"][data-color="success"] {
    background-color: color-mix(in srgb, var(--color--success) 12%, Canvas);
    color: var(--color--success-text);
  }
  .chip > [data-variant="soft"][data-color="info"] {
    background-color: color-mix(in srgb, var(--color--info) 12%, Canvas);
    color: var(--color--info-text);
  }
  .chip > [data-variant="soft"][data-color="warning"] {
    background-color: color-mix(in srgb, var(--color--warning) 12%, Canvas);
    color: var(--color--warning-text);
  }
  .chip > [data-variant="soft"][data-color="error"] {
    background-color: color-mix(in srgb, var(--color--error) 12%, Canvas);
    color: var(--color--error-text);
  }

  /* Forced colors mode drops the fill and the ring, and keeps the edge. A dot is filled in a
     system color, or it would be an empty ring. */
  @media (forced-colors: active) {
    .chip > [data-slot="indicator"][data-variant] {
      border-color: CanvasText;
    }
    .chip > [data-dot][data-variant][data-color] {
      background-color: CanvasText;
    }
  }
}
</style>
```

```ts [Chip.test.ts]
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Chip from "./Chip.vue";

const bell = () => h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, [h("path", { d: "M6 8h12" })]);
const button = (name: string) => () => h("button", { type: "button", "aria-label": name }, [bell()]);
const indicator = (container: Element) => container.querySelector("[data-slot='indicator']");

// jsdom has no layout, so what only shows in a browser is read from the stylesheet.
const styles = readFileSync("app/reference/chip/Chip.vue", "utf8")
  .split("<style scoped>")[1]!
  .replaceAll(/\/\*[\s\S]*?\*\//g, "");

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
});

describe("chip/nothing-to-show", () => {
  it("shows its label, a dot without one, and no indicator with neither", async () => {
    const { container, rerender } = render(Chip, {
      props: { label: "5", dot: true },
      slots: { default: button("Notifications, 5 unread") },
    });
    expect(indicator(container)).toHaveTextContent(/^5$/);
    expect(indicator(container)).not.toHaveAttribute("data-dot");

    await rerender({ label: "", dot: true });
    expect(indicator(container)).toBeEmptyDOMElement();
    expect(indicator(container)).toHaveAttribute("data-dot", "");

    await rerender({ label: "", dot: false });
    expect(indicator(container)).not.toBeInTheDocument();
    await rerender({ label: undefined, dot: false });
    expect(indicator(container)).not.toBeInTheDocument();
  });
});

describe("chip/keeps-what-it-marks", () => {
  it("keeps the same button, with its focus, as the count clears and comes back", async () => {
    const { container, rerender } = render(Chip, {
      props: { label: "5" },
      slots: { default: button("Notifications, 5 unread") },
    });
    const marked = screen.getByRole("button");
    marked.focus();

    await rerender({ label: "" });
    expect(indicator(container)).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toBe(marked);
    expect(marked).toHaveFocus();

    await rerender({ label: "99+" });
    expect(indicator(container)).toHaveTextContent(/^99\+$/);
    expect(screen.getByRole("button")).toBe(marked);
    expect(marked).toHaveFocus();
  });
});

describe("chip/press-through", () => {
  it("takes no presses, so they go to what's under it", () => {
    expect(styles).toMatch(/\[data-slot="indicator"\] \{[^}]*pointer-events: none;/);
  });
});

describe("chip/not-focusable", () => {
  it("adds no stop of its own to the tab order", async () => {
    const user = userEvent.setup();
    const { container } = render(Chip, { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } });

    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(container.querySelector("[tabindex]")).not.toBeInTheDocument();
  });
});

describe("chip/mirrors-in-rtl", () => {
  it("is placed by its start and end alone, with no left, right or translate", () => {
    expect(styles).not.toMatch(/\b(left|right|translate)\b/);
    for (const [block, inline] of [["start", "start"], ["start", "end"], ["end", "start"], ["end", "end"]]) {
      const position = `${block === "start" ? "top" : "bottom"}-${inline}`;
      const rules = [...styles.matchAll(new RegExp(`\\[data-position="${position}"\\] \\{([^}]*)\\}`, "g"))];
      expect(rules).toHaveLength(2);
      for (const [, body] of rules) {
        expect(body!.match(/inset-[a-z-]+/g)).toEqual([`inset-block-${block}`, `inset-inline-${inline}`]);
      }
    }
  });
});

describe("chip/on-the-edge", () => {
  const CORNERS = ["top-start", "top-end", "bottom-start", "bottom-end"];
  // How far in from its box a rounded corner's curve is on the diagonal, as a part of the radius.
  const CURVE = 1 - Math.SQRT1_2;
  const insets = (selector: string) => {
    const rule = styles.split(`${selector} {`)[1]!.split("}")[0]!;
    return [...rule.matchAll(/inset-\S+: (.+);/g)].map((match) => match[1]!);
  };

  it("has its middle past the curve of the roundest Button", () => {
    const button = readFileSync("app/reference/button/Button.vue", "utf8");
    const radii = [...button.matchAll(/--button--radius: ([\d.]+)rem;/g)].map((match) => Number(match[1]));
    expect(radii.length).toBeGreaterThan(1);

    for (const corner of CORNERS) {
      const points = insets(`.chip > [data-position="${corner}"]`);
      expect(points).toHaveLength(2);
      for (const point of points) {
        expect(point).toMatch(/^[\d.]+rem$/);
        expect(Number.parseFloat(point)).toBeGreaterThan(Math.max(...radii) * CURVE);
      }
    }
  });

  it("has its middle inside a circle's edge, and not on it", () => {
    for (const corner of CORNERS) {
      const points = insets(`.chip > [data-shape="circle"][data-position="${corner}"]`);
      expect(points).toHaveLength(2);
      for (const point of points) {
        const [, edge, inside] = /^calc\(([\d.]+)% \+ ([\d.]+)rem\)$/.exec(point) ?? [];
        expect(Number(edge)).toBeCloseTo((CURVE / 2) * 100, 1);
        expect(Number(inside)).toBeGreaterThan(0);
      }
    }
  });
});

describe("chip/resizable", () => {
  it("has a minimum height in rem at every size, and never a fixed one", () => {
    expect(styles.match(/min-height: [\d.]+rem;/g)).toHaveLength(10);
    expect(styles).not.toMatch(/[\s;{](width|height|max-width|max-height|overflow):/);
  });
});

describe("chip/forced-colors", () => {
  it("keeps its edge, and fills a dot, in a system color", () => {
    const forced = styles.split("@media (forced-colors: active)")[1]!;
    expect(forced).toMatch(/\[data-slot="indicator"\]\[data-variant\] \{\s*border-color: CanvasText;/);
    expect(forced).toMatch(/\[data-dot\]\[data-variant\]\[data-color\] \{\s*background-color: CanvasText;/);
  });
});

describe("chip/root-element", () => {
  it("renders the wrapper itself, so classes, attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onPointerenter = vi.fn();
    const chip = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () =>
        h(Chip, { ref: chip, id: "bell", class: "toolbar-chip", dir: "rtl", dot: true, onPointerenter }, { default: button("Notifications, new") }),
    });

    const root = container.firstElementChild!;
    expect(container.children).toHaveLength(1);
    expect(root).toHaveAttribute("id", "bell");
    expect(root).toHaveClass("chip", "toolbar-chip");
    expect(root).toHaveAttribute("dir", "rtl");
    await user.hover(root);
    expect(onPointerenter).toHaveBeenCalled();
    expect(chip.value?.$el).toBe(root);
  });
});

describe("chip/phrasing-element", () => {
  it("renders only spans, so it's valid around an icon inside a button", () => {
    render({
      render: () => h("button", { type: "button", "aria-label": "Notifications, 5 unread" }, [h(Chip, { label: "5" }, { default: bell })]),
    });

    const own = [...screen.getByRole("button").querySelectorAll(".chip, .chip > [data-slot]")];
    expect(own.map((element) => element.tagName)).toEqual(["SPAN", "SPAN"]);
  });
});

describe("chip/hidden-indicator", () => {
  it("leaves the count to the name of what it marks, and is never a live region", () => {
    const { container } = render({
      render: () => [
        h(Chip, { label: "5" }, { default: () => h("button", { type: "button" }, "Inbox, 5 unread") }),
        h("button", { type: "button" }, [h(Chip, { label: "3" }, { default: bell }), "Chat, 3 unread"]),
        h(Chip, { dot: true }, { default: button("Notifications, new") }),
      ],
    });

    expect(screen.getByRole("button", { name: "Inbox, 5 unread" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chat, 3 unread" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notifications, new" })).toBeInTheDocument();
    const indicators = [...container.querySelectorAll("[data-slot='indicator']")];
    expect(indicators.map((element) => element.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    expect(container.querySelector("[role], [aria-live]")).not.toBeInTheDocument();
  });
});

describe("chip/data-attributes", () => {
  it("marks the indicator with its slot, its corner and its look", () => {
    const { container } = render(Chip, {
      props: { dot: true, position: "bottom-start", color: "error", variant: "soft", size: "lg", shape: "circle", inset: true },
      slots: { default: button("Notifications, new") },
    });

    const expected = {
      "data-slot": "indicator",
      "data-position": "bottom-start",
      "data-dot": "",
      "data-color": "error",
      "data-variant": "soft",
      "data-size": "lg",
      "data-shape": "circle",
      "data-inset": "",
    };
    for (const [name, value] of Object.entries(expected)) {
      expect(indicator(container)).toHaveAttribute(name, value);
    }
  });

  it("is a solid primary md on a square's top end corner by default", () => {
    const { container } = render(Chip, { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } });

    const own = Object.fromEntries(
      indicator(container)!
        .getAttributeNames()
        .filter((name) => name.startsWith("data-") && !name.startsWith("data-v-"))
        .map((name) => [name, indicator(container)!.getAttribute(name)]),
    );
    expect(own).toEqual({
      "data-slot": "indicator",
      "data-position": "top-end",
      "data-color": "primary",
      "data-variant": "solid",
      "data-size": "md",
      "data-shape": "square",
    });
  });
});

describe("chip/deterministic-dom", () => {
  it("renders the same markup every time, and on the server, with no generated ids", async () => {
    const options = { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } };
    const first = render(Chip, options).container.innerHTML;
    const second = render(Chip, options).container.innerHTML;
    expect(second).toBe(first);
    expect(first).not.toMatch(/\sid=/);

    const plain = (html: string) => {
      const box = document.createElement("div");
      box.innerHTML = html.replaceAll(/<!--[\s\S]*?-->/g, "");
      return box;
    };
    const server = await renderToString(createSSRApp({ render: () => h(Chip, options.props, options.slots) }));
    expect(plain(server).isEqualNode(plain(first))).toBe(true);
  });
});

describe("chip/warns-in-development", () => {
  const marked = (label: string, content: () => unknown) => render({ render: () => h(Chip, { label }, { default: content }) });

  it.each([
    ["an aria-label", "5", button("Notifications, 5 unread")],
    ["its text", "99+", () => h("button", "Notifications, 99+ unread")],
    ["an image's alt", "3", () => h("img", { alt: "Ada Lovelace, 3 unread" })],
    ["a title", "3", () => h("button", { title: "Chat, 3 unread" }, [bell()])],
    ["text with no spaces", "5", button("通知、5件の未読")],
    ["another case", "New", button("Notifications, new")],
    ["a name from elsewhere on the page", "5", () => h("button", { "aria-labelledby": "elsewhere" }, [bell()])],
  ])("stays quiet when %s says it", (_, label, content) => {
    marked(label, content);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ["the name leaves it out", "5", button("Notifications")],
    ["it's only part of another number", "5", button("Notifications, 15 unread")],
    ["it's only part of a decimal", "5", button("Version 1.5")],
    ["it's only the start of a decimal", "5", button("Rated 5.5")],
    ["the name drops its plus", "99+", button("Notifications, 99 unread")],
    ["the name adds a plus", "99", button("Notifications, 99+ unread")],
    ["an aria-label replaces the text that says it", "5", () => h("button", { "aria-label": "Notifications" }, "5 unread")],
    ["only hidden text says it", "5", () => h("button", ["Inbox", h("span", { "aria-hidden": "true" }, "5 unread")])],
  ])("warns when %s", (_, label, content) => {
    marked(label, content);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`[Chip] shows "${label}"`), expect.any(HTMLElement));
  });

  it("reads the name of the button around it, and not its neighbor's", () => {
    render({
      render: () => h("button", { type: "button", "aria-label": "Inbox, 5 unread" }, [h(Chip, { label: "5" }, { default: bell })]),
    });
    render({
      render: () => h("button", { type: "button", "aria-labelledby": "elsewhere" }, [h(Chip, { label: "5" }, { default: bell })]),
    });
    expect(warn).not.toHaveBeenCalled();

    render({
      render: () =>
        h("div", { role: "toolbar" }, [
          h("button", { type: "button" }, "Top 5"),
          h(Chip, { label: "5" }, { default: button("Notifications") }),
        ]),
    });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("checks a count that arrives later, against the name it arrives with", async () => {
    const { rerender } = render(
      { props: ["label", "name"], render: (page: { label?: string; name: string }) => h(Chip, { label: page.label }, { default: button(page.name) }) },
      { props: { name: "Notifications" } },
    );
    expect(warn).not.toHaveBeenCalled();

    await rerender({ label: "5", name: "Notifications, 5 unread" });
    expect(warn).not.toHaveBeenCalled();

    await rerender({ label: "6", name: "Notifications, 5 unread" });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("has nothing to check on a dot", () => {
    render(Chip, { props: { dot: true }, slots: { default: button("Notifications") } });
    expect(warn).not.toHaveBeenCalled();
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#aria-hidden), for when visible content can be hidden from assistive technologies: its meaning has to be exposed somewhere else
- [Accessible Name and Description Computation](https://www.w3.org/TR/accname-1.2/), for a name that only takes what's inside the element
- [ARIA Authoring Practices Guide: names and descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/), for an `aria-label` that replaces what's inside a button
- [HTML Standard: the button element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), which takes only phrasing content, so a chip is made of `<span>` elements
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) and [SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for the words behind a dot
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the count and for the indicator's edge
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for larger text and narrow screens
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the focus ring under the indicator
- [Understanding SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for a name with the text people see
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for a count that changes, and its cart example
- [CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/), for what forced colors replace
- [CSS Logical Properties](https://www.w3.org/TR/css-logical-1/), for corners that follow the text's direction
- [MDN: pointer-events](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events), for presses that go through
- [Nuxt UI: Chip](https://ui.nuxt.com/docs/components/chip), for the name and for a chip that wraps what it marks
- [Material UI: Badge](https://mui.com/material-ui/react-badge/), for a count in the marked element's name, and for round things, and its [Chip](https://mui.com/material-ui/react-chip/), which is a different component
- [HeroUI: Badge](https://v2.heroui.com/docs/components/badge), for the shape of what it marks
- [Ant Design: Badge](https://ant.design/components/badge), for a cap at 99 and no zero
- [Manuel Matuzović: aria-label on generic elements](https://matuzo.at/blog/2026/aria-label-generic-elements), for why the Chip takes no `aria-label`
- [Workday Canvas: Badge](https://canvas.workday.com/components/indicators/badge), for what screen readers say when a live count changes
