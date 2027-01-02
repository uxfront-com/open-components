---
title: Badge
description: How to build a badge that marks a status or a count, that everyone can read without relying on its color, and that agents can check.
seo:
  title: "Accessible Badge - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Badges mark a status or a count, like "New" on a feature or "3" beside an inbox, so people can take it in at a glance. They look like the simplest component there is: a word in a colored pill. The color and the size say a lot to people who can see them. That's why it's easy to miss what everyone else gets.

Think of a red "3" that a screen reader reads as "three", with nothing to say three of what. Or a green dot and a red dot that look the same to a color blind person, or a count that keeps going up and never tells anyone.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/badge/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a badge looks, from its parts and its variants to its colors, its sizes, its icon and the tokens that restyle it.
:::

:::card{to="/docs/components/badge/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a badge reads for every person and setting, from what a count says to how it joins a button's name and who announces a change.
:::

:::card{to="/docs/components/badge/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Badge, with the Button's names, one extra prop for screen readers and no state to manage.
:::

:::card{to="/docs/components/badge/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a badge, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on this page run on the Badge from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Badge with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/badge/ax#deterministic).

Inkline's Badge has the same props and slots as the code here. Its default size is `sm`, and ours is `md`, so an example with no `size` in its code shows an `sm`.

The playground offers two more colors, Inkline's `light` and `dark`. They look the same in both color modes. That's why nobody can read a `light` `outline` badge on a light page, or a `dark` one on a dark page.

A badge marks a status or a count, and nobody acts on it. That's where it ends and the [Tag](/docs/components/tag) begins: a tag says what something is about, and people can remove it or follow it.

::inkline-example{example="badge/BadgePlayground" title="Badge playground" controls :height="420"}
::

| Aspect   | Badge                                                                                              |
| -------- | -------------------------------------------------------------------------------------------------- |
| Element  | `<span>`, so it's valid in a button, a heading and a paragraph                                     |
| Role     | None. It's read as part of what holds it                                                           |
| Name     | None of its own. Its text joins the name of the button, tab or heading around it                   |
| Keyboard | None. It isn't focusable                                                                           |
| States   | None. A change in its text is a new status or a new count                                          |
| Variants | `solid`, `outline`, `soft` and `subtle`                                                            |
| Colors   | `primary`, `secondary`, `neutral`, `success`, `info`, `warning` and `error`                        |
| Sizes    | `xs`, `sm`, `md`, `lg` and `xl`                                                                    |
| Parts    | A leading icon, the label and the accessible label, of which only the label is always there        |
| Pattern  | None in the APG, since there's nothing to press                                                    |
| WCAG 2.2 | 1.1.1, 1.4.1, 1.4.3, 1.4.4, 1.4.11, 2.4.6, 2.5.3, 4.1.2 and 4.1.3                                  |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A badge meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Badge, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like saying what a count counts, so check those when you review a screen.

**Both** rules need the two to work together, like meaning that doesn't rely on color: the Badge shows your text, as long as you give it a word that says the status.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and seven of the rules rest on it and name the success criteria behind them. A few come from **HTML** and **WAI-ARIA**. The rest are our own **Open Components** rules, like leaving a zero out.

A rule that asks for more than its criterion says **beyond** in its basis. There are three, and one is `badge/resizable`. WCAG accepts browser zoom on its own, and we also want a badge to grow for people who raise only their text size.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/badge/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/badge/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/badge/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/badge/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Badge.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Badge.vue]
<script setup lang="ts">
import { onMounted, useSlots, useTemplateRef } from "vue";

export interface BadgeProps {
  /** The visible text, when it's plain text. The default slot takes precedence. */
  label?: string;
  /** What screen readers read in place of the visible text, as a whole phrase, like "3 unread messages" for a "3". */
  accessibleLabel?: string;
  /** Shows only the leading icon. The label is hidden, but screen readers still read it. */
  iconOnly?: boolean;
  /** What the status means. The text has to say it too. */
  color?: "primary" | "secondary" | "neutral" | "success" | "info" | "warning" | "error";
  /** How much the badge stands out. */
  variant?: "solid" | "outline" | "soft" | "subtle";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const {
  label,
  accessibleLabel,
  iconOnly = false,
  color = "neutral",
  variant = "solid",
  size = "md",
} = defineProps<BadgeProps>();

defineSlots<{
  /** The visible text, when it's more than plain text. */
  default?: () => unknown;
  /** An icon before the text, hidden from assistive technologies. */
  leading?: () => unknown;
}>();

const slots = useSlots();
const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  const el = root.value;
  if (import.meta.env.DEV && el) {
    const text = [...el.querySelectorAll(":scope > :not([data-slot='leading'])")].map((part) => part.textContent).join("");
    if (!text.trim()) {
      console.warn("[Badge] has no text, so screen readers can't say what it means: give it a label, even when it only shows an icon.", el);
    }
    if (iconOnly && !slots.leading) {
      console.warn("[Badge] is iconOnly without an icon, so it shows nothing: give it one in the leading slot.", el);
    }
  }
});
</script>

<template>
  <!-- A plain <span>, with no role, so it's read as part of what holds it, and it's valid in a
       button, a heading and a paragraph. It isn't a live region: the page announces changes. -->
  <span
    ref="root"
    class="badge"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    :data-icon-only="iconOnly ? '' : undefined"
  >
    <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
      <slot name="leading" />
    </span>
    <span data-slot="label" :aria-hidden="accessibleLabel ? 'true' : undefined">
      <slot>{{ label }}</slot>
    </span>
    <!-- Hidden text and not an aria-label, which a <span> with no role isn't allowed to have. -->
    <span v-if="accessibleLabel" data-slot="accessible-label">{{ accessibleLabel }}</span>
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The badge's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .badge {
    /* Set per size. */
    --badge--height: 1.5rem;
    --badge--padding: 0.5rem;
    --badge--gap: 0.25rem;
    --badge--font-size: 0.75rem;
    --badge--radius: 999px;
    --badge--icon--size: 0.875rem;
    /* Set per color, from the theme tokens. */
    --badge--fill: var(--color--neutral);
    --badge--fill-contrast: var(--color--neutral-contrast);
    --badge--text: var(--color--neutral-text);
    /* Set per variant, from the three above. */
    --badge--background: transparent;
    --badge--color: var(--badge--text);
    /* Transparent, until forced colors mode draws it as the badge's edge. */
    --badge--border-color: transparent;

    /* The containing block of the hidden text. */
    position: relative;
    /* inline-flex rather than inline, so a button's name doesn't run "Inbox" and "3" together. */
    display: inline-flex;
    /* In a row that's too narrow, the text around it gives way, so its own is never cut off. */
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: var(--badge--gap);
    box-sizing: border-box;
    /* A min-height in rem rather than a height, so the badge grows with larger text. As wide as
       it's tall at least, so a single digit is round. */
    min-height: var(--badge--height);
    min-width: var(--badge--height);
    padding-inline: var(--badge--padding);
    border: 1px solid var(--badge--border-color);
    border-radius: var(--badge--radius);
    background-color: var(--badge--background);
    color: var(--badge--color);
    font-family: inherit;
    font-size: var(--badge--font-size);
    font-weight: 500;
    /* Every digit is as wide, so a count that changes doesn't move what's next to it. */
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    white-space: nowrap;
    vertical-align: middle;
  }

  /* Sizes */
  .badge[data-size="xs"] {
    --badge--height: 1.125rem;
    --badge--padding: 0.25rem;
    --badge--font-size: 0.6875rem;
    --badge--icon--size: 0.75rem;
  }
  .badge[data-size="sm"] {
    --badge--height: 1.25rem;
    --badge--padding: 0.375rem;
    --badge--icon--size: 0.75rem;
  }
  .badge[data-size="lg"] {
    --badge--height: 1.75rem;
    --badge--padding: 0.5rem;
    --badge--font-size: 0.875rem;
    --badge--icon--size: 1rem;
  }
  .badge[data-size="xl"] {
    --badge--height: 2rem;
    --badge--padding: 0.625rem;
    --badge--font-size: 0.875rem;
    --badge--icon--size: 1rem;
  }

  /* Colors */
  .badge[data-color="primary"] {
    --badge--fill: var(--color--primary);
    --badge--fill-contrast: var(--color--primary-contrast);
    --badge--text: var(--color--primary-text);
  }
  .badge[data-color="secondary"] {
    --badge--fill: var(--color--secondary);
    --badge--fill-contrast: var(--color--secondary-contrast);
    --badge--text: var(--color--secondary-text);
  }
  .badge[data-color="success"] {
    --badge--fill: var(--color--success);
    --badge--fill-contrast: var(--color--success-contrast);
    --badge--text: var(--color--success-text);
  }
  .badge[data-color="info"] {
    --badge--fill: var(--color--info);
    --badge--fill-contrast: var(--color--info-contrast);
    --badge--text: var(--color--info-text);
  }
  .badge[data-color="warning"] {
    --badge--fill: var(--color--warning);
    --badge--fill-contrast: var(--color--warning-contrast);
    --badge--text: var(--color--warning-text);
  }
  .badge[data-color="error"] {
    --badge--fill: var(--color--error);
    --badge--fill-contrast: var(--color--error-contrast);
    --badge--text: var(--color--error-text);
  }

  /* Variants, from the most emphasis to the least */
  .badge[data-variant="solid"] {
    --badge--background: var(--badge--fill);
    --badge--color: var(--badge--fill-contrast);
  }
  .badge[data-variant="outline"] {
    --badge--border-color: color-mix(in srgb, currentColor 40%, transparent);
  }
  .badge[data-variant="soft"],
  .badge[data-variant="subtle"] {
    --badge--background: color-mix(in srgb, var(--badge--fill) 12%, transparent);
  }
  .badge[data-variant="subtle"] {
    --badge--border-color: color-mix(in srgb, currentColor 25%, transparent);
  }

  /* Parts */
  .badge > [data-slot="leading"] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--badge--icon--size);
    height: var(--badge--icon--size);
  }
  .badge > [data-slot="leading"] > :slotted(*) {
    width: 100%;
    height: 100%;
  }
  .badge[data-icon-only] {
    padding-inline: 0;
  }

  /* The accessible label, and an icon-only badge's label, are visually hidden, and still read. */
  .badge > [data-slot="accessible-label"],
  .badge[data-icon-only] > [data-slot="label"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* With more contrast, borders are drawn in the text's color at full strength. */
  @media (prefers-contrast: more) {
    .badge[data-variant="outline"],
    .badge[data-variant="subtle"] {
      --badge--border-color: currentColor;
    }
  }

  /* Forced colors mode drops the background, so every badge keeps its edge in a system color. */
  @media (forced-colors: active) {
    .badge {
      --badge--border-color: CanvasText;
    }
  }
}
</style>
```

```ts [Badge.test.ts]
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Badge from "./Badge.vue";

const icon = () => h("svg", { viewBox: "0 0 24 24" }, [h("circle", { cx: 12, cy: 12, r: 4 })]);
const unread = { label: "3", accessibleLabel: "3 unread messages" };

const part = (container: Element, name: string) => container.querySelector(`[data-slot='${name}']`);
const parts = (container: Element) =>
  [...container.querySelectorAll("[data-slot]")].map((element) => element.getAttribute("data-slot"));

describe("badge/plain-text", () => {
  it("is plain text, with no role and no place in the tab order", async () => {
    const user = userEvent.setup();
    const { container } = render(Badge, { props: { label: "New" } });

    const badge = container.firstElementChild!;
    expect(badge).toHaveTextContent(/^New$/);
    expect(badge).not.toHaveAttribute("role");
    expect(badge).not.toHaveAttribute("tabindex");
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("shows what its default slot holds in place of the label", () => {
    const { container } = render(Badge, { props: { label: "New" }, slots: { default: () => h("em", "Beta") } });

    expect(part(container, "label")!.querySelector("em")).toHaveTextContent("Beta");
    expect(container).not.toHaveTextContent("New");
  });
});

describe("badge/phrasing-element", () => {
  it("is a span with only span parts, so it's valid in a button, a heading and a paragraph", () => {
    const { container } = render(Badge, { props: unread, slots: { leading: icon } });

    expect(container.firstElementChild!.tagName).toBe("SPAN");
    expect([...container.querySelectorAll("[data-slot]")].map((element) => element.tagName)).toEqual(["SPAN", "SPAN", "SPAN"]);
  });
});

describe("badge/hidden-text", () => {
  it("reads its accessible label in place of the visible text, from the page and not from aria-label", () => {
    const { container } = render(Badge, { props: unread });

    expect(part(container, "label")).toHaveTextContent(/^3$/);
    expect(part(container, "label")).toHaveAttribute("aria-hidden", "true");
    expect(part(container, "accessible-label")).toHaveTextContent(/^3 unread messages$/);
    expect(part(container, "accessible-label")).not.toHaveAttribute("aria-hidden");
    expect(container.querySelector("[aria-label]")).not.toBeInTheDocument();
  });

  it("reads its visible text when there's no accessible label, or an empty one", () => {
    const { container } = render({ render: () => [h(Badge, { label: "New" }), h(Badge, { label: "New", accessibleLabel: "" })] });

    expect(container.querySelector("[aria-hidden]")).not.toBeInTheDocument();
    expect(part(container, "accessible-label")).not.toBeInTheDocument();
  });
});

describe("badge/found-by-text", () => {
  it("joins the name of the button, the tab and the heading that hold it", () => {
    render({
      render: () => [
        h("button", { type: "button" }, ["Inbox ", h(Badge, unread)]),
        h("div", { role: "tablist" }, [
          h("button", { type: "button", role: "tab" }, ["Open ", h(Badge, { label: "12", accessibleLabel: "12 issues" })]),
        ]),
        h("h2", ["Reports ", h(Badge, { label: "New" })]),
      ],
    });

    expect(screen.getByRole("button", { name: "Inbox 3 unread messages" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Open 12 issues" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Reports New" })).toBeInTheDocument();
  });
});

describe("badge/not-live", () => {
  it("is never a live region, and still updates its count", async () => {
    const { container, rerender } = render(Badge, { props: unread });
    const label = part(container, "label");

    await rerender({ label: "4", accessibleLabel: "4 unread messages" });
    expect(part(container, "label")).toBe(label);
    expect(label).toHaveTextContent(/^4$/);
    expect(part(container, "accessible-label")).toHaveTextContent(/^4 unread messages$/);
    expect(container.querySelector("[aria-live], [role]")).not.toBeInTheDocument();
  });
});

describe("badge/decorative-icon", () => {
  it("hides its icon from assistive technologies, so the text alone names it", () => {
    render({ render: () => h("button", { type: "button" }, h(Badge, { label: "Paid" }, { leading: () => [icon(), "✓"] })) });

    expect(screen.getByRole("button")).toHaveAccessibleName("Paid");
  });
});

describe("badge/icon-only", () => {
  it("keeps its label in the page, so it's still read", () => {
    const { container } = render({
      render: () => h("button", { type: "button" }, h(Badge, { label: "Verified", iconOnly: true }, { leading: icon })),
    });

    expect(container.querySelector(".badge")).toHaveAttribute("data-icon-only", "");
    expect(part(container, "label")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button", { name: "Verified" })).toBeInTheDocument();
  });

  it("reads its accessible label instead, when it has both", () => {
    render({
      render: () =>
        h("button", { type: "button" }, h(Badge, { label: "Verified", accessibleLabel: "Verified account", iconOnly: true }, { leading: icon })),
    });

    expect(screen.getByRole("button")).toHaveAccessibleName("Verified account");
  });
});

describe("badge/sizes", () => {
  it("takes the Input's five sizes, md by default", () => {
    const { container } = render({
      render: () => (["xs", "sm", undefined, "lg", "xl"] as const).map((size) => h(Badge, { label: "New", size })),
    });

    const sizes = [...container.querySelectorAll(".badge")].map((badge) => badge.getAttribute("data-size"));
    expect(sizes).toEqual(["xs", "sm", "md", "lg", "xl"]);
  });
});

describe("badge/data-attributes", () => {
  it("mirrors its props as data attributes, and marks its parts with data-slot", () => {
    const { container } = render(Badge, {
      props: { ...unread, color: "error", variant: "soft", size: "lg", iconOnly: true },
      slots: { leading: icon },
    });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-color", "error");
    expect(root).toHaveAttribute("data-variant", "soft");
    expect(root).toHaveAttribute("data-size", "lg");
    expect(root).toHaveAttribute("data-icon-only", "");
    expect(parts(container)).toEqual(["leading", "label", "accessible-label"]);
  });

  it("is neutral and solid by default, with only its label", () => {
    const { container } = render(Badge, { props: { label: "New" } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-color", "neutral");
    expect(root).toHaveAttribute("data-variant", "solid");
    expect(root).not.toHaveAttribute("data-icon-only");
    expect(parts(container)).toEqual(["label"]);
  });
});

describe("badge/deterministic-dom", () => {
  it("renders the same markup every time, with no generated ids", () => {
    const options = { props: unread, slots: { leading: icon } };
    const first = render(Badge, options).container.innerHTML;
    const second = render(Badge, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\sid=/);
  });
});

describe("badge/root-element", () => {
  it("renders the badge itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onPointerenter = vi.fn();
    const badge = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () => h(Badge, { ref: badge, id: "status", class: "launch", lang: "de", label: "Neu", onPointerenter }),
    });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("id", "status");
    expect(root).toHaveClass("badge", "launch");
    expect(root).toHaveAttribute("lang", "de");
    await user.hover(root);
    expect(onPointerenter).toHaveBeenCalled();
    expect(badge.value?.$el).toBe(root);
  });
});

describe("badge/dev-warnings", () => {
  it("warns in development with no text, and with iconOnly and no icon, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render({
      render: () => [
        h(Badge, { label: "New" }),
        h(Badge, null, { default: () => "New" }),
        h(Badge, { label: "Verified", iconOnly: true }, { leading: icon }),
        h(Badge, { accessibleLabel: "Verified", iconOnly: true }, { leading: icon }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();

    render(Badge, { slots: { leading: icon } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("has no text"), expect.anything());

    render(Badge, { props: { label: "Verified", iconOnly: true } });
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("iconOnly without an icon"), expect.anything());
    warn.mockRestore();
  });
});
```
:::
::

## Sources

- [HTML Standard: the button element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), [headings](https://html.spec.whatwg.org/multipage/sections.html#the-h1,-h2,-h3,-h4,-h5,-and-h6-elements) and [the p element](https://html.spec.whatwg.org/multipage/grouping-content.html#the-p-element), which take only phrasing content, so a badge is a `<span>`
- [WAI-ARIA 1.2: generic](https://www.w3.org/TR/wai-aria-1.2/#generic) and [ARIA in HTML](https://www.w3.org/TR/html-aria/), for no `aria-label` on a `<span>` without a role
- [ARIA Authoring Practices Guide: patterns](https://www.w3.org/WAI/ARIA/apg/patterns/), which has none for a badge, and [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), which says nothing about counts
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a status that its text says
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the text and for an icon that stands alone
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), for a badge that grows with its text
- [Understanding SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) and [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), for a count that says what it counts and starts with what it shows
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for a count that changes, and its cart example
- [CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/), for what forced colors replace
- [Manuel Matuzović: aria-label on generic elements](https://matuzo.at/blog/2026/aria-label-generic-elements), for what eight pairs of screen readers and browsers read
- [Ministry of Justice: Notification badge](https://design-patterns.service.justice.gov.uk/components/notification-badge/), for a hidden number beside hidden text, no badge at zero and "99+"
- [UAE Design System: Badge](https://designsystem.gov.ae/docs/components/badge), for hidden text over `aria-label`
- [Workday Canvas: Badge](https://canvas.workday.com/components/indicators/badge), for its test notes on what screen readers say when a live count changes
- [GOV.UK Design System: Tag](https://design-system.service.gov.uk/components/tag/), which is our Badge, for a status that's never a link or a button
- [Atlassian Design System: Lozenge](https://atlassian.design/components/lozenge/usage) and [Badge](https://atlassian.design/components/badge/usage), for a status that isn't a category, and numbers formatted for the reader's language
- [Material UI: Badge](https://mui.com/material-ui/react-badge/), for zero, dots and an `aria-label` that says the count
- [Material Design: Badges](https://m3.material.io/components/badges/accessibility), for a dot that's announced with what it marks
- [Utah Design System: Badges](https://designsystem.utah.gov/library/components/widgetsIndicators/badges), for "99+"
