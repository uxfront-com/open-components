---
title: Progress
description: How to build a progress bar that shows how far along a task is, says so to screen readers without interrupting them, and never makes up a value.
seo:
  title: "Accessible Progress - Guidelines"
navigation:
  title: Overview
  category: Feedback
---

Progress bars tell people how far along a task is, like an upload, an export or an install, so they can decide whether to wait or come back later. They're two boxes, one inside the other, and what they mean is easy to leave out.

Think of a bar that a screen reader never mentions, one that says 100% while the last file is still on its way, or one that stands still halfway when nobody knows how long the task will take.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/progress/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a progress bar looks, from its track and its fill to its colors, its sizes, an unknown length and its tokens.
:::

:::card{to="/docs/components/progress/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a progress bar behaves for every person and setting, from its name and its value to what the page announces, unknown lengths and loading regions.
:::

:::card{to="/docs/components/progress/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Progress, with one typed API that counts in your own unit, takes an unknown value and keeps no state.
:::

:::card{to="/docs/components/progress/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a progress bar, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Progress from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard.

Inkline's Progress has the standard's names for its props, and spells the two ARIA ones `ariaLabelledby` and `ariaDescribedby`.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Progress with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/progress/ax#deterministic).

A Progress is for a task you can measure, or one that takes over 10 seconds. For a few seconds of unknown length, use a [Spinner](/docs/components/spinner). [Which one to use](/docs/components/progress/ux#which-one-to-use) has the whole list.

::inkline-example{example="progress/ProgressPlayground" title="Progress playground" controls :height="393"}
::

| Aspect   | Progress                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------- |
| Element  | `<div>`                                                                                           |
| Role     | `progressbar`                                                                                     |
| Name     | Visible text, through `aria-labelledby`, or `label`                                               |
| Value    | A whole percentage, rounded down, or none while nobody knows                                      |
| Keyboard | None, since it can't be focused                                                                   |
| States   | A known value or an unknown length                                                                |
| Colors   | `primary`, `secondary`, `success`, `info`, `warning`, `error`, `neutral`, `light` and `dark`      |
| Sizes    | `xs`, `sm`, `md`, `lg` and `xl`, which set its height. It's as wide as what holds it              |
| Parts    | The track, which is the root, and the fill                                                        |
| Announces | Nothing. The page has a status message for the start, a few milestones and the end               |
| WCAG 2.2 | 1.4.1, 1.4.11, 2.2.2, 4.1.2 and 4.1.3                                                             |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A progress bar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Progress, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like announcing how a task ended, so they're the ones to check when you review a screen.

**Both** rules need the two to work together, and the bar's name is the only one: the Progress exposes it, as long as you give it one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and nine of the rules rest on it and name the success criteria behind them. A few come from **HTML** and **WAI-ARIA**. The rest are our own **Open Components** rules, like a value that never goes down.

A rule that asks for more than its criterion says **beyond** in its basis. There are four, and one is `progress/sparse-updates`. WCAG asks for status messages, and we also want few enough of them that people can hear anything else.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/progress/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/progress/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/progress/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/progress/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Progress.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Progress.vue]
<script setup lang="ts">
import { computed, onMounted, useTemplateRef, watch } from "vue";

export interface ProgressProps {
  /** How much is done, in your own unit, like 3 files. Leave it out, or pass null, while nobody knows. */
  value?: number | null;
  /** How much there is to do, in the same unit, like 10 files. */
  max?: number;
  /** The value in words, when they say more than the percentage, like "3 of 10 files". */
  valueText?: string;
  /** Names the bar for screen readers. It isn't shown, so point `aria-labelledby` at visible text when there is some. */
  label?: string;
  color?: "primary" | "secondary" | "success" | "info" | "warning" | "error" | "neutral" | "light" | "dark";
  /** How tall the bar is. It's as wide as what holds it. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const { value, max = 100, valueText, label, color = "primary", size = "md" } = defineProps<ProgressProps>();

// The whole percentage that's done, or null while nobody knows. It's rounded down, so it says
// 100 only once the task is done. Multiplying first keeps 29 of 100 at 29, and rounding to 6
// decimals does the same for 0.29 of 1, which is 28.999999999999996 in floating point.
const percentage = computed(() => {
  if (typeof value !== "number" || !Number.isFinite(value) || !Number.isFinite(max) || max <= 0) {
    return null;
  }
  if (value >= max) {
    return 100;
  }
  const done = Math.floor(Number(((value * 100) / max).toFixed(6)));
  return Math.min(Math.max(done, 0), 99);
});

const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  if (!import.meta.env.DEV) {
    return;
  }
  const el = root.value;
  if (!el?.getAttribute("aria-label") && !el?.getAttribute("aria-labelledby")) {
    console.warn("[Progress] has no name, so screen readers can't say what's in progress: point aria-labelledby at visible text, or give it a label.", el);
  }
  watch(
    () => max,
    () => {
      if (!Number.isFinite(max) || max <= 0) {
        console.warn(`[Progress] has a max of ${max}, so it can't show a value: give it a number above 0.`, el);
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <!-- A <div> with the role, since a restyled <progress> lost its name or its value in several
       screen readers. It isn't a live region: the page says what starts, and how it ends. -->
  <div
    ref="root"
    class="progress"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percentage ?? undefined"
    :aria-valuetext="percentage === null ? undefined : valueText"
    :data-indeterminate="percentage === null ? '' : undefined"
    :data-color="color"
    :data-size="size"
    :style="percentage === null ? undefined : { '--progress--value': `${percentage}%` }"
  >
    <div class="progress-bar" data-slot="indicator" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The bar's styles go in `components`, so they win
   over the resets in `base`, and give way to utilities and to any style outside a layer,
   like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .progress {
    --progress--height: 0.5rem;
    --progress--radius: 999px;
    --progress--background: color-mix(in srgb, var(--color--neutral) 12%, transparent);
    --progress--indicator--background: var(--color--primary);

    /* As wide as what holds it, so a parent that shrinks to its content needs a width. */
    position: relative;
    box-sizing: border-box;
    width: 100%;
    height: var(--progress--height);
    overflow: hidden;
    border-radius: var(--progress--radius);
    background-color: var(--progress--background);
  }
  .progress > [data-slot="indicator"] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--progress--value);
    border-radius: inherit;
    background-color: var(--progress--indicator--background);
  }

  /* Sizes */
  .progress[data-size="xs"] {
    --progress--height: 0.25rem;
  }
  .progress[data-size="sm"] {
    --progress--height: 0.375rem;
  }
  .progress[data-size="lg"] {
    --progress--height: 0.75rem;
  }
  .progress[data-size="xl"] {
    --progress--height: 1rem;
  }

  /* Colors, each with 3:1 against the track in light and dark mode */
  .progress[data-color="secondary"] {
    --progress--indicator--background: var(--color--secondary);
  }
  .progress[data-color="success"] {
    --progress--indicator--background: var(--color--success);
  }
  .progress[data-color="info"] {
    --progress--indicator--background: var(--color--info);
  }
  /* The theme's amber is too faint on a light track, so light mode takes its text shade. */
  .progress[data-color="warning"] {
    --progress--indicator--background: light-dark(var(--color--warning-text), var(--color--warning));
  }
  .progress[data-color="error"] {
    --progress--indicator--background: var(--color--error);
  }
  .progress[data-color="neutral"] {
    --progress--indicator--background: var(--color--neutral);
  }
  /* Two grays, one lighter than the other, that work on both tracks. */
  .progress[data-color="light"] {
    --progress--indicator--background: light-dark(oklch(55.2% 0.016 285.938), oklch(77% 0.012 286));
  }
  .progress[data-color="dark"] {
    --progress--indicator--background: light-dark(oklch(37% 0.013 285.805), oklch(62% 0.015 286));
  }

  /* With no value, half a bar moves along the track. It moves by its logical start, so it
     mirrors in right-to-left layouts wherever the direction is set. */
  .progress[data-indeterminate] > [data-slot="indicator"] {
    inline-size: 50%;
    animation: progress-travel 1.5s linear infinite;
  }
  @keyframes progress-travel {
    from {
      inset-inline-start: -50%;
    }
    to {
      inset-inline-start: 100%;
    }
  }
  @keyframes progress-fade {
    50% {
      opacity: 0.4;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .progress:not([data-indeterminate]) > [data-slot="indicator"] {
      transition: inline-size 300ms ease-in-out;
    }
  }
  /* With reduced motion nothing travels. A bar standing still partway would look like a
     value, so it fills the track and fades in place. */
  @media (prefers-reduced-motion: reduce) {
    .progress[data-indeterminate] > [data-slot="indicator"] {
      inline-size: 100%;
      animation: progress-fade 1.6s ease-in-out infinite;
    }
  }

  /* Forced colors mode drops both backgrounds, so the track gets an outline and the fill a
     system color. */
  @media (forced-colors: active) {
    .progress {
      outline: 1px solid CanvasText;
    }
    .progress > [data-slot="indicator"] {
      background-color: Highlight;
    }
  }
}
</style>
```

```ts [Progress.test.ts]
import { render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Progress from "./Progress.vue";

const bar = () => screen.getByRole("progressbar");
const fill = () => bar().querySelector<HTMLElement>('[data-slot="indicator"]')!;

// Every test but the ones on warnings names its bar and gives it a good max, so none of them logs one.
const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
beforeEach(() => warn.mockClear());
afterEach((context) => {
  if (!context.task.name.startsWith("progress/dev-warnings")) {
    expect(warn).not.toHaveBeenCalled();
  }
});

describe("Progress", () => {
  it("progress/role: is a progressbar, with no orientation and no place in the tab order", () => {
    render(Progress, { props: { label: "Uploading files", value: 30 } });

    expect(bar().tagName).toBe("DIV");
    expect(bar()).not.toHaveAttribute("aria-orientation");
    expect(bar()).not.toHaveAttribute("tabindex");
  });

  it("progress/accessible-name: takes its name from its label, or from visible text", () => {
    render({
      render: () => [
        h(Progress, { label: "Uploading files", value: 30 }),
        h("span", { id: "export" }, "Preparing your export"),
        h(Progress, { "aria-labelledby": "export" }),
      ],
    });

    expect(screen.getByRole("progressbar", { name: "Uploading files" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Preparing your export" })).toBeInTheDocument();
  });

  it.each([
    { value: 0, max: 100, percentage: 0 },
    { value: 3, max: 10, percentage: 30 },
    { value: 1, max: 3, percentage: 33 },
    { value: 2, max: 3, percentage: 66 },
    // Without the rounding, 0.29 of 1 comes out as 28, and so does 29 of 100 when it divides first.
    { value: 29, max: 100, percentage: 29 },
    { value: 0.29, max: 1, percentage: 29 },
    // Rounding to fewer decimals would call this one 29.
    { value: 28.96, max: 100, percentage: 28 },
    // Less than nothing is nothing.
    { value: -5, max: 100, percentage: 0 },
  ])("progress/value: $value of $max is $percentage, a whole percentage, rounded down", ({ value, max, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max } });

    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
    expect(bar()).toHaveAttribute("aria-valuemin", "0");
    expect(bar()).toHaveAttribute("aria-valuemax", "100");
    expect(bar().style.getPropertyValue("--progress--value")).toBe(`${percentage}%`);
  });

  it.each([
    { value: 99.9, max: 100, percentage: 99 },
    { value: 99.9999999, max: 100, percentage: 99 },
    { value: 999, max: 1000, percentage: 99 },
    { value: 100, max: 100, percentage: 100 },
    { value: 1, max: 1, percentage: 100 },
    { value: 12, max: 10, percentage: 100 },
  ])("progress/done-is-100: $value of $max is $percentage", ({ value, max, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max } });

    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
  });

  it.each([
    { value: 0, valueText: "0 of 10 files", percentage: 0 },
    { value: 3, valueText: "3 of 10 files", percentage: 30 },
  ])("progress/value-text: says $valueText in words, next to the percentage", ({ value, valueText, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max: 10, valueText } });

    expect(bar()).toHaveAttribute("aria-valuetext", valueText);
    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
  });

  it.each([
    ["left out", undefined],
    ["null", null],
    ["not a number", Number.NaN],
    ["infinite", Number.POSITIVE_INFINITY],
  ])("progress/unknown: exposes no value, in numbers or in words, when it's %s", (_, value) => {
    render(Progress, { props: { label: "Preparing your export", value, valueText: "3 of 10 files" } });

    expect(bar()).not.toHaveAttribute("aria-valuenow");
    expect(bar()).not.toHaveAttribute("aria-valuetext");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
    expect(bar().style.getPropertyValue("--progress--value")).toBe("");
  });

  it("progress/becomes-known: shows a value on the same element once it arrives, and can lose it again", async () => {
    const { rerender } = render(Progress, { props: { label: "Preparing your export", value: null, max: 40 } });
    const [root, indicator] = [bar(), fill()];

    await rerender({ value: 12 });
    expect(bar()).toBe(root);
    expect(fill()).toBe(indicator);
    expect(root).toHaveAttribute("aria-valuenow", "30");
    expect(root).not.toHaveAttribute("data-indeterminate");

    await rerender({ value: null });
    expect(bar()).toBe(root);
    expect(root).not.toHaveAttribute("aria-valuenow");
    expect(root).toHaveAttribute("data-indeterminate", "");
  });

  it("progress/decorative-fill: hides the fill from assistive technologies, and puts no text in the bar", () => {
    render(Progress, { props: { label: "Uploading files", value: 3, max: 10, valueText: "3 of 10 files" } });

    expect(fill()).toHaveAttribute("aria-hidden", "true");
    expect(bar()).toHaveTextContent("");
  });

  it("progress/default-max: counts to 100 when max is left out", () => {
    render(Progress, { props: { label: "Uploading files", value: 45 } });

    expect(bar()).toHaveAttribute("aria-valuenow", "45");
  });

  it("progress/dev-warnings: warns when it has no name, and only then", () => {
    render({
      render: () => [
        h("span", { id: "export" }, "Preparing your export"),
        h(Progress, { label: "Uploading files" }),
        h(Progress, { "aria-label": "Uploading files" }),
        h(Progress, { "aria-labelledby": "export" }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();

    render(Progress);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.anything());
  });

  const BAD_MAXES = [0, -1, Number.NaN, Number.POSITIVE_INFINITY];

  // An empty list is a max of 0 from the first render.
  it.each(BAD_MAXES)("progress/dev-warnings: warns about a max of %d on the first render, and shows no value", (max) => {
    render(Progress, { props: { label: "Uploading files", value: 3, max } });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`has a max of ${max}`), expect.anything());
    expect(bar()).not.toHaveAttribute("aria-valuenow");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
  });

  it("progress/dev-warnings: warns about a max it can't count to, whenever it gets one, and shows no value", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 3, max: 10 } });
    expect(warn).not.toHaveBeenCalled();

    for (const [index, max] of BAD_MAXES.entries()) {
      await rerender({ max });
      expect(warn).toHaveBeenCalledTimes(index + 1);
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining(`has a max of ${max}`), expect.anything());
      expect(bar()).not.toHaveAttribute("aria-valuenow");
      expect(bar()).toHaveAttribute("data-indeterminate", "");
    }
  });

  it("progress/dev-warnings: says nothing in production", () => {
    vi.stubEnv("DEV", false);
    try {
      render(Progress, { props: { max: 0 } });
      expect(warn).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("progress/stateless: shows the value it's given, and announces nothing", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 80 } });

    // Whether a lower value makes sense is up to the page, so the bar doesn't hold on to the higher one.
    await rerender({ value: 20 });
    expect(bar()).toHaveAttribute("aria-valuenow", "20");
    expect(document.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
  });

  it("progress/root-attributes: puts attributes, a class, a style and refs on the root", () => {
    const progress = ref<{ $el: HTMLElement }>();
    render({
      render: () => [
        h("p", { id: "hint" }, "This can take a few minutes."),
        h(Progress, { ref: progress, id: "upload", class: "brand", style: "margin-top: 1px", "aria-describedby": "hint", label: "Uploading files", value: 30 }),
      ],
    });

    expect(bar()).toHaveAttribute("id", "upload");
    expect(bar()).toHaveClass("progress", "brand");
    expect(bar()).toHaveAccessibleDescription("This can take a few minutes.");
    // A style of yours joins the one that holds the value.
    expect(bar().style.marginTop).toBe("1px");
    expect(bar().style.getPropertyValue("--progress--value")).toBe("30%");
    expect(progress.value?.$el).toBe(bar());
  });

  it("progress/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const options = { props: { label: "Uploading files", value: 3, max: 10, valueText: "3 of 10 files" } };
    const first = render(Progress, options).container.innerHTML;
    const second = render(Progress, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("progress/data-attributes: marks the fill and an unknown length, and mirrors its color and size", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 30 } });

    expect([...bar().children].map((part) => part.getAttribute("data-slot"))).toEqual(["indicator"]);
    expect(bar()).toHaveAttribute("data-color", "primary");
    expect(bar()).toHaveAttribute("data-size", "md");
    expect(bar()).not.toHaveAttribute("data-indeterminate");

    await rerender({ color: "success", size: "lg", value: null });
    expect(bar()).toHaveAttribute("data-color", "success");
    expect(bar()).toHaveAttribute("data-size", "lg");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2: progressbar](https://www.w3.org/TR/wai-aria-1.2/#progressbar), for the role, its name, its value and its hidden children, [aria-valuetext](https://www.w3.org/TR/wai-aria-1.2/#aria-valuetext), for when words help, and [meter](https://www.w3.org/TR/wai-aria-1.2/#meter), for why a level isn't progress
- [HTML Standard: the progress element](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element) and [the meter element](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element), for a task and a measurement
- [ARIA in HTML: progress](https://www.w3.org/TR/html-aria/#el-progress), for not mixing the native element with the role
- [ARIA Authoring Practices Guide: range-related properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/), for the value in words
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a failure that's said in words
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the fill against the track
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for a bar that keeps moving
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for a bar that says what it is and how far along
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22), for announcing the start and the end without a chatty page
- [axe: aria-progressbar-name](https://dequeuniversity.com/rules/axe/4.11/aria-progressbar-name), for checking the name
- [Scott O'Hara: styled progress bars](https://scottaohara.github.io/a11y_styled_form_controls/src/progress-bar/index.html), for what screen readers lose when a native `<progress>` is restyled
- [BFIT-Bund: progress indicators](https://handreichungen.bfit-bund.de/accessible-uie/fortschrittsanzeige.html), in German, for how NVDA, JAWS and Narrator read a value, an update and an unknown length
- [NVDA's progress bar code](https://github.com/nvaccess/nvda/blob/master/source/NVDAObjects/behaviors.py), [its user guide](https://download.nvaccess.org/documentation/mk/userGuide.html) and [issue 913](https://github.com/nvaccess/nvda/issues/913), for updates it skips, how often it speaks and the hidden fill
- [Bootstrap issue 16801](https://github.com/twbs/bootstrap/issues/16801), for text inside a bar that's read twice
- [Gerard K. Cohen: aria-busy is not your friend](https://www.gerardkcohen.me/writing/2025/aria-busy-not-your-friend.html), [Adrian Roselli: more accessible skeletons](https://adrianroselli.com/2020/11/more-accessible-skeletons.html) and [a11ysupport.io: aria-busy](https://a11ysupport.io/tech/aria/aria-busy_attribute), for how little screen readers do with it
- [Der Auftritt: progress bars](https://www.der-auftritt.de/en/insights/progress-en.html), for screen reader users who wanted to know that a task is running, that it finished or that it failed
- [Nielsen Norman Group: Progress Indicators Make a Slow System Less Insufferable](https://www.nngroup.com/articles/progress-indicators/), for the 10 seconds, and for letting people cancel
- [Carbon Design System: progress bar](https://carbondesignsystem.com/components/progress-bar/usage/), for a bar that never goes backwards, text beside an unknown length and mirroring
- [Primer: Loading](https://primer.style/product/ui-patterns/loading/), for motion that's made subtle and not taken away
- [Base UI: Progress](https://base-ui.com/react/components/progress), [Radix: Progress](https://www.radix-ui.com/primitives/docs/components/progress) and [React Aria: ProgressBar](https://react-spectrum.adobe.com/react-aria/ProgressBar.html), for the role on a styled element, and the first two for an unknown value that's `null` and a `max` of 100
