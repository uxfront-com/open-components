---
title: Slider
description: How to build a slider that people can set with a press, a drag or the keyboard, for one value or a range, and that says what it's set to in words.
seo:
  title: "Accessible Slider - Guidelines"
navigation:
  title: Overview
  category: Forms
---

Sliders let people pick a value that can be rough, like a volume, or a range, like the prices they'd pay. They drag a thumb and see where they are between the two ends. It looks like a line and a dot, and most of what it needs to do doesn't show.

Think of a slider that only works with a drag, so people with a tremor can't set it. Or a price range where both thumbs end up on one spot and never come apart. Or one that says "1170" to a screen reader when it means half past seven.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/slider/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a slider looks, from its track, fill and thumb to its marks, its colors, its sizes, its states and its tokens.
:::

:::card{to="/docs/components/slider/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a slider behaves for every person and setting, from its keys, its names and its words to dragging, single presses, ranges and saving.
:::

:::card{to="/docs/components/slider/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Slider, with one typed API for a value or a range that binds, commits once and works in your forms.
:::

:::card{to="/docs/components/slider/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, set, build and check a slider, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Slider from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can drag the thumbs, press the tracks and use the arrow keys as you read.

Inkline's Slider has the standard's names for its props and its event, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`.

Our [reference implementation](/docs/components/slider#reference-implementation) does its part of every rule in the [checklist](/docs/components/slider#checklist).

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Slider with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/slider/ax#deterministic), and [a short script](/docs/components/slider/dx) moves the drawn parts.

The playground shows React when you pick Astro. In the other examples, the drawn thumb and the text beside it don't follow the value with Astro picked, since Inkline's Astro preview runs no client code. [Developer Experience](/docs/components/slider/dx) shows how to load a Slider that does.

A slider is for a value that can be rough. When people need an exact one, use a [Number Input](/docs/components/number-input), or [both together](/docs/components/slider/ux#pair-it-with-an-input). For a color, use a [Color Picker](/docs/components/color-picker), since its panel puts a Slider for the hue beside a square of shades, and people can type or paste the color as well.

::inkline-example{example="slider/SliderPlayground" title="Slider playground" controls :height="420"}
::

| Aspect      | Slider                                                                                          |
| ----------- | ----------------------------------------------------------------------------------------------- |
| Element     | A native `<input type="range">` for each thumb, invisible over a drawn track                    |
| Role        | `slider`, and a range is a `group` of two                                                       |
| Name        | A `<label>`, `aria-labelledby` or `aria-label`. In a range, the pair and each thumb have one    |
| Value       | A number on the scale, said in words with `valueText`                                           |
| Keyboard    | Arrows, `Page Up`, `Page Down`, `Home` and `End`                                                |
| Pointer     | One press on the track, or a drag                                                               |
| Events      | The value updates during a change, and `commit` fires once at its end                           |
| States      | Hover, pressed, focus, invalid and disabled                                                     |
| Orientation | `horizontal` or `vertical`                                                                      |
| Colors      | `primary`, `secondary`, `success`, `info`, `warning`, `error`, `neutral`, `light` and `dark`    |
| Sizes       | `xs`, `sm`, `md`, `lg` and `xl`                                                                 |
| Parts       | The control, the track, the fill, the thumb and the marks                                       |
| WCAG 2.2    | 1.3.1, 1.4.3, 1.4.11, 2.1.1, 2.4.7, 2.5.1, 2.5.7, 2.5.8, 3.2.2 and 4.1.2                        |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A slider meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Slider, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like saving on `commit`, so they're the ones to check when you review a screen.

**Both** rules need the two to work together. There are four, and they're about the slider's names, its hints and errors, and the Field.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and 16 of the rules name the success criteria behind them. Others come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like thumbs that come apart.

A rule that asks for more than its criterion says **beyond** in its basis. There are four, and one is `slider/native-element`. WCAG asks for a role, a value and keys, and we also want them to come from the browser.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/slider/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/slider/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/slider/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/slider/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `Slider.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. The Field's tests are in there too, so copy the [Field](/docs/components/field#reference-implementation), or leave those out.

::code-collapse
:::code-group
```vue [Slider.vue]
<script lang="ts">
/** What `commit` reports. With one value, all three hold it. */
export interface SliderCommit {
  value: number;
  start: number;
  end: number;
}

export interface SliderMark {
  /** Where it sits on the scale. */
  value: number;
  /** The text under it, or beside it when the slider is vertical. */
  label?: string;
}

/** A string for each end of a range. */
export interface SliderEnds {
  start: string;
  end: string;
}

export interface SliderProps {
  /** The input's `id`, for a <label> to point at. In a range, it's the first input's. */
  id?: string;
  /** What its form sends it as. A range sends both ends under it, the lowest first. */
  name?: string;
  min?: number;
  max?: number;
  /** How far apart the allowed values are, counted from `min`. */
  step?: number;
  /** Two thumbs, bound with `start` and `end` in place of `value`. */
  range?: boolean;
  /** The least a range's ends keep between them, in the value's own unit. */
  minGap?: number;
  orientation?: "horizontal" | "vertical";
  marks?: Array<SliderMark>;
  /** The value in words, like "$20", or one for each end of a range. Without it, screen readers get the number. */
  valueText?: string | SliderEnds;
  /** The name of each thumb in a range, like "Lowest price" and "Highest price". */
  labels?: SliderEnds;
  disabled?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "primary" | "secondary" | "success" | "info" | "warning" | "error" | "neutral" | "light" | "dark";
}

// Decimal steps, like 0.1, don't add up exactly in floating point, so every sum is rounded.
const tidy = (value: number) => Number(value.toFixed(10));

/** The nearest value on the scale, as a native range input would pick it. */
function settle(value: number, min: number, max: number, step: number) {
  if (Number.isNaN(value) || max <= min) {
    return min;
  }
  const steps = Math.round(tidy((Math.min(max, Math.max(min, value)) - min) / step));
  const settled = tidy(min + steps * step);
  return settled > max ? tidy(settled - step) : settled;
}

/** What screen readers say for a value: the page's words for it, or else the number. */
function wordsFor(text: SliderProps["valueText"], which: keyof SliderEnds, at: number) {
  return (typeof text === "object" ? text[which] : text) ?? String(at);
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, useAttrs, useTemplateRef, watch } from "vue";

// The name, the description and the invalid state go on the inputs, and everything else on the root.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  min = 0,
  max = 100,
  step = 1,
  range = false,
  minGap = 0,
  orientation = "horizontal",
  marks = [],
  valueText,
  labels = { start: "Minimum", end: "Maximum" },
  disabled = false,
  size = "md",
  color = "primary",
} = defineProps<SliderProps>();

/** The value, which `v-model:value` binds. Without it, the slider keeps its own, and starts at `min`. */
const value = defineModel<number>("value", { default: Number.NEGATIVE_INFINITY });
/** With `range`, the lowest of its two values, and the highest. Without them, it starts over the whole scale. */
const start = defineModel<number>("start", { default: Number.NEGATIVE_INFINITY });
const end = defineModel<number>("end", { default: Number.POSITIVE_INFINITY });

const emit = defineEmits<{
  /** Once at the end of a change, when people let go of the thumb or press a key, unless it ends where it started. Save on this one. */
  commit: [change: SliderCommit];
}>();

const attrs = useAttrs();
const OWN = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rest = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !OWN.has(key))));
const naming = computed(() => ({
  "aria-label": attrs["aria-label"] as string | undefined,
  "aria-labelledby": attrs["aria-labelledby"] as string | undefined,
}));
const invalid = computed(() => String(attrs["aria-invalid"]) === "true");

// A native input takes a step of 0 or less as 1, so the drawn thumb does too.
const unit = computed(() => (step > 0 ? step : 1));
const top = computed(() => settle(max, min, max, unit.value));
// Whole steps, since a value between two would be rounded and could leave less than `minGap`.
const gap = computed(() => (minGap > 0 ? Math.min(tidy(top.value - min), tidy(Math.ceil(tidy(minGap / unit.value)) * unit.value)) : 0));

// What the inputs hold. The start gives way only at the top of the scale, and the end moves up to keep the gap.
const low = computed(() => Math.min(settle(start.value, min, max, unit.value), tidy(top.value - gap.value)));
const high = computed(() =>
  range
    ? Math.max(settle(end.value, min, max, unit.value), tidy(low.value + gap.value))
    : settle(value.value, min, max, unit.value),
);

// From 0 to 1, how far along the track a value sits.
const share = (at: number) => (max > min ? Math.round(((at - min) / (max - min)) * 1e6) / 1e6 : 0);

const controls = computed(() =>
  range
    ? [
        { key: "start", id, value: low.value, words: wordsFor(valueText, "start", low.value), naming: { "aria-label": labels.start } },
        { key: "end", id: undefined, value: high.value, words: wordsFor(valueText, "end", high.value), naming: { "aria-label": labels.end } },
      ]
    : [{ key: "end", id, value: high.value, words: wordsFor(valueText, "end", high.value), naming: naming.value }],
);

const root = useTemplateRef<HTMLElement>("root");
const inputs = () => [...(root.value?.querySelectorAll<HTMLInputElement>(':scope > [data-slot="control"]') ?? [])];

function write(from: number, to: number) {
  if (range) {
    start.value = from;
    end.value = to;
  } else {
    value.value = to;
  }
}

// Only when it differs, since WebKit fires no `change` at the end of a drag whose value a script has set.
function hold(input: HTMLInputElement, at: number) {
  if (input.valueAsNumber !== at) {
    input.value = String(at);
  }
}

// Puts both inputs back on what the slider holds, once the page has had its say.
async function sync() {
  await nextTick();
  for (const [i, input] of inputs().entries()) {
    hold(input, controls.value[i]?.value ?? min);
  }
}

// The input that has moved, until its `change`, and the values from before it did.
let moved: HTMLInputElement | undefined;
let before = { from: low.value, to: high.value };
// A drag held at the other thumb does set the value, so once people let go, the `change` WebKit
// leaves out is fired here. The timeout lets the browser's own go first.
function onRelease() {
  setTimeout(() => moved?.dispatchEvent(new Event("change", { bubbles: true })));
}
const RELEASES = ["pointerup", "touchend", "keyup"];
// On the document, since people let go of a thumb anywhere on the page.
onMounted(() => RELEASES.forEach((type) => document.addEventListener(type, onRelease)));
onBeforeUnmount(() => {
  RELEASES.forEach((type) => document.removeEventListener(type, onRelease));
  moved = undefined;
});

function onInput(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!moved) {
    before = { from: low.value, to: high.value };
  }
  moved = input;
  if (range && input === inputs()[0]) {
    const from = Math.min(input.valueAsNumber, tidy(high.value - gap.value));
    // Held before anything reads it, so neither the page nor a form sees thumbs that cross.
    hold(input, from);
    write(from, high.value);
  } else {
    const to = range ? Math.max(input.valueAsNumber, tidy(low.value + gap.value)) : input.valueAsNumber;
    hold(input, to);
    write(low.value, to);
  }
  // When the page doesn't take a change, the input goes back to the value the page holds.
  return sync();
}

function onChange() {
  moved = undefined;
  // Read from the inputs, since the page may not have passed its new values back yet.
  const [from = low.value, to = from] = inputs().map((input) => input.valueAsNumber);
  // A thumb held at the other one ends where it started, so there's nothing to save.
  if (to !== before.to || (range && from !== before.from)) {
    emit("commit", { value: to, start: from, end: to });
  }
}

// Browsers disagree on Left and Right in two places: WebKit doesn't mirror them in right-to-left,
// and Firefox lowers a vertical slider with Right. Every other key is the browser's own.
async function onKeydown(event: KeyboardEvent) {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  const vertical = orientation === "vertical";
  const rtl = root.value !== null && getComputedStyle(root.value).direction === "rtl";
  if (!vertical && !rtl) {
    return;
  }
  event.preventDefault();
  const input = event.target as HTMLInputElement;
  const before = input.value;
  if ((event.key === "ArrowRight") === (vertical || !rtl)) {
    input.stepUp();
  } else {
    input.stepDown();
  }
  if (input.value !== before) {
    // The events the browser would have fired, so listeners on the root hear them too.
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

const first = { low: low.value, high: high.value };
// The form resets its inputs after this event, to values they don't have in the markup, so the
// first ones go back once it has.
function onReset(event: Event) {
  if (event.target !== inputs()[0]?.form) {
    return;
  }
  setTimeout(() => {
    if (!event.defaultPrevented) {
      write(first.low, first.high);
      sync();
    }
  });
}
// On the document, since the slider can move to another form, and `form` can name one it isn't in.
onMounted(() => document.addEventListener("reset", onReset, true));
onBeforeUnmount(() => document.removeEventListener("reset", onReset, true));

// A ref to the Slider gets you its root, through `root`.
defineExpose({ root });

onMounted(() => {
  if (!import.meta.env.DEV) {
    return;
  }
  const el = root.value;
  if (!attrs["aria-label"] && !attrs["aria-labelledby"] && (range || !inputs()[0]?.labels?.length)) {
    console.warn("[Slider] has no name: give one value a <label>, and a range an aria-label or aria-labelledby.", el);
  }
  watch(
    () => [min, max, step, minGap],
    () => {
      if (!(max > min)) {
        console.warn(`[Slider] has a max of ${max}, which isn't above its min of ${min}, so it can't move.`, el);
      } else if (!(step > 0)) {
        console.warn(`[Slider] has a step of ${step}, so it uses 1: give it a number above 0.`, el);
      } else if (range && minGap > top.value - min) {
        console.warn(`[Slider] has a minGap of ${minGap}, wider than its scale, so its thumbs can't move.`, el);
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <div
    ref="root"
    class="slider"
    v-bind="{ ...rest, ...(range && naming) }"
    :role="range ? 'group' : undefined"
    :data-range="range ? '' : undefined"
    :data-min-gap="range ? gap : undefined"
    :data-orientation="orientation"
    :data-size="size"
    :data-color="color"
    :data-disabled="disabled ? '' : undefined"
    :style="{ '--slider--start': range ? share(low) : 0, '--slider--end': share(high) }"
  >
    <!-- Native, and invisible over the parts below, which only draw it. In a range, each one takes
         the presses on its side of the midpoint between the thumbs. -->
    <input
      v-for="control in controls"
      :id="control.id"
      :key="control.key"
      data-slot="control"
      type="range"
      :name="name"
      :min="min"
      :max="max"
      :step="step"
      :value="control.value"
      :disabled="disabled"
      v-bind="control.naming"
      :aria-orientation="orientation"
      :aria-valuetext="control.words"
      :aria-describedby="attrs['aria-describedby'] as string | undefined"
      :aria-invalid="invalid ? 'true' : undefined"
      @input="onInput"
      @change="onChange"
      @keydown="onKeydown"
    />
    <span class="slider-track" data-slot="track" aria-hidden="true">
      <span class="slider-range" data-slot="fill" />
    </span>
    <span v-for="control in controls" :key="control.key" class="slider-thumb" data-slot="thumb" aria-hidden="true" />
    <span v-if="marks.length" data-slot="marks" aria-hidden="true">
      <span v-for="mark in marks" :key="mark.value" data-slot="mark" :style="{ '--slider--mark': share(mark.value) }">{{
        mark.label
      }}</span>
    </span>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The slider's styles go in `components`, so they win
   over the resets in `base`, and give way to utilities and to any style outside a layer, like
   a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .slider {
    --slider--track--size: 0.5rem;
    --slider--track--radius: 999px;
    --slider--track--background: color-mix(in srgb, var(--color--neutral) 12%, transparent);
    --slider--range--background: var(--color--primary);
    --slider--thumb--size: 1.25rem;
    --slider--thumb--background: var(--slider--range--background);
    --slider--mark--size: 0.25rem;
    --slider--mark--font-size: 0.875rem;
    /* So a parent that shrinks to its content doesn't leave it 0 pixels long. */
    --slider--min-length: 8rem;
    /* What a finger or a mouse can grab: 24px, or the drawn thumb when that's bigger. */
    --slider--target--min-size: 1.5rem;
    --slider--target--size: max(var(--slider--target--min-size), var(--slider--thumb--size));

    display: grid;
    /* The parts share the first cell, and the marks' labels take the second. */
    grid-template: "track" var(--slider--target--size) "marks" auto / minmax(0, 1fr);
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: var(--slider--min-length);
    color: var(--color--neutral-text);
  }
  .slider[data-orientation="vertical"] {
    grid-template: "track marks" minmax(0, 1fr) / var(--slider--target--size) auto;
    inline-size: fit-content;
    min-inline-size: 0;
    block-size: 100%;
    min-block-size: var(--slider--min-length);
  }

  /* The native input. Its thumb is as wide as the target, and the drawn one uses the same width to
     work out where it sits, so the two are always in the same place. */
  .slider > [data-slot="control"] {
    grid-area: track;
    z-index: 2;
    appearance: none;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    opacity: 0;
    cursor: pointer;
    /* A swipe across the slider still scrolls the page. */
    touch-action: pan-y;
  }
  .slider[data-orientation="vertical"] > [data-slot="control"] {
    /* Grows from the bottom up, whichever way the page reads. */
    writing-mode: vertical-lr;
    direction: rtl;
    touch-action: pan-x;
  }
  .slider > [data-slot="control"]::-webkit-slider-runnable-track {
    block-size: 100%;
  }
  .slider > [data-slot="control"]::-webkit-slider-thumb {
    appearance: none;
    box-sizing: border-box;
    inline-size: var(--slider--target--size);
    block-size: var(--slider--target--size);
  }
  .slider > [data-slot="control"]::-moz-range-thumb {
    box-sizing: border-box;
    inline-size: var(--slider--target--size);
    block-size: var(--slider--target--size);
    border: 0;
  }

  /* In a range, each input is clipped halfway between the thumbs, so a press moves the nearer one,
     and two thumbs on one spot come apart either way. A drag goes on past the clip. */
  .slider[data-range] {
    --slider--midpoint: calc(
      var(--slider--target--size) / 2 + (var(--slider--start) + var(--slider--end)) / 2 * (100% - var(--slider--target--size))
    );
  }
  .slider[data-range] > [data-slot="control"]:nth-of-type(1) {
    clip-path: inset(0 calc(100% - var(--slider--midpoint)) 0 0);
  }
  .slider[data-range] > [data-slot="control"]:nth-of-type(2) {
    clip-path: inset(0 0 0 var(--slider--midpoint));
  }
  .slider[data-range]:dir(rtl) > [data-slot="control"]:nth-of-type(1) {
    clip-path: inset(0 0 0 calc(100% - var(--slider--midpoint)));
  }
  .slider[data-range]:dir(rtl) > [data-slot="control"]:nth-of-type(2) {
    clip-path: inset(0 var(--slider--midpoint) 0 0);
  }
  .slider[data-range][data-orientation="vertical"] > [data-slot="control"]:nth-of-type(1) {
    clip-path: inset(calc(100% - var(--slider--midpoint)) 0 0 0);
  }
  .slider[data-range][data-orientation="vertical"] > [data-slot="control"]:nth-of-type(2) {
    clip-path: inset(0 0 var(--slider--midpoint) 0);
  }

  /* What it draws */
  .slider > [data-slot="track"] {
    grid-area: track;
    position: relative;
    align-self: center;
    inline-size: 100%;
    block-size: var(--slider--track--size);
    overflow: hidden;
    border-radius: var(--slider--track--radius);
    background-color: var(--slider--track--background);
  }
  .slider[data-orientation="vertical"] > [data-slot="track"] {
    align-self: stretch;
    justify-self: center;
    inline-size: var(--slider--track--size);
    block-size: auto;
  }
  .slider [data-slot="fill"] {
    position: absolute;
    inset-block: 0;
    /* From the edge with one value, and from thumb to thumb in a range. */
    inset-inline: 0
      calc((1 - var(--slider--end)) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2);
    background-color: var(--slider--range--background);
  }
  .slider[data-range] [data-slot="fill"] {
    inset-inline-start: calc(var(--slider--start) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2);
  }
  .slider[data-orientation="vertical"] [data-slot="fill"] {
    inset-inline: 0;
    inset-block: calc((1 - var(--slider--end)) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2) 0;
  }
  .slider[data-range][data-orientation="vertical"] [data-slot="fill"] {
    inset-block-end: calc(var(--slider--start) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2);
  }

  .slider > [data-slot="thumb"] {
    --slider--thumb--share: var(--slider--end);

    grid-area: track;
    position: relative;
    z-index: 1;
    align-self: center;
    justify-self: start;
    inset-inline-start: calc(
      var(--slider--thumb--share) * (100% - var(--slider--target--size)) + (var(--slider--target--size) - var(--slider--thumb--size)) / 2
    );
    inline-size: var(--slider--thumb--size);
    block-size: var(--slider--thumb--size);
    border-radius: 999px;
    background-color: var(--slider--thumb--background);
  }
  .slider[data-range] > [data-slot="track"] + [data-slot="thumb"] {
    --slider--thumb--share: var(--slider--start);
  }
  .slider[data-orientation="vertical"] > [data-slot="thumb"] {
    align-self: end;
    justify-self: center;
    inset-inline-start: auto;
    inset-block-end: calc(
      var(--slider--thumb--share) * (100% - var(--slider--target--size)) + (var(--slider--target--size) - var(--slider--thumb--size)) / 2
    );
  }

  /* Every mark sits in the same cell, so the marks are as tall, or as wide, as the biggest label. */
  .slider > [data-slot="marks"] {
    grid-area: marks;
    display: grid;
    font-size: var(--slider--mark--font-size);
    line-height: 1.25;
  }
  .slider [data-slot="mark"] {
    position: relative;
    grid-area: 1 / 1;
    justify-self: start;
    inset-inline-start: calc(var(--slider--mark) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2);
    translate: -50% 0;
    white-space: nowrap;
  }
  .slider:dir(rtl) [data-slot="mark"] {
    translate: 50% 0;
  }
  .slider[data-orientation="vertical"] [data-slot="mark"] {
    align-self: end;
    inset-inline-start: auto;
    inset-block-end: calc(var(--slider--mark) * (100% - var(--slider--target--size)) + var(--slider--target--size) / 2);
    min-block-size: 1lh;
    translate: 0 50%;
  }
  /* The dot, on the track. */
  .slider [data-slot="mark"]::before {
    content: "";
    position: absolute;
    inset-block-start: calc((var(--slider--target--size) + var(--slider--mark--size)) / -2);
    left: calc(50% - var(--slider--mark--size) / 2);
    inline-size: var(--slider--mark--size);
    block-size: var(--slider--mark--size);
    border-radius: 999px;
    background-color: var(--color--neutral-text);
  }
  .slider[data-orientation="vertical"] [data-slot="mark"]::before {
    inset-block-start: calc(50% - var(--slider--mark--size) / 2);
    left: auto;
    inset-inline-start: calc((var(--slider--target--size) + var(--slider--mark--size)) / -2);
  }

  /* Sizes */
  .slider[data-size="xs"] {
    --slider--track--size: 0.25rem;
    --slider--thumb--size: 0.75rem;
    --slider--mark--size: 0.125rem;
    --slider--mark--font-size: 0.75rem;
  }
  .slider[data-size="sm"] {
    --slider--track--size: 0.375rem;
    --slider--thumb--size: 1rem;
  }
  .slider[data-size="lg"] {
    --slider--track--size: 0.625rem;
    --slider--thumb--size: 1.5rem;
    --slider--mark--font-size: 1rem;
  }
  .slider[data-size="xl"] {
    --slider--track--size: 0.75rem;
    --slider--thumb--size: 2rem;
    --slider--mark--font-size: 1rem;
  }

  /* Colors, each with 3:1 against the track and the page in light and dark mode. They're the Progress's. */
  .slider[data-color="secondary"] {
    --slider--range--background: var(--color--secondary);
  }
  .slider[data-color="success"] {
    --slider--range--background: var(--color--success);
  }
  .slider[data-color="info"] {
    --slider--range--background: var(--color--info);
  }
  /* The theme's amber is too faint on a light track, so light mode takes its text shade. */
  .slider[data-color="warning"] {
    --slider--range--background: light-dark(var(--color--warning-text), var(--color--warning));
  }
  .slider[data-color="error"] {
    --slider--range--background: var(--color--error);
  }
  .slider[data-color="neutral"] {
    --slider--range--background: var(--color--neutral);
  }
  .slider[data-color="light"] {
    --slider--range--background: light-dark(oklch(55.2% 0.016 285.938), oklch(77% 0.012 286));
  }
  .slider[data-color="dark"] {
    --slider--range--background: light-dark(oklch(37% 0.013 285.805), oklch(62% 0.015 286));
  }

  /* States. Each one reads the input's own, so a <fieldset disabled> around it counts too. */
  .slider:has(> [aria-invalid="true"]) {
    --slider--range--background: var(--color--error);
  }
  .slider:has(> [data-slot="control"]:disabled) {
    opacity: 0.5;
  }
  .slider > [data-slot="control"]:disabled {
    cursor: not-allowed;
  }
  /* A halo, which takes no room. The first input is drawn by the first thumb, the second <span>. */
  .slider > [data-slot="control"]:nth-of-type(1):enabled:hover ~ span:nth-of-type(2),
  .slider > [data-slot="control"]:nth-of-type(2):enabled:hover ~ span:nth-of-type(3) {
    box-shadow: 0 0 0 0.25rem color-mix(in srgb, var(--slider--thumb--background) 20%, transparent);
  }
  .slider > [data-slot="control"]:nth-of-type(1):enabled:active ~ span:nth-of-type(2),
  .slider > [data-slot="control"]:nth-of-type(2):enabled:active ~ span:nth-of-type(3) {
    box-shadow: 0 0 0 0.375rem color-mix(in srgb, var(--slider--thumb--background) 30%, transparent);
  }
  .slider > [data-slot="control"]:nth-of-type(1):focus-visible ~ span:nth-of-type(2),
  .slider > [data-slot="control"]:nth-of-type(2):focus-visible ~ span:nth-of-type(3) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  @media (any-pointer: coarse) {
    .slider {
      --slider--target--min-size: 2.75rem;
    }
  }

  /* The thumb never eases to its place, since it would trail behind the pointer. Only the halo fades. */
  @media (prefers-reduced-motion: no-preference) {
    .slider > [data-slot="thumb"] {
      transition: box-shadow 150ms ease-out;
    }
  }

  /* Forced colors mode drops every background, so the parts get system colors. */
  @media (forced-colors: active) {
    .slider > [data-slot="track"] {
      outline: 1px solid CanvasText;
    }
    .slider [data-slot="fill"] {
      forced-color-adjust: none;
      background-color: Highlight;
    }
    .slider > [data-slot="thumb"] {
      forced-color-adjust: none;
      background-color: ButtonText;
    }
    .slider [data-slot="mark"]::before {
      forced-color-adjust: none;
      background-color: CanvasText;
    }
    .slider > [data-slot="control"]:nth-of-type(1):focus-visible ~ span:nth-of-type(2),
    .slider > [data-slot="control"]:nth-of-type(2):focus-visible ~ span:nth-of-type(3) {
      outline-color: Highlight;
    }
    .slider:has(> [data-slot="control"]:disabled) {
      opacity: 1;
      color: GrayText;
    }
    .slider:has(> [data-slot="control"]:disabled) :is([data-slot="fill"], [data-slot="thumb"]) {
      background-color: GrayText;
    }
  }
}
</style>
```

```ts [Slider.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref, shallowRef } from "vue";
import type { AriaAttributes, ComponentPublicInstance } from "vue";
import Field from "../field/Field.vue";
import Slider from "./Slider.vue";

// jsdom has no layout, and doesn't move a range input when a key is pressed. So these tests set
// the input's value and fire the events a browser would, and the checklist checks the pointer
// and the browser's own keys in a browser instead.
const slider = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name });
const values = () => screen.getAllByRole<HTMLInputElement>("slider").map((input) => input.valueAsNumber);
const root = () => document.querySelector<HTMLElement>(".slider")!;
const sent = (form: HTMLFormElement) => new URLSearchParams([...new FormData(form)] as Array<[string, string]>).toString();

// One step of a drag, before it ends.
async function drag(input: HTMLInputElement, value: number) {
  input.value = String(value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await nextTick();
}
// The end of a drag, or of a key press.
const release = (input: HTMLInputElement) => input.dispatchEvent(new Event("change", { bubbles: true }));

// What waits for the browser to finish an event runs in the next task.
const nextTask = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve);
  });

// Waits until the clock has moved on, however long the timers take.
const laterThan = (time: number) => vi.waitUntil(() => Date.now() > time, { interval: 1 });

// Shows a Slider on its own, and passes it new props, as a page would.
type SliderAttributes = InstanceType<typeof Slider>["$props"] & Pick<AriaAttributes, "aria-label" | "aria-invalid">;
function show(initial: SliderAttributes) {
  const props = shallowRef(initial);
  const { container, unmount } = render({ render: () => h(Slider, props.value) });
  const rerender = (next: SliderAttributes) => {
    props.value = { ...props.value, ...next };
    return nextTick();
  };
  return { container, unmount, rerender };
}

const price = {
  range: true,
  start: 20,
  end: 80,
  "aria-label": "Price",
  labels: { start: "Lowest price", end: "Highest price" },
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Slider", () => {
  describe("slider/native-element", () => {
    it("is a native range input for one value, and two for a range", () => {
      const { unmount } = show({ value: 50, "aria-label": "Volume" });
      expect(slider("Volume").tagName).toBe("INPUT");
      expect(slider("Volume")).toHaveAttribute("type", "range");
      unmount();

      show(price);
      expect(values()).toEqual([20, 80]);
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("type", "range");
      }
    });
  });

  describe("slider/first-render", () => {
    it("shows 150 between 100 and 200, with no input from anyone", () => {
      show({ value: 150, min: 100, max: 200, "aria-label": "Volume" });
      expect(slider("Volume").value).toBe("150");
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.5");
    });

    it("starts one value at min, and a range over the whole scale, when they aren't given", () => {
      const { unmount } = show({ min: 10, max: 50, "aria-label": "Volume" });
      expect(values()).toEqual([10]);
      unmount();
      show({ min: 10, max: 50, range: true, "aria-label": "Price" });
      expect(values()).toEqual([10, 50]);
    });
  });

  describe("slider/settles", () => {
    it.each([
      ["below min", { value: -20 }, 0],
      ["above max", { value: 500 }, 100],
      ["between two steps", { value: 47, step: 10 }, 50],
      ["at a max that's off the steps", { value: 10, max: 10, step: 4 }, 8],
      ["on a step counted from min", { value: 6, min: 1, max: 10, step: 3 }, 7],
      ["in decimals", { value: 0.3, max: 1, step: 0.1 }, 0.3],
      ["not a number", { value: Number.NaN, min: 5 }, 5],
    ])("moves a value %s to the nearest allowed one", (_, props, expected) => {
      show({ ...props, "aria-label": "Volume" });
      expect(values()).toEqual([expected]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", String(expected));
    });

    it.each([0, -5])("takes a step of %s as 1", (step) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      show({ value: 33.4, step, "aria-label": "Volume" });
      expect(values()).toEqual([33]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "33");
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.33");
    });
  });

  describe("slider/thumbs-stay-in-order", () => {
    it.each([
      ["moves the end up to keep the gap", { start: 50, end: 55, minGap: 10 }, [50, 60], 10],
      ["moves the start down near the top", { start: 97, end: 99, minGap: 10 }, [90, 100], 10],
      ["moves an end that comes before its start", { start: 60, end: 20 }, [60, 60], 0],
      ["rounds a gap between two steps up", { start: 0, end: 0, minGap: 15, step: 10 }, [0, 20], 20],
      ["puts the thumbs at the ends when the gap is wider than the scale", { start: 40, end: 50, minGap: 500 }, [0, 100], 100],
    ])("%s", (_, props, expected, gap) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      show({ ...price, ...props });
      expect(values()).toEqual(expected);
      expect(root()).toHaveAttribute("data-min-gap", String(gap));
    });

    it("stops a thumb at the other one, less the gap", async () => {
      show({ range: true, labels: price.labels, minGap: 10, "aria-label": "Price" });
      await drag(slider("Highest price"), 80);
      await drag(slider("Lowest price"), 95);
      expect(values()).toEqual([70, 80]);
      await drag(slider("Highest price"), 5);
      expect(values()).toEqual([70, 80]);
    });

    it.each([
      ["lowest", "Lowest price", 95, "price=80&price=80"],
      ["highest", "Highest price", 5, "price=20&price=20"],
    ])("never lets the page or its form see the %s thumb cross the other", async (_, name, value, expected) => {
      const seen: Array<string> = [];
      const { container } = render({
        render: () => h("form", { onInput: () => seen.push(sent(container.querySelector("form")!)) }, [h(Slider, { ...price, name: "price" })]),
      });
      // Vue drops an event that bubbles to a listener added in the same millisecond.
      await laterThan(Date.now());
      await drag(slider(name), value);
      expect(seen).toEqual([expected]);
    });

    it("writes both values on the first move, when the page's own broke the gap", async () => {
      const onStart = vi.fn();
      const onEnd = vi.fn();
      show({ ...price, start: 50, end: 55, minGap: 10, "onUpdate:start": onStart, "onUpdate:end": onEnd });
      expect(onEnd).not.toHaveBeenCalled();

      await drag(slider("Lowest price"), 40);
      expect(onStart).toHaveBeenLastCalledWith(40);
      expect(onEnd).toHaveBeenLastCalledWith(60);
    });
  });

  describe("slider/keyboard", () => {
    // Presses a key, and says whether the browser still gets to act on it.
    const press = (input: HTMLInputElement, key: string, init: KeyboardEventInit = {}) =>
      input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));

    it("mirrors Left and Right in right-to-left, and commits each press", async () => {
      const onCommit = vi.fn();
      render({
        render: () => h("div", { dir: "rtl" }, [h(Slider, { "aria-label": "Volume", onCommit })]),
      });
      // jsdom doesn't inherit `direction`, as browsers do.
      root().style.direction = "rtl";
      await drag(slider("Volume"), 50);

      // Canceled, so the browser doesn't move it as well.
      expect(press(slider("Volume"), "ArrowLeft")).toBe(false);
      await nextTick();
      expect(values()).toEqual([51]);
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([50]);
      expect(onCommit.mock.calls.map(([change]) => change.value)).toEqual([51, 50]);
    });

    it("raises a vertical slider with Right, in either direction", async () => {
      show({ orientation: "vertical", "aria-label": "Volume" });
      await drag(slider("Volume"), 50);
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([51]);

      root().style.direction = "rtl";
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([52]);
      press(slider("Volume"), "ArrowLeft");
      await nextTick();
      expect(values()).toEqual([51]);
    });

    it("leaves every other key, and shortcuts, to the browser", () => {
      const onCommit = vi.fn();
      show({ value: 50, "aria-label": "Volume", onCommit });
      expect(press(slider("Volume"), "ArrowRight")).toBe(true);
      root().style.direction = "rtl";
      for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]) {
        expect(press(slider("Volume"), key)).toBe(true);
      }
      expect(press(slider("Volume"), "ArrowLeft", { altKey: true })).toBe(true);
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("commits nothing at the end of the scale, where a press changes nothing", async () => {
      const onCommit = vi.fn();
      show({ value: 100, orientation: "vertical", "aria-label": "Volume", onCommit });
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(onCommit).not.toHaveBeenCalled();
    });
  });

  describe("slider/commit", () => {
    it("updates the value all along a drag, and commits once at its end", async () => {
      const onUpdate = vi.fn();
      const onCommit = vi.fn();
      show({ "aria-label": "Volume", "onUpdate:value": onUpdate, onCommit });

      for (const value of [51, 52, 53]) {
        await drag(slider("Volume"), value);
      }
      expect(onUpdate.mock.calls).toEqual([[51], [52], [53]]);
      expect(onCommit).not.toHaveBeenCalled();

      release(slider("Volume"));
      expect(onCommit.mock.calls).toEqual([[{ value: 53, start: 53, end: 53 }]]);
    });

    // WebKit fires no `change` when a script held the thumb back during the drag.
    it("commits once when people let go, whether or not the browser fires a change", async () => {
      const onCommit = vi.fn();
      show({ "aria-label": "Volume", onCommit });
      const letGo = async () => {
        await fireEvent.pointerUp(document.body);
        await nextTask();
      };

      await drag(slider("Volume"), 60);
      await letGo();
      expect(onCommit.mock.calls).toEqual([[{ value: 60, start: 60, end: 60 }]]);

      await drag(slider("Volume"), 70);
      release(slider("Volume"));
      await letGo();
      await letGo();
      expect(onCommit).toHaveBeenCalledTimes(2);
    });

    it("commits nothing when a change ends where it started, like a key press at the other thumb", async () => {
      const onCommit = vi.fn();
      show({ range: true, labels: price.labels, "aria-label": "Price", onCommit });
      await drag(slider("Highest price"), 50);
      await drag(slider("Lowest price"), 50);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 51);
      release(slider("Lowest price"));
      expect(values()).toEqual([50, 50]);
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 40);
      await drag(slider("Lowest price"), 50);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 49);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenLastCalledWith({ value: 50, start: 49, end: 50 });
    });

    it("leaves no listener on the document once it's gone", () => {
      const added = vi.spyOn(document, "addEventListener");
      const removed = vi.spyOn(document, "removeEventListener");
      const { unmount } = show({ "aria-label": "Volume" });
      const listeners = added.mock.calls.map(([type, listener]) => [type, listener]);
      expect(listeners.map(([type]) => type)).toEqual(expect.arrayContaining(["pointerup", "touchend", "keyup", "reset"]));
      unmount();
      expect(removed.mock.calls.map(([type, listener]) => [type, listener])).toEqual(expect.arrayContaining(listeners));
    });

    it("reports both ends of a range", async () => {
      const onCommit = vi.fn();
      show({ range: true, labels: price.labels, "aria-label": "Price", onCommit });
      await drag(slider("Lowest price"), 20);
      await drag(slider("Highest price"), 60);
      release(slider("Highest price"));
      expect(onCommit.mock.calls).toEqual([[{ value: 60, start: 20, end: 60 }]]);
    });
  });

  describe("slider/accessible-name", () => {
    it("takes its name from a label, aria-label or aria-labelledby, on the input", () => {
      render({
        render: () => [
          h("label", { for: "volume" }, "Volume"),
          h(Slider, { id: "volume" }),
          h(Slider, { "aria-label": "Balance" }),
          h("span", { id: "bass" }, "Bass"),
          h(Slider, { "aria-labelledby": "bass" }),
        ],
      });
      for (const name of ["Volume", "Balance", "Bass"]) {
        expect(slider(name).tagName).toBe("INPUT");
      }
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });
  });

  describe("slider/thumb-names", () => {
    it("names the pair as a group, and each thumb on its own", () => {
      show(price);
      const group = within(screen.getByRole("group", { name: "Price" }));
      expect(group.getByRole("slider", { name: "Lowest price" })).toHaveValue("20");
      expect(group.getByRole("slider", { name: "Highest price" })).toHaveValue("80");
    });
  });

  describe("slider/translatable", () => {
    it("takes both thumbs' names from labels, which start as Minimum and Maximum", () => {
      const { unmount } = show({ range: true, "aria-label": "Price" });
      expect(slider("Minimum")).toBeInTheDocument();
      expect(slider("Maximum")).toBeInTheDocument();
      unmount();

      show({ range: true, "aria-label": "السعر", labels: { start: "أدنى سعر", end: "أعلى سعر" } });
      expect(slider("أدنى سعر")).toBeInTheDocument();
      expect(slider("أعلى سعر")).toBeInTheDocument();
    });
  });

  describe("slider/value-text", () => {
    it("always has the value in words, or else the number", async () => {
      const { rerender } = show({ value: 50, "aria-label": "Volume" });
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "50");
      await rerender({ valueText: "50 decibels" });
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "50 decibels");
    });

    it("gives each end of a range its own", () => {
      show({ ...price, valueText: { start: "$20", end: "$80" } });
      expect(slider("Lowest price")).toHaveAttribute("aria-valuetext", "$20");
      expect(slider("Highest price")).toHaveAttribute("aria-valuetext", "$80");
    });
  });

  describe("slider/native-bounds", () => {
    it("sets min, max and step, and no ARIA bounds, on both thumbs", () => {
      show({ ...price, min: 10, max: 90, step: 5 });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("min", "10");
        expect(input).toHaveAttribute("max", "90");
        expect(input).toHaveAttribute("step", "5");
        expect(input).not.toHaveAttribute("aria-valuemin");
        expect(input).not.toHaveAttribute("aria-valuemax");
        expect(input).not.toHaveAttribute("aria-valuenow");
      }
    });
  });

  describe("slider/vertical", () => {
    it("says which way it runs", async () => {
      const { rerender } = show({ "aria-label": "Volume" });
      expect(slider("Volume")).toHaveAttribute("aria-orientation", "horizontal");
      await rerender({ orientation: "vertical" });
      expect(slider("Volume")).toHaveAttribute("aria-orientation", "vertical");
      expect(root()).toHaveAttribute("data-orientation", "vertical");
    });
  });

  describe("slider/decorative-parts", () => {
    it("hides everything it draws from assistive technologies", () => {
      show({ ...price, marks: [{ value: 0, label: "$0" }, { value: 50 }, { value: 100, label: "$100" }] });
      const drawn = [...root().children].filter((child) => child.tagName !== "INPUT");
      expect(drawn.map((part) => part.getAttribute("data-slot"))).toEqual(["track", "thumb", "thumb", "marks"]);
      for (const part of drawn) {
        expect(part).toHaveAttribute("aria-hidden", "true");
      }
      const marks = [...root().querySelectorAll<HTMLElement>('[data-slot="mark"]')];
      expect(marks.map((mark) => [mark.textContent, mark.style.getPropertyValue("--slider--mark")])).toEqual([
        ["$0", "0"],
        ["", "0.5"],
        ["$100", "1"],
      ]);
    });
  });

  describe("slider/described", () => {
    it("is described by its hint and error, on every thumb", () => {
      render({
        render: () => [
          h(Slider, { ...price, "aria-describedby": "price-hint" }),
          h("p", { id: "price-hint" }, "Before shipping"),
        ],
      });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAccessibleDescription("Before shipping");
      }
      expect(root()).not.toHaveAttribute("aria-describedby");
    });
  });

  describe("slider/invalid-state", () => {
    it("is invalid on every thumb, and only while it's set", async () => {
      const { rerender } = show({ ...price, "aria-invalid": "true" });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("aria-invalid", "true");
      }
      expect(root()).not.toHaveAttribute("aria-invalid");
      await rerender({ "aria-invalid": false });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).not.toHaveAttribute("aria-invalid");
      }
    });
  });

  describe("slider/in-a-field", () => {
    it("is named by the Field's label, and takes its hint, error and disabled state", () => {
      const props = { id: "volume", label: "Volume", hint: "For this call", error: "Turn it down", disabled: true };
      render({ render: () => h(Field, props, () => h(Slider, { name: "volume" })) });
      expect(slider("Volume")).toHaveAccessibleDescription("For this call Turn it down");
      expect(slider("Volume")).toHaveAttribute("aria-invalid", "true");
      expect(slider("Volume")).toBeDisabled();
    });

    it("names a range's pair from the Field's label, and describes both thumbs", () => {
      const props = { id: "price", label: "Price", hint: "Before shipping", error: "Pick a wider range", disabled: true };
      render({
        render: () => h(Field, props, () => h(Slider, { range: true, labels: price.labels, "aria-labelledby": "price-label" })),
      });
      const group = within(screen.getByRole("group", { name: "Price" }));
      for (const name of ["Lowest price", "Highest price"]) {
        const input = group.getByRole("slider", { name });
        expect(input).toHaveAccessibleDescription("Before shipping Pick a wider range");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toBeDisabled();
      }
    });
  });

  describe("slider/controllable", () => {
    it("binds one value, and follows a change from the page", async () => {
      const volume = ref(50);
      const onCommit = vi.fn();
      render({
        render: () =>
          h(Slider, { value: volume.value, "onUpdate:value": (value: number) => (volume.value = value), "aria-label": "Volume", onCommit }),
      });
      await drag(slider("Volume"), 60);
      expect(volume.value).toBe(60);
      volume.value = 30;
      await nextTick();
      expect(values()).toEqual([30]);
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.3");
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("binds a range's two ends, and moves both at once", async () => {
      const range = ref({ start: 20, end: 40 });
      render({ render: () => h(Slider, { ...price, ...range.value }) });
      range.value = { start: 60, end: 90 };
      await nextTick();
      expect(values()).toEqual([60, 90]);
    });

    it("keeps its own value when nothing is bound", async () => {
      show({ "aria-label": "Volume" });
      await drag(slider("Volume"), 60);
      expect(values()).toEqual([60]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "60");
    });

    it("goes back to the value the page holds, when the page doesn't take a change", async () => {
      show({ value: 50, "aria-label": "Volume", "onUpdate:value": () => {} });
      await drag(slider("Volume"), 60);
      await nextTick();
      expect(values()).toEqual([50]);
    });

    it("follows a new scale", async () => {
      const { rerender } = show({ value: 80, "aria-label": "Volume" });
      await rerender({ max: 50 });
      expect(values()).toEqual([50]);
      await rerender({ max: 200 });
      expect(values()).toEqual([80]);
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.4");
    });
  });

  describe("slider/form-control", () => {
    it("sends one value, or a range's two under one name with the lowest first", () => {
      const { container } = render({
        render: () => h("form", [h(Slider, { name: "volume", value: 50, "aria-label": "Volume" }), h(Slider, { ...price, name: "price" })]),
      });
      expect(sent(container.querySelector("form")!)).toBe("volume=50&price=20&price=80");
    });

    it("goes back to its first values on a reset, without a commit", async () => {
      const volume = ref(50);
      const onCommit = vi.fn();
      const { container } = render({
        render: () =>
          h("form", [
            h(Slider, {
              name: "volume",
              value: volume.value,
              "onUpdate:value": (value: number) => (volume.value = value),
              "aria-label": "Volume",
              onCommit,
            }),
            h(Slider, { range: true, start: 20, end: 40, name: "price", "aria-label": "Price", onCommit }),
          ]),
      });
      const form = container.querySelector("form")!;
      await drag(slider("Volume"), 60);
      await drag(slider("Maximum"), 90);
      await drag(slider("Minimum"), 70);
      expect(sent(form)).toBe("volume=60&price=70&price=90");

      form.reset();
      await nextTask();
      expect(sent(form)).toBe("volume=50&price=20&price=40");
      expect(volume.value).toBe(50);
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("keeps its values when another form resets, or when the page cancels a reset", async () => {
      const { container } = render({
        render: () => [
          h("form", { onReset: (event: Event) => event.preventDefault() }, [h(Slider, { name: "volume", "aria-label": "Volume" })]),
          h("form"),
        ],
      });
      await drag(slider("Volume"), 60);
      for (const form of container.querySelectorAll("form")) {
        form.reset();
      }
      await nextTask();
      expect(values()).toEqual([60]);
    });
  });

  describe("slider/disabled", () => {
    it("can't be focused, changed or sent", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () =>
          h("form", [
            h(Slider, { name: "volume", value: 50, "aria-label": "Volume", disabled: true, orientation: "vertical" }),
            h(Slider, { ...price, name: "price", disabled: true }),
          ]),
      });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toBeDisabled();
      }
      await user.tab();
      expect(document.body).toHaveFocus();
      expect(sent(container.querySelector("form")!)).toBe("");
    });

    it("is disabled along with a fieldset around it", () => {
      render({ render: () => h("fieldset", { disabled: true }, [h(Slider, { "aria-label": "Volume" })]) });
      expect(slider("Volume")).toBeDisabled();
    });
  });

  describe("slider/root-attributes", () => {
    it("puts a class, other attributes, listeners and a ref on the root", async () => {
      const onPointerdown = vi.fn();
      const instance = ref<ComponentPublicInstance<{ root: HTMLElement }>>();
      render({
        render: () => h(Slider, { ref: instance, class: "volume", "data-testid": "volume", onPointerdown, id: "volume", "aria-label": "Volume" }),
      });
      expect(screen.getByTestId("volume")).toBe(root());
      expect(root()).toHaveClass("slider", "volume");
      expect(instance.value?.root).toBe(root());
      await fireEvent.pointerDown(slider("Volume"));
      expect(onPointerdown).toHaveBeenCalledTimes(1);
      // The id goes to the input, so a label can point at it.
      expect(slider("Volume")).toHaveAttribute("id", "volume");
      expect(root()).not.toHaveAttribute("id");
    });
  });

  describe("slider/deterministic-dom", () => {
    it("renders the same markup every time, and never replaces an input", async () => {
      const props = { ...price, marks: [{ value: 0, label: "$0" }] };
      const first = show(props).container.innerHTML;
      const { container, rerender } = show(props);
      expect(container.innerHTML).toBe(first);

      const inputs = [...container.querySelectorAll("input")];
      await rerender({ start: 30, disabled: true, "aria-invalid": "true", size: "lg" });
      expect([...container.querySelectorAll("input")]).toEqual(inputs);
    });
  });

  describe("slider/data-attributes", () => {
    // Leaves out the attribute Vue scopes the styles with.
    const data = () => Object.fromEntries(Object.entries(root().dataset).filter(([key]) => !key.startsWith("v-")));

    it("marks its parts, and mirrors its look and state on the root", async () => {
      const { rerender } = show({ "aria-label": "Volume" });
      expect([...root().children].map((part) => part.getAttribute("data-slot"))).toEqual(["control", "track", "thumb"]);
      expect(root().querySelector('[data-slot="track"] > [data-slot="fill"]')).toBeInTheDocument();
      expect(data()).toEqual({ orientation: "horizontal", size: "md", color: "primary" });

      await rerender({ range: true, minGap: 5, orientation: "vertical", size: "lg", color: "info", disabled: true });
      expect(data()).toEqual({ range: "", minGap: "5", orientation: "vertical", size: "lg", color: "info", disabled: "" });
    });
  });

  describe("slider/dev-warnings", () => {
    it.each([
      ["no name", {}, "no name"],
      ["a range with no name", { range: true }, "no name"],
      ["a max that isn't above min", { "aria-label": "Volume", min: 10, max: 10 }, "max"],
      ["a step of 0", { "aria-label": "Volume", step: 0 }, "step"],
      ["a gap wider than the scale", { "aria-label": "Price", range: true, minGap: 101 }, "minGap"],
    ])("warns about %s", (_, props, message) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      show(props);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(message), expect.anything());
    });

    it("stays quiet when nothing is wrong", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render({
        render: () => [
          h("label", { for: "volume" }, "Volume"),
          h(Slider, { id: "volume" }),
          h(Slider, { ...price, minGap: 100 }),
        ],
      });
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
```
:::
::

## Sources

- [HTML Standard: the input element's range state](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)), for the native slider, its scale, its steps and its reset, and [constructing a form's entries](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set), for two values under one name
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), for leaving `aria-valuemin` and `aria-valuemax` off a native range input
- [WAI-ARIA 1.2: slider](https://www.w3.org/TR/wai-aria-1.2/#slider), for the role, its orientation and its invalid state, and [group](https://www.w3.org/TR/wai-aria-1.2/#group), for a range's pair
- [ARIA Authoring Practices Guide: Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/), for the keys, and for its warning about touch screen readers
- [ARIA Authoring Practices Guide: Slider (Multi-Thumb)](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/), for thumbs that keep their order, and for the moving bounds we leave out
- [ARIA Authoring Practices Guide: range-related properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/), for the value in words
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the thumb and the fill, and [SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the marks' labels
- [Understanding SC 2.5.1: Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) and [SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), for a drag that can leave the track, and for a press that does the same work
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for the 24px
- [Understanding SC 3.2.2: On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), for a change with no surprises
- [Chromium's Android accessibility code](https://github.com/chromium/chromium/blob/main/content/browser/accessibility/browser_accessibility_android.cc), for the percentage TalkBack gets without `aria-valuetext`
- [WebKit's range input code](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/RangeInputType.cpp), for the arrow keys it doesn't mirror
- [Paul J. Adam: multi-thumb sliders](https://pauljadam.com/demos/multithumb-slider.html), for how native and custom ones do on touch screen readers
- [Evinced: multi-thumb slider](https://knowledge.evinced.com/web/ui-patterns/multi-thumb-slider), for whole names on each thumb
- [Nielsen Norman Group: slider design](https://www.nngroup.com/articles/gui-slider-controls/), for when not to use one, and for a value that a finger doesn't cover
- [Baymard Institute: slider interfaces](https://baymard.com/blog/slider-interfaces), for pairing a slider with text fields, and for the case against a press on a range's track
- [Carbon Design System: slider](https://carbondesignsystem.com/components/slider/usage/), for a slider beside an input
- [Radix: Slider](https://www.radix-ui.com/primitives/docs/components/slider) and [React Aria: Slider](https://react-aria.adobe.com/Slider), for an event of its own at the end of a change
- [React: input](https://react.dev/reference/react-dom/components/input), for an `onChange` that runs on every update
- [MDN: vertical form controls](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Writing_modes/Vertical_controls), [touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) and [forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors), for the CSS behind them
