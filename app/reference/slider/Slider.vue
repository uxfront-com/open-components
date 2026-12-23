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
