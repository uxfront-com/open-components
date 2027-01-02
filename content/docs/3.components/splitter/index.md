---
title: Splitter
description: How to build a splitter that lets people size two panels with a drag, a press or the keyboard, and when a fixed layout or a fold is enough.
seo:
  title: "Accessible Splitter - Guidelines"
navigation:
  title: Overview
  category: Layout
---

Splitters let people give more room to the panel they're working in, like the text of a file beside a list of files. They show up in code editors, mail apps and other tools where two panels are open at once.

They're often built for a mouse and nothing else. Think of a line that's one pixel wide and takes three tries to grab, a drag that stops as soon as the pointer passes over a frame, or a handle that a screen reader says is there and that no key can move.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/splitter/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a splitter looks, from its grip and its two buttons to the edges, small screens, forced colors and its tokens.
:::

:::card{to="/docs/components/splitter/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a splitter behaves for every person and input, from when to use one to its keys, its presses, folding and a page with no script.
:::

:::card{to="/docs/components/splitter/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Splitter, from its two slots and the size they can bind to saving that size in a cookie.
:::

:::card{to="/docs/components/splitter/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a splitter, from the slider in the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Splitter from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can drag the handles, press them and use the arrow keys as you read.

Inkline's Splitter has the standard's names for its props, slots and events, and adds a `color`: `light`, `dark` or `neutral`. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Splitter with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/splitter/ax#deterministic).

With Astro picked, the examples show both panels at their starting size and no handle, since Inkline's Astro preview runs no client code. That's also what people get [before the script runs](/docs/components/splitter/ux#before-the-script-runs). The playground shows React there.

Many layouts need no handle. [When to use one](/docs/components/splitter/ux#when-to-use-one) says what to use instead.

Each example goes by the width of its own frame. On a phone, side by side panels stack and there's no handle. The playground shares its frame with its controls, and on some laptops its panels stack too. Pick `vertical` to try the handle there.

::inkline-example{example="splitter/SplitterPlayground" title="Splitter playground" controls :height="420"}
::

| Aspect    | Splitter |
| --------- | -------- |
| Element   | A `<div>` with two panels, and a native `<input type="range">` between them |
| Role      | `slider`, for the handle. The panels keep the roles of what's in them |
| Name      | `label`, which says what the handle sizes, like "File list width" |
| Value     | The start panel's share of the room, like "40%", or "Folded" |
| Drag      | With a mouse, a pen or a finger. It goes on over a frame and outside the Splitter |
| Press     | A press on the handle shows two buttons, and each press on one is a step |
| Keyboard  | The arrow keys, `Page Up`, `Page Down`, `Home` and `End` move the handle, and `Enter` folds a panel |
| Folding   | One panel, when you ask for it. The handle stays as the way back |
| Script    | Both panels show at their starting size without it. The handle comes with it |
| Small     | Under `30rem` of its own width, side by side panels stack and the handle goes |
| WCAG 2.2  | 1.4.4, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 2.5.2, 2.5.7, 2.5.8, 3.1.2 and 4.1.2. It goes beyond 1.4.1, and asks for more than 1.4.4, 1.4.11, 2.5.8 and 4.1.2 in places |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A splitter meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Splitter, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like a starting size that suits most people, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like the name of the handle.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. The rest are our own **Open Components** rules, like a drag that goes on over a frame.

A rule that asks for more than its criterion says **beyond** in its basis. WCAG is met by a handle of 24px for example, and `splitter/coarse-target-size` asks for 44px with a finger.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/splitter/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/splitter/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/splitter/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/splitter/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule in the [checklist](/docs/components/splitter#checklist), apart from `splitter/heard-well`, which we haven't checked with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves: a native range as the handle, two buttons after a press, and a handle that stays when a panel folds.

::code-collapse
:::code-group
```vue [Splitter.vue]
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch, watchEffect } from "vue";
import { answer, askOf, isStuck, limitsOf, placeOf, restOf, settle } from "./size";
import type { Ask, Side, Size } from "./size";
import "./splitter.css";

/** The Splitter's own words, in the language of `locale`. */
export interface SplitterLabels {
  /** The size, in words. `{percent}` is the start panel's share, like 40%. */
  value: string;
  /** What people hear while a panel is folded. */
  folded: string;
  /** The names of the two buttons. `{label}` is the Splitter's. */
  decrease: string;
  increase: string;
}

/** What `commit` reports. */
export interface SplitterCommit {
  value: number;
  folded: boolean;
}

export interface SplitterProps {
  /** Names the handle for what it sizes, like "File list width". */
  label: string;
  /** The way the handle moves: `horizontal` for panels side by side, `vertical` for one over the other. */
  orientation?: "horizontal" | "vertical";
  /** The limits, as the start panel's share in percent. */
  min?: number;
  max?: number;
  /** How far a key or a button moves the handle, in percent. A drag can end between two steps. */
  step?: number;
  /** The panel people can fold. */
  foldable?: Side;
  /** How the percentage is written, like `fa-IR` for Persian digits. */
  locale?: string;
  labels?: Partial<SplitterLabels>;
}

const { label, orientation = "horizontal", min = 20, max = 80, step = 5, foldable, locale = "en-US", labels } = defineProps<SplitterProps>();

/** The start panel's share of the room, in percent, which `v-model:value` binds. */
const value = defineModel<number>("value", { default: 50 });
/** Whether the panel that `foldable` names is folded, which `v-model:folded` binds. */
const folded = defineModel<boolean>("folded", { default: false });

const emit = defineEmits<{
  /** Once at the end of a change by people, unless it ends where it started. Save the size on this one. */
  commit: [size: SplitterCommit];
}>();

defineSlots<{
  /** The first panel: on the left where the page reads left to right, or on top. */
  start?: () => unknown;
  end?: () => unknown;
}>();

/** How far a press can wander, in pixels, and still be a press. */
const SLOP = 4;

const root = useTemplateRef<HTMLElement>("root");
const panels = useTemplateRef<HTMLElement>("panels");
const input = useTemplateRef<HTMLInputElement>("input");

// The handle does nothing before the script runs, so it isn't in the server's markup. The stylesheet keeps its room.
const ready = ref(false);
/** People pressed the handle, so its two buttons show. */
const pressed = ref(false);

const vertical = computed(() => orientation === "vertical");
const limits = computed(() => limitsOf(min, max));
// A native input takes a step of 0 or less as 1, so a key does too.
const unit = computed(() => (step > 0 ? step : 1));
const size = computed<Size>(() => ({ value: settle(value.value, limits.value), folded: !!foldable && folded.value }));
/** What the input holds. It takes whole numbers alone, and a drag can end between two. */
const shown = computed(() => Math.round(placeOf(size.value, foldable)));

const words = computed<SplitterLabels>(() => ({
  value: "{percent}",
  folded: "Folded",
  decrease: "Decrease {label}",
  increase: "Increase {label}",
  ...labels,
}));
const fill = (text: string, values: Record<string, string>) => text.replaceAll(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
const valueText = computed(() =>
  fill(size.value.folded ? words.value.folded : words.value.value, {
    percent: new Intl.NumberFormat(locale, { style: "percent" }).format(size.value.value / 100),
  }),
);

/** The size from before the change that's on its way. */
let before: Size | undefined;

function ask(what: Ask) {
  before ??= size.value;
  const next = answer(what, size.value, before, limits.value, foldable);
  value.value = next.value;
  folded.value = next.folded;
  return hold();
}

/** Puts the input on the size the Splitter has, once the app has had its say. It can cap a change, or refuse it. */
async function hold() {
  await nextTick();
  if (input.value && input.value.valueAsNumber !== shown.value) {
    input.value.value = String(shown.value);
  }
}

/** The change is over, so the app hears of it, if there was one. */
async function finish() {
  await nextTick();
  const from = before;
  before = undefined;
  const { value: now, folded: away } = size.value;
  if (from && (from.value !== now || from.folded !== away)) {
    emit("commit", { value: now, folded: away });
  }
}

function change(what: Ask) {
  ask(what);
  return finish();
}

let drag: { id: number; at: number; from: number; room: number; moving: boolean } | undefined;
const along = (event: PointerEvent) => (vertical.value ? event.clientY : event.clientX);
const lengthOf = (el: Element | null) => el?.getBoundingClientRect()[vertical.value ? "height" : "width"] ?? 0;
const isRtl = () => root.value !== null && getComputedStyle(root.value).direction === "rtl";

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0 || drag) {
    return;
  }
  // The press would select text and take focus from the input, which the keys need.
  event.preventDefault();
  input.value?.focus({ preventScroll: true });
  if ((event.target as Element).closest("button")) {
    return;
  }
  const handle = event.currentTarget as HTMLElement;
  // Every move of this pointer comes here from now on, over a frame and outside the window too.
  handle.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId,
    at: along(event),
    from: placeOf(size.value, foldable),
    room: lengthOf(panels.value) - lengthOf(handle),
    moving: false,
  };
}

function onPointermove(event: PointerEvent) {
  if (event.pointerId !== drag?.id || drag.room <= 0) {
    return;
  }
  const by = (along(event) - drag.at) * (!vertical.value && isRtl() ? -1 : 1);
  if (!drag.moving && Math.abs(by) < SLOP) {
    return;
  }
  drag.moving = true;
  pressed.value = false;
  ask({ kind: "drag", to: drag.from + (by / drag.room) * 100 });
}

/** People let go, or the browser took the pointer away, like for an alert. */
function onRelease(event: PointerEvent) {
  if (event.pointerId !== drag?.id) {
    return;
  }
  const { moving } = drag;
  drag = undefined;
  if (moving) {
    finish();
  } else if (event.type === "pointerup") {
    pressed.value = true;
  }
}

/** A screen reader or a voice command clicks with no pointer. */
function onClick(event: MouseEvent) {
  if (event.detail === 0) {
    input.value?.focus({ preventScroll: true });
    pressed.value = true;
  }
}

function onFocusout(event: FocusEvent) {
  if (!(event.currentTarget as Element).contains(event.relatedTarget as Node | null)) {
    pressed.value = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  const modified = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
  if (event.key === "Enter") {
    // In a form, the browser would send it, with a modifier too.
    event.preventDefault();
    if (!modified && !event.repeat) {
      change({ kind: "fold" });
    }
    return;
  }
  if (modified) {
    return;
  }
  if (event.key === "Escape" && pressed.value) {
    event.preventDefault();
    pressed.value = false;
    return;
  }
  const asked = askOf(event.key, event.repeat, unit.value, vertical.value, isRtl());
  if (asked) {
    event.preventDefault();
    change(asked);
  }
}

/** The keys never get here, so a screen reader moved the input: by one step at least, whatever the browser's own step is. */
function onInput(event: Event) {
  const by = (event.target as HTMLInputElement).valueAsNumber - shown.value;
  if (by !== 0) {
    change({ kind: "step", by: Math.sign(by) * Math.max(unit.value, Math.abs(by)) });
  }
}

const off = (by: number) => (isStuck(by, size.value, limits.value, foldable) ? "true" : undefined);

// It runs before the panel goes, while the page still knows that focus was in it. Stacked panels stay, and so does focus.
watch(
  () => (size.value.folded ? foldable : undefined),
  async (side) => {
    const panel = side && root.value?.querySelector(`:scope > [data-slot="panels"] > [data-slot="${side}"]`);
    if (panel?.contains(document.activeElement)) {
      await nextTick();
      input.value?.focus({ preventScroll: true });
    }
  },
);

onMounted(() => {
  ready.value = true;

  if (import.meta.env.DEV) {
    watchEffect(() => {
      if (!label?.trim()) {
        console.warn('[Splitter] has no label, so screen readers can\'t say what it sizes: give it one, like "File list width".', root.value);
      }
      if (!(max > min)) {
        console.warn(`[Splitter] has a max of ${max}, which isn't above its min of ${min}, so its handle can't move.`, root.value);
      }
      if (folded.value && !foldable) {
        console.warn("[Splitter] is folded, and foldable names no panel, so both of them show.", root.value);
      }
      const box = root.value?.getBoundingClientRect();
      if (vertical.value && box?.width && !box.height) {
        console.warn("[Splitter] is vertical and has no height, so nothing in it shows: give it one from a class.", root.value);
      }
    });
  }
});
</script>

<template>
  <div
    ref="root"
    class="splitter"
    :data-orientation="orientation"
    :data-folded="size.folded ? foldable : undefined"
    :style="{ '--splitter--start': size.value, '--splitter--end': restOf(size.value) }"
  >
    <div ref="panels" data-slot="panels">
      <div data-slot="start"><slot name="start" /></div>
      <div
        data-slot="handle"
        @pointerdown="onPointerdown"
        @pointermove="onPointermove"
        @pointerup="onRelease"
        @pointercancel="onRelease"
        @lostpointercapture="onRelease"
        @mousedown.prevent
        @click="onClick"
        @focusout="onFocusout"
      >
        <template v-if="ready">
          <!-- Native, and invisible under the grip, which only draws it. A separator is what the APG has here, and
               NVDA, TalkBack and VoiceOver on iOS can't move one. -->
          <input
            ref="input"
            data-slot="control"
            type="range"
            :min="foldable === 'start' ? 0 : limits.min"
            :max="foldable === 'end' ? 100 : limits.max"
            step="1"
            :value="shown"
            :aria-label="label"
            :aria-orientation="orientation"
            :aria-valuetext="valueText"
            @keydown="onKeydown"
            @input="onInput"
          />
          <span data-slot="grip" aria-hidden="true" />
          <!-- Out of the tab order, since the keys do more from the handle. -->
          <template v-if="pressed">
            <button type="button" tabindex="-1" data-slot="decrease" :aria-label="fill(words.decrease, { label })" :aria-disabled="off(-unit)" @click.stop="change({ kind: 'step', by: -unit })">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" tabindex="-1" data-slot="increase" :aria-label="fill(words.increase, { label })" :aria-disabled="off(unit)" @click.stop="change({ kind: 'step', by: unit })">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </template>
        </template>
      </div>
      <div data-slot="end"><slot name="end" /></div>
    </div>
  </div>
</template>
```

```ts [size.ts]
// A Splitter's arithmetic and its keys. There's no Vue and no page in here, so it works in any framework.

/** The panel people can fold. */
export type Side = "start" | "end";

export interface Limits {
  min: number;
  max: number;
}

export interface Size {
  /** The start panel's share of the room, in percent. */
  value: number;
  /** The panel that can fold is folded. `value` is then the size it comes back at. */
  folded: boolean;
}

/** What people ask of the handle. Every size is in percent. */
export type Ask =
  | { kind: "drag"; to: number }
  /** Toward the end when `by` is above 0. `held` is a key that repeats. */
  | { kind: "step"; by: number; held?: boolean }
  | { kind: "limit"; last: boolean }
  | { kind: "fold" };

/** `Page Up` and `Page Down` take this many steps. */
const PAGE = 4;

// A drag gives a share like 41.66666666666667, and two decimals are finer than a pixel on any screen.
const tidy = (value: number) => Number(value.toFixed(2));

/** Limits that hold: from 0 to 100, and never crossed. */
export function limitsOf(min: number, max: number): Limits {
  const low = Math.min(100, Math.max(0, min));
  return { min: low, max: Math.max(low, Math.min(100, max)) };
}

/** The nearest size between the limits. */
export function settle(value: number, { min, max }: Limits) {
  return tidy(Math.min(max, Math.max(min, Number.isFinite(value) ? value : 50)));
}

/** What's left for the end panel. */
export const restOf = (value: number) => tidy(100 - value);

/** Where the handle is, in percent. A folded panel has no room at all. */
export function placeOf({ value, folded }: Size, side: Side | undefined) {
  if (folded && side) {
    return side === "start" ? 0 : 100;
  }
  return value;
}

/** Half way past its limit, a dragged panel folds. It keeps the size it had before the drag. */
function dragged(to: number, before: Size, limits: Limits, side: Side | undefined): Size {
  const folds = (side === "start" && to < limits.min / 2) || (side === "end" && to > (100 + limits.max) / 2);
  return folds ? { value: before.value, folded: true } : { value: settle(to, limits), folded: false };
}

function stepped(now: Size, by: number, held: boolean, limits: Limits, side: Side | undefined): Size {
  // Away from the edge the panel folds to.
  const opens = side === "start" ? by > 0 : by < 0;
  if (now.folded) {
    return { ...now, folded: !opens };
  }
  const value = settle(now.value + by, limits);
  // It's at the limit already, so this step folds the panel. A held key stops there, or people would fold it by accident.
  return { value, folded: !!side && !opens && !held && value === now.value };
}

/** The size people get for what they ask. `before` is the size from before the drag or the key. */
export function answer(ask: Ask, now: Size, before: Size, limits: Limits, side: Side | undefined): Size {
  switch (ask.kind) {
    case "drag":
      return dragged(ask.to, before, limits, side);
    case "step":
      return stepped(now, ask.by, ask.held ?? false, limits, side);
    case "limit":
      return { value: ask.last ? limits.max : limits.min, folded: false };
    case "fold":
      return side ? { value: now.value, folded: !now.folded } : now;
  }
}

/** A step that way changes nothing. */
export function isStuck(by: number, now: Size, limits: Limits, side: Side | undefined) {
  const next = stepped(now, by, false, limits, side);
  return next.value === now.value && next.folded === now.folded;
}

/**
 * What a key asks for. The handle goes where the arrow points, so Down makes the top panel of a vertical
 * Splitter bigger. On a side by side one, Up and Down raise and lower the size, as on every slider.
 */
export function askOf(key: string, held: boolean, step: number, vertical: boolean, rtl: boolean): Ask | undefined {
  const across = rtl ? -step : step;
  const up = vertical ? -step : step;
  const by = new Map([
    ["ArrowRight", across],
    ["ArrowLeft", -across],
    ["ArrowUp", up],
    ["ArrowDown", -up],
    ["PageUp", up * PAGE],
    ["PageDown", -up * PAGE],
  ]).get(key);
  if (by !== undefined) {
    return { kind: "step", by, held };
  }
  return key === "Home" || key === "End" ? { kind: "limit", last: key === "End" } : undefined;
}
```

```css [splitter.css]
/* How the panels share the room, fold and stack, and what the handle looks like. The script writes
   two variables on the root, `--splitter--start` and `--splitter--end`, and the browser does the rest.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .splitter {
    /* Each panel's share of the room, in percent. The script writes both on the root, and so does the server. */
    --splitter--start: 50;
    --splitter--end: 50;
    /* The room the handle takes between the panels. */
    --splitter--handle--size: 0.75rem;
    --splitter--line--size: 1px;
    --splitter--line--color: color-mix(in srgb, var(--color--neutral-text) 20%, transparent);
    /* What people press: wider than the handle, so it's 24px. Each button is as wide. */
    --splitter--grip--size: 1.5rem;
    --splitter--grip--length: 3rem;
    /* The bar in it, which is all that's drawn. At 55%, the text color has 3:1 against the page. */
    --splitter--grip--bar--size: 0.25rem;
    --splitter--grip--bar--length: 2rem;
    --splitter--grip--color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --splitter--grip--hover--color: var(--color--neutral-text);
    --splitter--button--background: Canvas;
    --splitter--button--hover--background: color-mix(in srgb, var(--color--neutral-text) 8%, Canvas);
    --splitter--button--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    /* Drawn inside each button and the grip, which stay square: a round corner takes no press. */
    --splitter--button--radius: 0.1875rem;
    --splitter--button--disabled--opacity: 0.5;
    --splitter--icon--size: 1rem;
    /* A vertical one's. Side by side, it's as tall as its panels, unless a class of yours sets a height. */
    --splitter--height: 18.75rem;
    /* Between the panels once they're stacked. */
    --splitter--stacked--gap: 1rem;

    /* For the stylesheet alone: how long the Splitter is, and how much of that is before the handle. */
    --splitter--length: 100cqi;
    --splitter--place: var(--splitter--start);
    --splitter--before: calc((var(--splitter--length) - var(--splitter--handle--size)) * var(--splitter--place) / 100);
    /* In the middle of the handle, and never past either end of the Splitter. */
    --splitter--grip--start: clamp(
      -1 * var(--splitter--before),
      (var(--splitter--handle--size) - var(--splitter--grip--size)) / 2,
      var(--splitter--length) - var(--splitter--before) - var(--splitter--grip--size)
    );
    /* The two buttons are a pair, twice as wide as the grip. */
    --splitter--button--start: clamp(
      -1 * var(--splitter--before),
      var(--splitter--handle--size) / 2 - var(--splitter--grip--size),
      var(--splitter--length) - var(--splitter--before) - 2 * var(--splitter--grip--size)
    );

    /* It stacks by its own width, in a narrow place on a wide screen too. */
    container-type: inline-size;
    /* A container has no width from its content, so in a parent that shrinks to fit it would have none. */
    contain-intrinsic-inline-size: 18rem;
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    /* Room for the grip and the buttons after it, with the grip in the middle. */
    min-block-size: calc(var(--splitter--grip--length) + 2 * var(--splitter--grip--size));
    /* The handle goes over the panels, and never over the page around them. */
    isolation: isolate;
    color: var(--color--neutral-text);
  }
  .splitter[data-orientation="vertical"] {
    --splitter--length: 100cqb;
    container-type: size;
    block-size: var(--splitter--height);
    min-block-size: 0;
  }
  .splitter[data-folded="start"] {
    --splitter--place: 0;
  }
  .splitter[data-folded="end"] {
    --splitter--place: 100;
  }

  .splitter > [data-slot="panels"] {
    display: flex;
    min-inline-size: 0;
    min-block-size: 0;
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] {
    flex-direction: column;
  }
  .splitter > [data-slot="panels"] > :is([data-slot="start"], [data-slot="end"]) {
    min-inline-size: 0;
    min-block-size: 0;
    /* What doesn't fit scrolls in its panel. */
    overflow: auto;
  }
  .splitter > [data-slot="panels"] > [data-slot="start"] {
    flex: var(--splitter--start) 1 0;
  }
  .splitter > [data-slot="panels"] > [data-slot="end"] {
    flex: var(--splitter--end) 1 0;
  }
  /* Out of the page and out of the tab order. The handle stays, as the way back. */
  .splitter[data-folded="start"] > [data-slot="panels"] > [data-slot="start"],
  .splitter[data-folded="end"] > [data-slot="panels"] > [data-slot="end"] {
    display: none;
  }

  /* The handle. It has its room and its line before the script, and the rest comes with the input. */
  .splitter > [data-slot="panels"] > [data-slot="handle"] {
    position: relative;
    z-index: 1;
    flex: 0 0 var(--splitter--handle--size);
    /* On the handle alone, so a swipe on a panel still scrolls. */
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(50% - var(--splitter--line--size) / 2);
    /* A border, since forced colors mode keeps it and drops backgrounds. */
    border-inline-start: var(--splitter--line--size) solid var(--splitter--line--color);
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"]::before {
    inset-block: calc(50% - var(--splitter--line--size) / 2) auto;
    inset-inline: 0;
    border-inline-start: 0;
    border-block-start: var(--splitter--line--size) solid var(--splitter--line--color);
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"]:has(> [data-slot="control"]) {
    cursor: col-resize;
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"]:has(> [data-slot="control"]) {
    cursor: row-resize;
  }

  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="control"] {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
    /* The browser's own thumb is wider than the handle. Nobody sees it, and it would scroll the page sideways. */
    contain: paint;
  }

  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"] {
    position: absolute;
    inset-block-start: calc(50% - var(--splitter--grip--length) / 2);
    inset-inline-start: var(--splitter--grip--start);
    display: grid;
    place-items: center;
    inline-size: var(--splitter--grip--size);
    block-size: var(--splitter--grip--length);
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"]::before {
    content: "";
    inline-size: var(--splitter--grip--bar--size);
    block-size: var(--splitter--grip--bar--length);
    border-radius: 999px;
    background: var(--splitter--grip--color);
  }
  /* Where the focus ring goes. */
  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"]::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: var(--splitter--button--radius);
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"] {
    inset-block-start: var(--splitter--grip--start);
    inset-inline-start: calc(50% - var(--splitter--grip--length) / 2);
    inline-size: var(--splitter--grip--length);
    block-size: var(--splitter--grip--size);
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"]::before {
    inline-size: var(--splitter--grip--bar--length);
    block-size: var(--splitter--grip--bar--size);
  }

  /* The two buttons, at the end of the grip and in the order the arrows point. */
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button {
    position: absolute;
    inset-block-start: calc(50% + var(--splitter--grip--length) / 2);
    isolation: isolate;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--splitter--grip--size);
    block-size: var(--splitter--grip--size);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    border: 1px solid var(--splitter--button--border-color);
    border-radius: var(--splitter--button--radius);
    background: var(--splitter--button--background);
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="decrease"] {
    inset-inline-start: var(--splitter--button--start);
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="increase"] {
    inset-inline-start: calc(var(--splitter--button--start) + var(--splitter--grip--size));
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > button {
    inset-inline-start: calc(50% + var(--splitter--grip--length) / 2);
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > [data-slot="decrease"] {
    inset-block-start: var(--splitter--button--start);
  }
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > [data-slot="increase"] {
    inset-block-start: calc(var(--splitter--button--start) + var(--splitter--grip--size));
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button > svg {
    inline-size: var(--splitter--icon--size);
    block-size: var(--splitter--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .splitter[data-orientation="horizontal"] > [data-slot="panels"] > [data-slot="handle"] > button > svg:dir(rtl) {
    transform: scaleX(-1);
  }
  /* Left becomes up, and right becomes down. */
  .splitter[data-orientation="vertical"] > [data-slot="panels"] > [data-slot="handle"] > button > svg {
    transform: rotate(90deg);
  }

  /* States */
  @media (hover: hover) {
    .splitter > [data-slot="panels"] > [data-slot="handle"]:hover > [data-slot="grip"]::before {
      background: var(--splitter--grip--hover--color);
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button:not([aria-disabled="true"]):hover::before {
      background: var(--splitter--button--hover--background);
    }
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"]:active > [data-slot="grip"]::before {
    background: var(--splitter--grip--hover--color);
  }
  /* Inside the grip's edge, or the page would cut it off beside a folded panel. */
  .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="control"]:focus-visible + [data-slot="grip"]::after {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  /* Dashed too, so it never rests on the color alone. */
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"]::before {
    border-style: dashed;
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"] {
    cursor: default;
  }
  .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"] > svg {
    opacity: var(--splitter--button--disabled--opacity);
  }

  /* With a touch screen, or any other coarse pointer, there's room for a fingertip. */
  @media (any-pointer: coarse) {
    .splitter {
      --splitter--grip--size: 2.75rem;
    }
  }

  /* Under 30rem, two panels side by side are too narrow to use. There's no handle to bring a folded
     one back, so it shows. */
  @container (width < 30rem) {
    .splitter[data-orientation="horizontal"] > [data-slot="panels"] {
      flex-direction: column;
      gap: var(--splitter--stacked--gap);
      overflow: auto;
    }
    .splitter[data-orientation="horizontal"] > [data-slot="panels"] > :is([data-slot="start"], [data-slot="end"]) {
      display: block;
      flex: none;
    }
    .splitter[data-orientation="horizontal"] > [data-slot="panels"] > [data-slot="handle"] {
      display: none;
    }
  }

  @media (prefers-contrast: more) {
    .splitter {
      --splitter--line--color: var(--color--neutral-text);
      --splitter--grip--color: var(--color--neutral-text);
      --splitter--button--border-color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so what rests on one names its own. */
  @media (forced-colors: active) {
    .splitter > [data-slot="panels"] > [data-slot="handle"]::before {
      border-color: CanvasText;
    }
    /* Hovered and dragged too, since those rules win over the one at rest. */
    .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="grip"]::before,
    .splitter > [data-slot="panels"] > [data-slot="handle"]:is(:hover, :active) > [data-slot="grip"]::before {
      background: ButtonText;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > [data-slot="control"]:focus-visible + [data-slot="grip"]::after {
      outline-color: Highlight;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button {
      color: ButtonText;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button::before {
      border-color: ButtonBorder;
      background: ButtonFace;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button:not([aria-disabled="true"]):hover::before {
      background: ButtonFace;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"] {
      color: GrayText;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"]::before {
      border-color: GrayText;
    }
    .splitter > [data-slot="panels"] > [data-slot="handle"] > button[aria-disabled="true"] > svg {
      opacity: 1;
    }
  }
}
```

```ts [Splitter.test.ts]
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref, watch } from "vue";
import { renderToString } from "vue/server-renderer";
import Splitter from "./Splitter.vue";
import type { SplitterCommit, SplitterProps } from "./Splitter.vue";
import { settle } from "./size";

// jsdom has no layout, so this stands in for it: a Splitter 1012px long, which leaves 1000px for the two
// panels beside a 12px handle. One percent is 10px.
const layout = { length: 1012, handle: 12 };

/** Read from the disk, since Vitest leaves an imported stylesheet empty. */
const styles = readFileSync("app/reference/splitter/splitter.css", "utf8");

/** Puts the stylesheet in the page. `narrow` stands for a Splitter under 30rem wide, since jsdom measures no container. */
function addStyles({ narrow = false } = {}) {
  const sheet = document.createElement("style");
  document.head.append(sheet);
  sheet.dataset["test"] = "";
  sheet.textContent = styles;
  const layer = [...sheet.sheet!.cssRules].find((rule) => "cssRules" in rule) as CSSGroupingRule;
  const container = [...layer.cssRules].find((rule) => rule.cssText.startsWith("@container")) as CSSContainerRule;
  expect(container.conditionText).toBe("(width < 30rem)");
  if (narrow) {
    const inside = document.createElement("style");
    document.head.append(inside);
    inside.dataset["test"] = "";
    inside.textContent = `@layer components { ${[...container.cssRules].map((rule) => rule.cssText).join("\n")} }`;
  }
}

let warn: MockInstance<typeof console.warn>;
let captured: Array<number> = [];

beforeEach(() => {
  Object.assign(layout, { length: 1012, handle: 12 });
  captured = [];
  Element.prototype.setPointerCapture = (id) => {
    captured.push(id);
  };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const length = this.getAttribute("data-slot") === "handle" ? layout.handle : layout.length;
    return new DOMRect(0, 0, length, length);
  });
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  document.head.querySelectorAll("[data-test]").forEach((el) => el.remove());
  document.documentElement.removeAttribute("dir");
  document.body.innerHTML = "";
});

type Props = Partial<SplitterProps> & Record<string, unknown>;
const panels = {
  start: () => h("a", { href: "#readme" }, "readme.md"),
  end: () => h("p", "The text of the file"),
};
const splitter = (props: Props = {}, slots: Record<string, unknown> = panels) => h(Splitter, { label: "File list width", ...props }, slots);

/** Mounts one with its value, its fold and its commits in the app. `cap` is an app that allows no more than that. */
async function mount({ value: start = 40, folded: away = false, cap, ...props }: Props & { cap?: number } = {}, slots: Record<string, unknown> = panels) {
  const value = ref(start as number);
  const folded = ref(away as boolean);
  const commits: Array<SplitterCommit> = [];
  watch(value, (next) => {
    if (cap !== undefined && next > cap) {
      value.value = cap;
    }
  });
  const result = render({
    render: () =>
      splitter(
        {
          value: value.value,
          "onUpdate:value": (next: number) => (value.value = next),
          folded: folded.value,
          "onUpdate:folded": (next: boolean) => (folded.value = next),
          onCommit: (size: SplitterCommit) => commits.push(size),
          ...props,
        },
        slots,
      ),
  });
  await nextTick();
  return { ...result, value, folded, commits };
}

const root = () => document.querySelector<HTMLElement>(".splitter")!;
const part = (slot: string, from: Element = root()) => from.querySelector<HTMLElement>(`:scope > [data-slot="panels"] > [data-slot="${slot}"]`)!;
const handle = (from?: Element) => part("handle", from);
const slider = (name = "File list width") => screen.getByRole<HTMLInputElement>("slider", { name });
const grip = (from?: Element) => handle(from).querySelector<HTMLElement>('[data-slot="grip"]')!;
const button = (name: string) => screen.getByRole("button", { name });
const buttons = () => screen.queryAllByRole("button").map((el) => el.getAttribute("aria-label"));
/** What the panels get, from the two variables. */
const share = (el = root()) => ["--splitter--start", "--splitter--end"].map((name) => Number(el.style.getPropertyValue(name)));

/** Long enough for a change, the app's answer and a commit. */
async function settled() {
  for (let i = 0; i < 4; i += 1) {
    await nextTick();
  }
}
/** Presses a key on the handle, and says whether the Splitter kept it from the browser. */
async function key(name: string, init: KeyboardEventInit = {}, el: Element = slider()) {
  const kept = !el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));
  await settled();
  return kept;
}
interface At {
  x?: number;
  y?: number;
  id?: number;
  button?: number;
}
const pointer = (type: "Down" | "Move" | "Up" | "Cancel", { x = 0, y = 0, id = 1, button: which = 0 }: At = {}, el: Element = grip()) =>
  fireEvent[`pointer${type}`](el, { clientX: x, clientY: y, pointerId: id, button: which });
/** Presses the handle and lets go, without moving. */
async function press(el?: Element) {
  await pointer("Down", {}, el);
  await pointer("Up", {}, el);
}
/** Drags the handle through each place, in pixels from where it was, and doesn't let go. */
async function dragTo(...places: Array<number>) {
  await pointer("Down");
  for (const x of places) {
    await pointer("Move", { x });
  }
  await settled();
}

describe("Splitter", () => {
  describe("what agents and screen readers find", () => {
    it("splitter/native-range: has a native range as its handle, with its limits, and no separator", async () => {
      await mount();
      expect(slider().tagName).toBe("INPUT");
      expect(slider()).toHaveAttribute("type", "range");
      expect(slider()).toHaveAttribute("aria-orientation", "horizontal");
      expect([slider().min, slider().max, slider().value]).toEqual(["20", "80", "40"]);
      expect(screen.queryByRole("separator")).toBeNull();
    });

    it("splitter/name: names the handle for what it sizes, so two on a page have two names", () => {
      render({ render: () => [splitter(), splitter({ label: "Terminal height", orientation: "vertical" })] });
      return nextTick(() => {
        expect(screen.getAllByRole("slider").map((el) => el.getAttribute("aria-label"))).toEqual(["File list width", "Terminal height"]);
        expect(slider("Terminal height")).toHaveAttribute("aria-orientation", "vertical");
      });
    });

    it("splitter/value-text: says the size as a percentage, after a key, a drag and the app's own change", async () => {
      const { value } = await mount({ foldable: "start" });
      const said = () => slider().getAttribute("aria-valuetext");
      expect(said()).toBe("40%");
      await key("ArrowRight");
      expect(said()).toBe("45%");
      await dragTo(-123);
      expect([said(), slider().value]).toEqual(["33%", "33"]);
      await pointer("Up");
      value.value = 60;
      await settled();
      expect([said(), slider().value]).toEqual(["60%", "60"]);
    });

    it("splitter/value-text: says that it's folded, and holds a value inside its limits then too", async () => {
      const { unmount } = await mount({ foldable: "start", folded: true });
      expect(slider()).toHaveAttribute("aria-valuetext", "Folded");
      expect([slider().min, slider().value]).toEqual(["0", "0"]);
      unmount();
      await mount({ foldable: "end", folded: true });
      expect([slider().max, slider().value]).toEqual(["100", "100"]);
    });

    it("splitter/button-names: names each button for what it does, and to what", async () => {
      await mount();
      await press();
      expect(buttons()).toEqual(["Decrease File list width", "Increase File list width"]);
      for (const el of screen.getAllByRole("button")) {
        expect(el.tagName).toBe("BUTTON");
        expect(el).toHaveAttribute("type", "button");
      }
    });

    it("splitter/buttons-not-stops: keeps the buttons out of the tab order, and says which can't go further", async () => {
      await mount({ value: 75 });
      await press();
      expect(button("Decrease File list width")).toHaveAttribute("tabindex", "-1");
      expect(button("Increase File list width")).toHaveAttribute("tabindex", "-1");
      expect(button("Increase File list width")).not.toHaveAttribute("aria-disabled");
      await fireEvent.click(button("Increase File list width"), { detail: 1 });
      await settled();
      expect(button("Increase File list width")).toHaveAttribute("aria-disabled", "true");
      expect(button("Decrease File list width")).not.toHaveAttribute("aria-disabled");
    });

    it.each([
      ["start", "Decrease File list width", "Increase File list width"],
      ["end", "Increase File list width", "Decrease File list width"],
    ] as const)("splitter/buttons-not-stops: at a limit, a button that folds the %s panel still works", async (foldable, folds, opens) => {
      await mount({ foldable, value: foldable === "start" ? 20 : 80 });
      await press();
      expect(button(folds)).not.toHaveAttribute("aria-disabled");
      await fireEvent.click(button(folds), { detail: 1 });
      await settled();
      expect(root()).toHaveAttribute("data-folded", foldable);
      expect(button(folds)).toHaveAttribute("aria-disabled", "true");
      expect(button(opens)).not.toHaveAttribute("aria-disabled");
    });

    it("splitter/assistive-steps: takes a change of the input itself as one step that way", async () => {
      const { commits } = await mount();
      // WebKit moves it by its own step of 1.
      await fireEvent.update(slider(), "41");
      await settled();
      expect([share()[0], slider().value]).toEqual([45, "45"]);
      await fireEvent.update(slider(), "44");
      await settled();
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      // One that goes further than a step goes there.
      await fireEvent.update(slider(), "62");
      await settled();
      expect(share()[0]).toBe(62);
      expect(commits.map(({ value }) => value)).toEqual([45, 40, 62]);
    });

    it("splitter/assistive-steps: folds the panel past its limit, and brings it back", async () => {
      await mount({ foldable: "start", value: 20 });
      await fireEvent.update(slider(), "19");
      await settled();
      expect([root().dataset["folded"], slider().value]).toEqual(["start", "0"]);
      await fireEvent.update(slider(), "1");
      await settled();
      expect([root().dataset["folded"], slider().value]).toEqual([undefined, "20"]);
    });

    it("splitter/deterministic-dom: renders the same markup from the same props, with a data-slot on each part", async () => {
      const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp({ render: () => splitter() }))));
      expect(one).toBe(other);
      const first = await mount();
      await press();
      const html = own(first.container.innerHTML);
      expect([...root().querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"))).toEqual([
        "panels",
        "start",
        "handle",
        "control",
        "grip",
        "decrease",
        "increase",
        "end",
      ]);
      first.unmount();
      const second = await mount();
      await press();
      expect(own(second.container.innerHTML)).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });
  });

  describe("the keyboard", () => {
    const KEYS = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

    it("splitter/keyboard: steps with the arrows, takes four with Page Up and Page Down, and goes to the limits", async () => {
      const { value } = await mount();
      const seen: Array<number> = [];
      for (const name of KEYS) {
        value.value = 45;
        await settled();
        expect(await key(name)).toBe(true);
        seen.push(value.value);
      }
      expect(seen).toEqual([50, 40, 50, 40, 65, 25, 20, 80]);
    });

    it("splitter/keyboard: takes its step from the app, and leaves the other keys alone", async () => {
      const { value } = await mount({ step: 2.5 });
      await key("ArrowRight");
      expect(value.value).toBe(42.5);
      for (const name of ["Tab", " ", "a", "Escape"]) {
        expect(await key(name)).toBe(false);
      }
      expect(value.value).toBe(42.5);
    });

    it.each([0, -5])("splitter/keyboard: takes a step of %d as 1, as a native input does", async (step) => {
      const { value } = await mount({ step });
      await key("ArrowRight");
      expect(value.value).toBe(41);
      await press();
      await fireEvent.click(button("Decrease File list width"), { detail: 1 });
      await settled();
      expect(value.value).toBe(40);
    });

    it.each<[string, Props, Array<number>]>([
      ["side by side, right to left", { dir: "rtl" }, [40, 50, 50, 40, 65, 25, 20, 80]],
      ["vertical", { orientation: "vertical" }, [50, 40, 40, 50, 25, 65, 20, 80]],
      ["vertical, right to left", { orientation: "vertical", dir: "rtl" }, [40, 50, 40, 50, 25, 65, 20, 80]],
    ])("splitter/follows-arrow: moves the handle where the arrow points: %s", async (_, props, expected) => {
      const { value } = await mount(props);
      const seen: Array<number> = [];
      for (const name of KEYS) {
        value.value = 45;
        await settled();
        await key(name);
        seen.push(value.value);
      }
      expect(seen).toEqual(expected);
    });

    it("splitter/modifier-keys: leaves a key with a modifier to the browser", async () => {
      const { value } = await mount({ foldable: "start" });
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        expect(await key("ArrowLeft", { [modifier]: true })).toBe(false);
        await key("Enter", { [modifier]: true });
      }
      expect(value.value).toBe(40);
      expect(root()).not.toHaveAttribute("data-folded");
    });

    it("splitter/no-submit: keeps Enter from sending a form, with a modifier and with nothing to fold too", async () => {
      await mount();
      expect(await key("Enter")).toBe(true);
      expect(await key("Enter", { ctrlKey: true })).toBe(true);
      expect(await key("Enter", { repeat: true })).toBe(true);
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/keeps-focus: keeps focus on the handle through a key, a drag and a press on a button", async () => {
      const user = userEvent.setup();
      const { value } = await mount();
      await user.tab();
      await user.tab();
      expect(slider()).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(slider()).toHaveFocus();
      slider().blur();
      await user.click(grip());
      expect(slider()).toHaveFocus();
      await user.click(button("Increase File list width"));
      await settled();
      expect(value.value).toBe(50);
      expect(slider()).toHaveFocus();
      slider().blur();
      await dragTo(50);
      await pointer("Up");
      expect(slider()).toHaveFocus();
    });

    it("splitter/limits: never goes past min or max, by key, by drag or from the app", async () => {
      const { value } = await mount({ min: 30, max: 62 });
      await key("PageDown");
      expect(value.value).toBe(30);
      await key("ArrowLeft");
      expect(value.value).toBe(30);
      for (let i = 0; i < 9; i += 1) {
        await key("ArrowRight");
      }
      expect(value.value).toBe(62);
      await dragTo(900);
      expect(share()).toEqual([62, 38]);
      await pointer("Move", { x: -900 });
      await pointer("Up");
      await settled();
      expect(share()).toEqual([30, 70]);
      value.value = 95;
      await settled();
      expect([share(), slider().value]).toEqual([[62, 38], "62"]);
    });

    it("splitter/limits: copes with limits that cross, that leave the scale and that change", async () => {
      expect(settle(Number.NaN, { min: 20, max: 80 })).toBe(50);
      const limits = ref({ min: 70, max: 30 });
      render({ render: () => splitter({ value: 40, ...limits.value }) });
      await settled();
      expect(share()).toEqual([70, 30]);
      limits.value = { min: -50, max: 150 };
      await settled();
      expect([slider().min, slider().max, slider().value]).toEqual(["0", "100", "40"]);
      limits.value = { min: 45, max: 50 };
      await settled();
      expect([slider().min, slider().max, slider().value]).toEqual(["45", "50", "45"]);
    });
  });

  describe("dragging", () => {
    it("splitter/drag: follows the pointer, whatever it is", async () => {
      await mount();
      await dragTo(20, 105);
      expect(share()).toEqual([50.5, 49.5]);
      expect(slider()).toHaveValue("51");
      await pointer("Move", { x: -50 });
      await settled();
      expect(share()).toEqual([35, 65]);
    });

    it("splitter/drag: follows it down on a vertical one, and to the left where the page reads right to left", async () => {
      const { unmount } = await mount({ orientation: "vertical" });
      await pointer("Down");
      await pointer("Move", { x: 300, y: 100 });
      await settled();
      expect(share()).toEqual([50, 50]);
      unmount();
      await mount({ dir: "rtl" });
      await dragTo(-100);
      expect(share()).toEqual([50, 50]);
    });

    it("splitter/drag: takes the main button alone, and copes with no room", async () => {
      await mount();
      await pointer("Down", { button: 2 });
      await pointer("Move", { x: 100 });
      expect(captured).toEqual([]);
      layout.length = 12;
      await dragTo(100);
      await pointer("Up");
      await settled();
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/drag-keeps-going: captures the pointer, so a frame or the page around it can't take it", async () => {
      const { value } = await mount();
      await dragTo(100);
      expect(captured).toEqual([1]);
      await pointer("Up");
      await pointer("Move", { x: 200 });
      await settled();
      expect(value.value).toBe(50);
    });

    it("splitter/drag-keeps-going: ends when the browser takes the pointer away", async () => {
      const { value, commits } = await mount();
      await dragTo(100);
      await pointer("Cancel");
      await pointer("Move", { x: 200 });
      await settled();
      expect([value.value, commits.length, buttons()]).toEqual([50, 1, []]);

      await dragTo(100);
      await fireEvent.lostPointerCapture(handle(), { pointerId: 1 });
      await pointer("Move", { x: 200 });
      await settled();
      expect([value.value, commits.length]).toEqual([60, 2]);
    });

    it("splitter/drag-keeps-going: ignores a second finger", async () => {
      const { value, commits } = await mount();
      await dragTo(100);
      await pointer("Down", { x: 500, id: 2 });
      await pointer("Move", { x: 700, id: 2 });
      await pointer("Up", { x: 700, id: 2 });
      await settled();
      expect([value.value, commits]).toEqual([50, []]);
      await pointer("Move", { x: 150 });
      await pointer("Up", { x: 150 });
      await settled();
      expect(commits).toEqual([{ value: 55, folded: false }]);
    });

    it("splitter/press-is-not-a-drag: resizes nothing for a press, or for a wobble of a few pixels", async () => {
      const { commits } = await mount({ value: 41.37 });
      await pointer("Down");
      await pointer("Move", { x: 3 });
      await pointer("Move", { x: -3 });
      await pointer("Up", { x: -3 });
      await settled();
      expect(share()).toEqual([41.37, 58.63]);
      expect(commits).toEqual([]);
      expect(buttons()).toHaveLength(2);
    });
  });

  describe("single presses", () => {
    it("splitter/press-steps: shows two buttons after a press, and each press on one is a step", async () => {
      const user = userEvent.setup();
      const { value } = await mount();
      expect(buttons()).toEqual([]);
      await user.click(grip());
      await user.click(button("Increase File list width"));
      await settled();
      expect(value.value).toBe(45);
      await user.click(button("Decrease File list width"));
      await user.click(button("Decrease File list width"));
      await settled();
      expect(value.value).toBe(35);
      for (let i = 0; i < 12; i += 1) {
        await fireEvent.click(button("Decrease File list width"), { detail: 1 });
        await settled();
      }
      expect(value.value).toBe(20);
    });

    it("splitter/press-steps: shows them for a click with no pointer, like a voice command's", async () => {
      await mount();
      slider().click();
      await settled();
      expect(buttons()).toHaveLength(2);
      expect(slider()).toHaveFocus();
    });

    it("splitter/buttons-leave: hides them on Escape, once focus leaves and as a drag starts", async () => {
      await mount();
      await press();
      expect(await key("Escape")).toBe(true);
      expect(buttons()).toEqual([]);
      // The next one is for what's around the Splitter, like a Dialog.
      expect(await key("Escape")).toBe(false);

      await press();
      await key("ArrowRight");
      expect(buttons()).toHaveLength(2);
      screen.getByRole("link").focus();
      await settled();
      expect(buttons()).toEqual([]);

      await press();
      await dragTo(30);
      expect(buttons()).toEqual([]);
    });
  });

  describe("folding", () => {
    it("splitter/folds: folds with Enter, with a step past the limit and with a drag past half of it", async () => {
      const { folded, commits } = await mount({ foldable: "start", value: 25 });
      await key("Enter");
      expect([folded.value, root().dataset["folded"]]).toEqual([true, "start"]);
      await key("Enter");
      expect(folded.value).toBe(false);

      await key("ArrowLeft");
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await key("ArrowLeft");
      expect(folded.value).toBe(true);
      await key("Enter");

      // From 20%, so 90px leaves 11%, and 110px leaves 9%.
      await dragTo(-90);
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await pointer("Move", { x: -110 });
      await settled();
      expect(folded.value).toBe(true);
      // Back in the same drag.
      await pointer("Move", { x: -90 });
      await settled();
      expect(folded.value).toBe(false);
      await pointer("Move", { x: -300 });
      await pointer("Up");
      await settled();
      expect(commits.at(-1)).toEqual({ value: 20, folded: true });
    });

    it("splitter/folds: folds the end panel the other way", async () => {
      const { folded } = await mount({ foldable: "end", value: 80 });
      await key("ArrowLeft");
      await key("ArrowRight");
      expect(folded.value).toBe(false);
      await key("ArrowRight");
      expect([folded.value, root().dataset["folded"]]).toEqual([true, "end"]);
      await key("Enter");
      await dragTo(90);
      expect(folded.value).toBe(false);
      await pointer("Move", { x: 110 });
      await settled();
      expect(folded.value).toBe(true);
    });

    it("splitter/folds: folds nothing when foldable names no panel", async () => {
      const { folded } = await mount({ value: 20 });
      await key("Enter");
      await key("ArrowLeft");
      await dragTo(-300);
      await pointer("Up");
      await settled();
      expect([folded.value, share()]).toEqual([false, [20, 80]]);
      folded.value = true;
      await settled();
      expect(root()).not.toHaveAttribute("data-folded");
    });

    it("splitter/held-key-stops: stops at the limit while a key is held down", async () => {
      const { folded } = await mount({ foldable: "start", value: 30 });
      await key("ArrowLeft");
      for (let i = 0; i < 5; i += 1) {
        await key("ArrowLeft", { repeat: true });
      }
      expect([folded.value, share()[0]]).toEqual([false, 20]);
      await key("Enter", { repeat: true });
      expect(folded.value).toBe(false);
      await key("ArrowLeft");
      expect(folded.value).toBe(true);
    });

    it.each([
      ["start", "ArrowRight", "Increase File list width", 300],
      ["end", "ArrowLeft", "Decrease File list width", -300],
    ] as const)("splitter/way-back: brings the %s panel back at its earlier size, by key, by press and by the app", async (foldable, opens, name, drag) => {
      const { folded, commits } = await mount({ foldable, value: 41.5 });
      for (const back of ["Enter", opens]) {
        await key("Enter");
        expect(folded.value).toBe(true);
        expect(slider()).toBeInTheDocument();
        await key(back);
        expect([folded.value, share()]).toEqual([false, [41.5, 58.5]]);
      }
      await key("Enter");
      await press();
      await fireEvent.click(button(name), { detail: 1 });
      await settled();
      expect([folded.value, share()]).toEqual([false, [41.5, 58.5]]);
      folded.value = true;
      await settled();
      folded.value = false;
      await settled();
      expect(share()).toEqual([41.5, 58.5]);
      expect(commits).toHaveLength(6);

      // A drag brings it back at the size people drag it to, from the edge.
      await key("Enter");
      await dragTo(drag);
      expect([folded.value, share()[0]]).toEqual([false, foldable === "start" ? 30 : 70]);
    });

    it("splitter/way-back: keeps the size from before a drag that folds", async () => {
      const { folded } = await mount({ foldable: "start" });
      await dragTo(-100, -200, -390);
      await pointer("Up");
      await settled();
      expect(folded.value).toBe(true);
      await key("Enter");
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/folded-focus: takes the panel out of the page, and moves focus that was in it to the handle", async () => {
      addStyles();
      const { folded } = await mount({ foldable: "start" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(slider()).toHaveFocus();
      expect(link).not.toBeVisible();
      expect(screen.queryByRole("link")).toBeNull();
      expect(slider()).toBeInTheDocument();
      expect(part("end")).toBeVisible();
    });

    it("splitter/folded-focus: leaves focus alone when it's anywhere else", async () => {
      const { folded } = await mount({ foldable: "end" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(link).toHaveFocus();
    });
  });

  describe("the layout", () => {
    /** A length the stylesheet works out, in pixels, for a Splitter of this length with its handle at this place. */
    function measure(name: string, given: Record<string, number>): number {
      const from = given[name];
      if (from !== undefined) {
        return from;
      }
      const written = styles.match(new RegExp(`${name}:([^;]+);`))![1]!;
      const sum = written
        .replaceAll("calc", "")
        .replaceAll(/([\d.]+)rem/g, (_, rem: string) => String(Number(rem) * 16))
        .replaceAll(/var\((--[\w-]+)\)/g, (_, other: string) => `(${measure(other, given)})`);
      expect(sum).toMatch(/^[\d\s.,()+*/-]*(clamp[\d\s.,()+*/-]*)?$/);
      const clamp = (low: number, middle: number, high: number) => Math.max(low, Math.min(middle, high));
      return new Function("clamp", `return ${sum}`)(clamp) as number;
    }

    it.each([24, 44])("splitter/stays-inside: keeps the grip and both buttons inside, at any size and folded, at %ipx each", (size) => {
      for (const length of [100, 320, 1000]) {
        for (const place of [0, 1, 20, 50, 80, 99, 100]) {
          const given = { "--splitter--length": length, "--splitter--place": place, "--splitter--grip--size": size };
          const before = measure("--splitter--before", given);
          const at = before + measure("--splitter--grip--start", given);
          const pair = before + measure("--splitter--button--start", given);
          for (const [start, wide] of [
            [at, size],
            [pair, 2 * size],
          ] as const) {
            expect(start).toBeGreaterThanOrEqual(0);
            expect(start + wide).toBeLessThanOrEqual(length + 1e-9);
          }
          if (place === 50) {
            expect(at + size / 2).toBeCloseTo(length / 2);
            expect(pair + size).toBeCloseTo(length / 2);
          }
        }
      }
    });

    it("splitter/stays-inside: goes by the edge a folded panel leaves the handle at", async () => {
      addStyles();
      const { folded } = await mount({ foldable: "start" });
      const place = () => getComputedStyle(root()).getPropertyValue("--splitter--place");
      expect(place()).toBe("40");
      folded.value = true;
      await settled();
      expect(place()).toBe("0");
      render({ render: () => splitter({ label: "Other", foldable: "end", folded: true }) });
      expect(getComputedStyle(document.querySelector('[data-folded="end"]')!).getPropertyValue("--splitter--place")).toBe("100");
    });

    it("splitter/target-size: rounds only what's drawn, since a round corner takes no press", () => {
      const rounded = [...styles.matchAll(/([^{};]+)\{[^{}]*border-radius:/g)].map(([, selector]) => selector!.trim().split(" > ").at(-1));
      expect(rounded).toEqual(['[data-slot="grip"]::before', '[data-slot="grip"]::after', "button::before"]);
    });

    it("splitter/panels-scroll: scrolls what doesn't fit in its own panel", async () => {
      addStyles();
      await mount();
      for (const slot of ["start", "end"]) {
        expect(getComputedStyle(part(slot)).overflow).toBe("auto");
      }
    });

    it("splitter/stacks: shows both panels, one under the other, when it's narrow, and a folded one too", async () => {
      addStyles({ narrow: true });
      const { folded } = await mount({ foldable: "start" });
      const link = screen.getByRole("link");
      link.focus();
      folded.value = true;
      await settled();
      expect(getComputedStyle(root().querySelector('[data-slot="panels"]')!).flexDirection).toBe("column");
      expect(part("start")).toBeVisible();
      expect(part("end")).toBeVisible();
    });

    it("splitter/stacks: leaves a vertical one as it is, folded too", async () => {
      addStyles({ narrow: true });
      await mount({ foldable: "start", folded: true, orientation: "vertical" });
      expect(part("start")).not.toBeVisible();
      expect(handle()).toBeVisible();
    });

    it("splitter/no-handle-when-stacked: takes the handle out of the page and out of the tab order", async () => {
      addStyles({ narrow: true });
      await mount();
      expect(handle()).not.toBeVisible();
      expect(screen.queryByRole("slider")).toBeNull();
    });

    it("splitter/no-motion: moves at once, with no transition and no animation", () => {
      expect(styles).not.toMatch(/transition|animation|@keyframes/);
    });

    it("splitter/two-variables: lays the panels out from two variables on the root, and nothing else", async () => {
      const { value } = await mount();
      value.value = 33.33;
      await settled();
      expect(root().getAttribute("style")).toBe("--splitter--start: 33.33; --splitter--end: 66.67;");
      expect(root().querySelector("[style]")).toBeNull();
    });
  });

  describe("one inside another", () => {
    const nested = () =>
      mount(
        { label: "Message list width" },
        { start: () => "Messages", end: () => splitter({ label: "Message height", orientation: "vertical", foldable: "start" }) },
      );

    it("splitter/nested: moves one handle with a key, a press and a drag, and keeps the inner one's share", async () => {
      const { value, commits } = await nested();
      const inner = document.querySelector<HTMLElement>(".splitter .splitter")!;
      await key("ArrowDown", {}, slider("Message height"));
      expect([share(), share(inner)]).toEqual([
        [40, 60],
        [55, 45],
      ]);
      await press(grip(inner));
      expect(buttons()).toEqual(["Decrease Message height", "Increase Message height"]);
      await fireEvent.click(button("Increase Message height"), { detail: 1 });
      await pointer("Down", {}, grip(inner));
      await pointer("Move", { y: 100 }, grip(inner));
      await pointer("Up", { y: 100 }, grip(inner));
      await key("Enter", {}, slider("Message height"));
      expect([share(), share(inner)]).toEqual([
        [40, 60],
        [70, 30],
      ]);
      expect(root()).not.toHaveAttribute("data-folded");
      expect(inner).toHaveAttribute("data-folded", "start");
      expect(commits).toEqual([]);

      await key("ArrowRight", {}, slider("Message list width"));
      expect([value.value, share(inner)]).toEqual([45, [70, 30]]);
      expect(inner).toHaveAttribute("data-folded", "start");
    });
  });

  describe("before the script", () => {
    const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");

    it("splitter/before-script: sends both panels at their size, and a handle with nothing in it", async () => {
      addStyles();
      document.body.innerHTML = await renderToString(createSSRApp({ render: () => splitter({ value: 35 }) }));
      expect(share()).toEqual([35, 65]);
      expect(part("start")).toBeVisible();
      expect(part("end")).toBeVisible();
      expect(handle().children).toHaveLength(0);
      expect(screen.queryByRole("slider")).toBeNull();
    });

    it("splitter/first-paint: hydrates with no mismatch, and changes no size once the script runs", async () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const props = { value: 35, foldable: "end", folded: true } as const;
      const page = () => createSSRApp({ render: () => splitter(props) });
      const host = document.createElement("div");
      document.body.append(host);
      host.innerHTML = await renderToString(page());
      const attributes = () => [...root().attributes].map(({ name, value }) => `${name}=${value}`);
      const before = attributes();
      const served = root();
      const panel = own(part("start").innerHTML);
      expect(share()).toEqual([35, 65]);
      const app = page();
      app.mount(host);
      await settled();
      expect(root()).toBe(served);
      expect(attributes()).toEqual(before);
      expect(own(part("start").innerHTML)).toBe(panel);
      expect(slider()).toBeInTheDocument();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      app.unmount();
    });
  });

  describe("what the app controls", () => {
    it("splitter/controllable: works with nothing bound, and starts at 50", async () => {
      render({ render: () => splitter({ foldable: "start" }) });
      await settled();
      expect(share()).toEqual([50, 50]);
      await key("ArrowRight");
      expect(share()).toEqual([55, 45]);
      await key("Enter");
      expect(root()).toHaveAttribute("data-folded", "start");
    });

    it("splitter/controllable: goes where the app says, and lets it cap a change", async () => {
      const { value, commits } = await mount({ cap: 50 });
      await key("End");
      expect([value.value, share()[0], slider().value]).toEqual([50, 50, "50"]);
      expect(commits).toEqual([{ value: 50, folded: false }]);
      await key("ArrowRight");
      expect([share()[0], slider().value]).toEqual([50, "50"]);
      expect(commits).toHaveLength(1);
    });

    it("splitter/controllable: goes back when the app refuses, from a screen reader's own change too", async () => {
      const onCommit = vi.fn();
      render({ render: () => splitter({ value: 40, "onUpdate:value": () => {}, folded: false, "onUpdate:folded": () => {}, foldable: "start", onCommit }) });
      await settled();
      // First, since a key would make Vue draw the input again.
      await fireEvent.update(slider(), "41");
      await settled();
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      await key("ArrowRight");
      await key("Enter");
      expect([share()[0], slider().value]).toEqual([40, "40"]);
      expect(root()).not.toHaveAttribute("data-folded");
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("splitter/commits-once: reports each drag, press and key once, and says nothing for the rest", async () => {
      const { value, folded, commits } = await mount({ foldable: "start" });
      await dragTo(20, 40, 60, 100);
      expect(commits).toEqual([]);
      await pointer("Up");
      await fireEvent.lostPointerCapture(handle(), { pointerId: 1 });
      await settled();
      expect(commits).toEqual([{ value: 50, folded: false }]);

      await key("ArrowRight");
      await press();
      await fireEvent.click(button("Decrease File list width"), { detail: 1 });
      await settled();
      await key("Enter");
      expect(commits.slice(1)).toEqual([
        { value: 55, folded: false },
        { value: 50, folded: false },
        { value: 50, folded: true },
      ]);

      // Each repeat of a key that's held down is a step.
      folded.value = false;
      await settled();
      for (const repeat of [false, true]) {
        await fireEvent.keyDown(slider(), { key: "ArrowRight", repeat });
        await settled();
      }
      expect(commits.splice(4)).toEqual([
        { value: 55, folded: false },
        { value: 60, folded: false },
      ]);

      // The app's own changes, a key with nowhere to go and a drag that comes back.
      folded.value = false;
      value.value = 80;
      await settled();
      await key("End");
      await dragTo(-100, 0);
      await pointer("Up");
      await settled();
      expect(commits).toHaveLength(4);
    });

    it("splitter/any-content: puts anything in a panel, and leaves its keys and presses alone", async () => {
      const onKeydown = vi.fn();
      await mount({ foldable: "start" }, { start: () => h("input", { "aria-label": "Search", onKeydown }), end: () => h("iframe", { title: "Preview" }) });
      const search = screen.getByRole("textbox");
      for (const name of ["ArrowLeft", "Home", "Enter"]) {
        expect(await key(name, {}, search)).toBe(false);
      }
      expect(onKeydown).toHaveBeenCalledTimes(3);
      await press(search);
      expect(buttons()).toEqual([]);
      expect(share()).toEqual([40, 60]);
      expect(part("end").querySelector("iframe")).toBeInTheDocument();
    });

    it("splitter/root-attributes: puts classes and other attributes on the root, and keeps its variables", async () => {
      await mount({ class: "files", id: "files", "data-test": "files", style: "color: red" });
      expect(root()).toHaveClass("splitter", "files");
      expect(root()).toHaveAttribute("id", "files");
      expect(root()).toHaveAttribute("data-test", "files");
      expect(root().style.color).toBe("red");
      expect(share()).toEqual([40, 60]);
    });

    it("splitter/language: takes its words from labels, and its percentage from locale", async () => {
      await mount({
        label: "عرض فهرست",
        foldable: "start",
        locale: "fa-IR",
        labels: { value: "{percent} از پهنا", folded: "بسته", decrease: "کم کردن {label}", increase: "زیاد کردن {label}" },
      });
      const name = "عرض فهرست";
      expect(slider(name)).toHaveAttribute("aria-valuetext", `${new Intl.NumberFormat("fa-IR", { style: "percent" }).format(0.4)} از پهنا`);
      await press();
      expect(buttons()).toEqual([`کم کردن ${name}`, `زیاد کردن ${name}`]);
      await key("Enter", {}, slider(name));
      expect(slider(name)).toHaveAttribute("aria-valuetext", "بسته");
    });

    it("splitter/dev-warnings: warns about no label, limits that cross, a fold with no panel and no height", async () => {
      const said = async (props: Props) => {
        warn.mockClear();
        const { unmount } = render({ render: () => splitter(props) });
        await settled();
        unmount();
        return warn.mock.calls.map(([message]) => String(message));
      };
      expect(await said({ foldable: "start", folded: true })).toEqual([]);
      expect(await said({ orientation: "vertical" })).toEqual([]);
      expect(await said({ label: " " })).toEqual([expect.stringContaining("no label")]);
      expect(await said({ min: 60, max: 40 })).toEqual([expect.stringContaining("isn't above its min of 60")]);
      expect(await said({ folded: true })).toEqual([expect.stringContaining("foldable names no panel")]);
      vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect(0, 0, 500, 0));
      expect(await said({ orientation: "vertical" })).toEqual([expect.stringContaining("no height")]);
      // In a closed tab, it has no width either.
      vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect());
      expect(await said({ orientation: "vertical" })).toEqual([]);
    });
  });
});
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), for a way to resize with single presses, which the keyboard doesn't count as
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [2.5.2: Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html), for the area to press and for a press that resizes nothing
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the keys, and for focus that stays on the handle where people can see it
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for a handle that assistive technologies can name, read and change
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), for panels that stack at 320px and scroll when text grows
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the grip, the buttons and the focus ring
- [Understanding SC 3.1.2: Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), for the Splitter's own words
- [Understanding SC 1.4.13: Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), which the two buttons fall outside of, since a press shows them
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for the separator that takes focus
- [WAI-ARIA Authoring Practices: Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/), for the keys, folding and coming back at the earlier size. We differ on the role
- [NVDA issue 17038](https://github.com/nvaccess/nvda/issues/17038), for the arrow keys that never reach a separator
- [WebKit's accessibility code for iOS](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/ios/WebAccessibilityObjectWrapperIOS.mm) and [Chromium's for Android](https://github.com/chromium/chromium/blob/main/content/browser/accessibility/browser_accessibility_android.cc), for what VoiceOver and TalkBack can change
- [React Aria's move to a native range](https://github.com/adobe/react-spectrum/pull/3295) and [Expensify's](https://github.com/Expensify/App/pull/109063), for what each found with screen readers
- [Atlassian: Navigation layout](https://atlassian.design/components/navigation-system/layout/code), for another handle that's a range input
- [BFIT-Bund: Bereichstrenner](https://handreichungen.bfit-bund.de/accessible-uie/bereichstrenner.html), the German accessibility office's guide, for the same keys
- [ToolboxJS: Accessibility of the grid](https://toolboxjs.com/grid/guides/accessibility/), for minus and plus buttons after a tap on the handle
- [Pointer Events](https://w3c.github.io/pointerevents/), for pointer capture over a frame, and for `touch-action`
- [Tyler Forge: Split view](https://tylerforge.design/components/split-view/usage/), [Eurodata: Split panel](https://frontend-cdn.eurodata.de/eurodata-ui/0.20.2/skills/eurodata-ui/references/components/split-panel/rules.md) and [Simbolik: Splitter](https://design.simbolik.ai/components/splitter/), for when to use one, for nesting and for stacking
- [react-resizable-panels issue 144](https://github.com/bvaughn/react-resizable-panels/issues/144) and [its server rendering example](https://react-resizable-panels.vercel.app/examples/persistent-layout/server-rendering), for a saved size that arrives too late, and for the cookie that fixes it
