---
title: Carousel
description: How to build a carousel that people move at their own pace, by swiping, pressing a button or using the keyboard, and when to use something else.
seo:
  title: "Accessible Carousel - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Carousels let people go through a few pictures or cards in one row, one or a few at a time. They show up as the photos of a flat, as a row of related products and at the top of many home pages, where they're rarely the right choice.

They're often built around a timer and a row of dots. Think of a banner that moves on while you're still reading it, an arrow that keyboard users can press but that never says what changed, or a swipe on the last photo that takes you back a page.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/carousel/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a carousel looks, from its parts, sizes and slide widths to the buttons at an end, its focus rings and its tokens.
:::

:::card{to="/docs/components/carousel/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a carousel behaves for every person and input, from when to use one to its keys, its announcements and a page with no script.
:::

:::card{to="/docs/components/carousel/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Carousel, from one list of slides and a slot for what's in them to the value they can bind and its types.
:::

:::card{to="/docs/components/carousel/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a carousel, from its group and list in the accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Carousel from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can swipe the slides, press the buttons and tab through them as you read.

Inkline's Carousel has the standard's names for its props and slots, and spells `aria-labelledby` and `aria-describedby` as `ariaLabelledby` and `ariaDescribedby`. In Vue, you bind the slide in view with `v-model:value`, where the code on these pages has `v-model`. It also adds a `color`: `light`, `dark` or `neutral`. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Carousel with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/carousel/ax#deterministic).

With Astro picked, the examples have no count and no buttons, since Inkline's Astro preview runs no client code. You can still swipe the slides, or go through them with the arrow keys. That's also what people get [before the script runs](/docs/components/carousel/ux#before-the-script-runs). The playground shows React there.

Most people never see the second slide. [When to use one](/docs/components/carousel/ux#when-to-use-one) has the numbers, and what to use instead.

::inkline-example{example="carousel/CarouselPlayground" title="Carousel playground" controls :height="420"}
::

| Aspect    | Carousel |
| --------- | -------- |
| Element   | A `<div>` with a `<ul>` in it, which the browser scrolls |
| Role      | `group`, and `list` for the slides |
| Name      | `label`, or a visible heading with `aria-labelledby` |
| Moves     | When people or your app move it, and never by itself |
| Buttons   | Previous and Next, before the slides. They stop at the ends and keep focus |
| Keyboard  | On the list, the arrow keys move one slide, and `Home` and `End` go to the ends |
| Announced | The slide's label and its place, once, after a button or a key. A swipe is silent |
| Script    | Every slide can be reached without it. The buttons and the count come with it |
| Sizes     | `sm`, `md` and `lg` for the buttons and the count, and one variable for a slide's width |
| WCAG 2.2  | 1.1.1, 1.3.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.1.1, 2.4.3, 2.4.7, 2.5.8, 3.1.2, 4.1.2 and 4.1.3. It goes beyond 1.3.2, 1.4.1, 2.2.2, 2.4.11 and 2.5.7, and follows 2.3.3 at level AAA |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A carousel meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Carousel, so they're the ones to check when you build or review one. **Usage** rules are met by the page around it, like what goes in the first slide, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like the name of the group.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. The rest are our own **Open Components** rules, like never moving by itself.

A rule that asks for more than its criterion says **beyond** in its basis. WCAG allows a carousel that moves if people can pause it, for example, and `carousel/never-moves-alone` doesn't.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/carousel/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/carousel/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/carousel/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/carousel/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule in the [checklist](/docs/components/carousel#checklist), apart from `carousel/heard-well`, which we haven't checked with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves: a list that the browser scrolls, buttons that stop at the ends and keep focus, and nothing hidden.

It's one component, a helper and a stylesheet. `track.ts` works out which slides are in view and where a press goes. It has no Vue in it, so it works in any framework.

It speaks through the Button's [`announce.ts`](/docs/components/button#reference-implementation), so copy that file and the Button's `tokens.css` into your theme too.

The tests are in `Carousel.test.ts`, and each one names the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Carousel.vue]
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import { isRtl, isSamePlace, placeOf, scrolledBy, slideAfter, slideBefore, trackOf, viewAt } from "./track";
import type { View } from "./track";
import "./carousel.css";

export interface CarouselSlide {
  /** The slide's key, unique in the list. */
  value: string;
  /** What the slide shows, in a few words. People hear it with the slide's place as they move to it. */
  label?: string;
}

/** The Carousel's own words, in the language of `locale`. */
export interface CarouselLabels {
  previous: string;
  next: string;
  /** Names the list. The Carousel's own name says what the slides are of. */
  slides: string;
  /** What shows beside the buttons. `{current}` is a slide's number or a range, like 1–3, and `{total}` how many there are. */
  count: string;
  /** What people hear after they move it. `{label}` is the slide's, and `{count}` is the count. */
  changed: string;
}

export interface CarouselProps {
  /** The slides, in order. What each one shows goes in the `slide` slot. */
  slides: Array<CarouselSlide>;
  /** Names the Carousel for what's in it, like "Photos of the flat". Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** How the count writes its numbers, like `fa-IR` for Persian digits. */
  locale?: string;
  labels?: Partial<CarouselLabels>;
  /** The size of the buttons and the count. A slide's width is `--carousel--slide--width`. */
  size?: "sm" | "md" | "lg";
}

const { slides, label, locale = "en-US", labels, size = "md" } = defineProps<CarouselProps>();

/**
 * The first slide in view, which `v-model` binds. It changes once a scroll has ended. The last slides can't
 * always come first, so it can come back different from what the app set.
 */
const model = defineModel<string>();

defineSlots<{
  /** What a slide shows. */
  slide?: (props: { slide: CarouselSlide }) => unknown;
  /** A visible title, before the buttons. */
  heading?: () => unknown;
  /** The icon of the button back. It mirrors right to left. */
  previous?: () => unknown;
  /** The icon of the button on. */
  next?: () => unknown;
}>();

// Nothing says when a scroll has ended in Safari before 26.2, so a pause this long does.
const SCROLL_PAUSE = 150;
// A smooth scroll can take this long to start on a busy page. After that, it isn't coming.
const SCROLL_START = 500;

const list = useTemplateRef<HTMLElement>("list");

// The browser scrolls the list, before the script and without it. The buttons would do nothing by then, so
// they aren't in the server's markup. The stylesheet keeps their room.
const ready = ref(false);
const view = ref<View>({ from: 0, to: 0, atStart: true, atEnd: false, fits: true });
// Focus is on a button or on the list. Neither goes while people are on it, even once every slide fits.
const held = ref(false);
const scrolls = computed(() => ready.value && (!view.value.fits || held.value));

const words = computed<CarouselLabels>(() => ({
  previous: "Previous",
  next: "Next",
  slides: "Slides",
  count: "{current} of {total}",
  changed: "{label}, {count}",
  ...labels,
}));
const fill = (words: string, values: Record<string, string>) =>
  words.replaceAll(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

const count = computed(() => {
  const { from, to } = view.value;
  const numbers = new Intl.NumberFormat(locale);
  const current = from === to ? numbers.format(from + 1) : numbers.formatRange(from + 1, to + 1);
  return fill(words.value.count, { current, total: numbers.format(slides.length) });
});

const indexOf = (value: string | undefined) => slides.findIndex((slide) => slide.value === value);

/** The slide that came first the last time the list was at rest. */
let settled: string | undefined;
/** What the app has as its value, as far as this knows. Any other value is the app's own move. */
let known = model.value;
/** Where a scroll that's on its way ends, so a second quick press counts from there. */
let goal: number | undefined;
/** The slide that scroll is for. Its place changes when slides come or go before it's there. */
let toward: string | undefined;
/** The scroll on its way comes from a button or a key, so its end is announced. */
let asked = false;
let ending: ReturnType<typeof setTimeout> | undefined;

function look() {
  if (list.value) {
    view.value = viewAt(trackOf(list.value), scrolledBy(list.value));
  }
}

/** Runs `finish` once the list has been still for this long. */
function finishIn(delay: number) {
  clearTimeout(ending);
  ending = setTimeout(finish, delay);
}

/** The scroll has ended, so this is where the Carousel is. */
function finish() {
  clearTimeout(ending);
  ending = undefined;
  goal = undefined;
  const byPeople = asked;
  asked = false;
  if (!list.value?.clientWidth) {
    return;
  }
  look();
  const slide = slides[view.value.from];
  if (!slide) {
    return;
  }
  const moved = slide.value !== settled;
  settled = slide.value;
  // The app can ask for a slide that's in view already, and can't come first, so nothing moved.
  if (moved || indexOf(model.value) !== -1) {
    known = slide.value;
    if (model.value !== slide.value) {
      model.value = slide.value;
    }
  }
  if (moved && byPeople) {
    // With several in view, their place says it. One label out of three would mislead.
    const alone = view.value.from === view.value.to && slide.label;
    announce(alone ? fill(words.value.changed, { label: alone, count: count.value }) : count.value);
  }
}

/** Scrolls the list to a slide, and says whether that's a new place to go. */
function scrollTo(index: number, smooth: boolean) {
  const el = list.value;
  if (!el?.clientWidth) {
    return false;
  }
  toward = slides[Math.max(0, Math.min(index, slides.length - 1))]?.value;
  const place = placeOf(trackOf(el), index);
  if (isSamePlace(place, goal ?? scrolledBy(el))) {
    return false;
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  goal = place;
  finishIn(SCROLL_START);
  el.scrollTo({ left: isRtl(el) ? -place : place, behavior: smooth && !still ? "smooth" : "instant" });
  return true;
}

/** Goes to a slide for the app, or for a change of size or of slides, and says nothing. */
function show(index: number, smooth: boolean) {
  asked = false;
  if (!scrollTo(index, smooth) && ending === undefined) {
    finish();
  }
}

/**
 * Goes where people asked, counted from where the last press is still going. At an end there's nowhere to go,
 * so nothing happens. The buttons don't look at `aria-disabled` for that: it says where the list is, and a
 * quick press can come before the last one has moved it.
 */
function move(to: (track: ReturnType<typeof trackOf>, at: number) => number) {
  if (list.value) {
    asked = scrollTo(to(trackOf(list.value), goal ?? scrolledBy(list.value)), true) || asked;
  }
}

// The browser has the arrow keys too, and the list relies on them before the script. Chrome drops one pressed
// while the last is still moving, though, and Safari's End does nothing here. A key inside a slide isn't ours.
function onKeydown(event: KeyboardEvent) {
  const el = list.value;
  if (!el || event.target !== el || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return;
  }
  const forward = isRtl(el) ? "ArrowLeft" : "ArrowRight";
  if (event.key === "Home" || event.key === "End") {
    move((track) => (event.key === "Home" ? 0 : track.slides.length - 1));
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const step = event.key === forward ? 1 : -1;
    move((track, at) => viewAt(track, at).from + step);
  } else {
    return;
  }
  event.preventDefault();
}

/** People last touched the list with a pointer, and not with a key. */
let pressed = false;
function onPointerdown() {
  pressed = true;
  // They've taken hold of the list, so where a button was taking it no longer counts.
  goal = undefined;
  asked = false;
}
const onAnyKey = () => (pressed = false);

/** What kept its focus while people were in another window. Coming back to it isn't a move. */
let left: EventTarget | null = null;

function onFocusin(event: FocusEvent) {
  const el = list.value;
  const target = event.target as HTMLElement;
  if (target === left) {
    left = null;
    return;
  }
  left = null;
  held.value = target === list.value || !!target.closest('[data-slot="controls"]');
  // A link in a cut-off slide can be in view already, and the browser would leave its slide half hidden. A
  // press is left alone, since moving the slide from under it would miss the click.
  const index = [...(el?.children ?? [])].findIndex((slide) => slide.contains(target));
  if (!el || index === -1 || pressed) {
    return;
  }
  const { from, to } = viewAt(trackOf(el), goal ?? scrolledBy(el));
  if (index < from || index > to) {
    show(index, true);
  }
}
function onFocusout(event: FocusEvent) {
  if (document.activeElement === event.target) {
    left = event.target;
    return;
  }
  const to = event.relatedTarget as HTMLElement | null;
  held.value = !!to && (to === list.value || (!!to.closest('[data-slot="controls"]') && !!list.value?.parentElement?.contains(to)));
}

function onScroll() {
  look();
  finishIn(SCROLL_PAUSE);
}

/** Where the app wants it, or else the slide it's on, or the one that took that slide's place. */
function wanted() {
  const index = [model.value === settled ? -1 : indexOf(model.value), indexOf(settled)].find((found) => found !== -1);
  return index ?? Math.min(view.value.from, slides.length - 1);
}

/** Slides came or went during a scroll, so it goes on to the same slide, wherever that is now. */
function follow(before: Array<string>) {
  if (goal !== undefined) {
    const index = indexOf(toward);
    // The slide people pressed for is gone, so they get the one in its place.
    scrollTo(index === -1 ? before.indexOf(toward ?? "") : index, true);
    return;
  }
  // A swipe is the browser's to finish, unless its slide has moved from under it.
  const index = indexOf(before[view.value.from]);
  if (index !== view.value.from) {
    show(index === -1 ? view.value.from : index, false);
  }
}

// The app's own move, or slides that came or went. The list has its new slides by the time this runs.
const values = computed<Array<string>>((before) => {
  const now = slides.map((slide) => slide.value);
  return before?.length === now.length && before.every((value, index) => value === now[index]) ? before : now;
});
watch(
  [model, values],
  ([value, now], [was, before]) => {
    const theirs = value !== known;
    known = value;
    if (now !== before) {
      observe();
      if (ending !== undefined && value === was) {
        follow(before);
      } else {
        show(wanted(), false);
      }
    } else if (theirs && indexOf(value) !== -1) {
      // Even the slide it was on, since the list can be on its way from there.
      show(indexOf(value), true);
    }
  },
  { flush: "post" },
);

// The list can keep its size while its slides change theirs, so both are watched. A list with no width is
// hidden, like in a closed tab: it can't scroll, and goes to its slide once it shows.
let sizes: ResizeObserver | undefined;
function observe() {
  sizes?.disconnect();
  for (const el of [list.value, ...(list.value?.children ?? [])]) {
    if (el) {
      sizes?.observe(el);
    }
  }
}
function onResize() {
  // Not while it's moving, or a picture that loads would pull the list back from under a swipe.
  if (ending === undefined) {
    show(wanted(), false);
  }
}

const attrs = useAttrs();

onMounted(() => {
  prepareAnnouncer();
  const start = Math.max(0, indexOf(model.value));
  settled = slides[start]?.value;
  show(start, false);
  look();
  sizes = new ResizeObserver(onResize);
  observe();
  document.addEventListener("keydown", onAnyKey, true);
  ready.value = true;

  if (import.meta.env.DEV) {
    watchEffect(() => {
      if (!label && !attrs["aria-label"] && !attrs["aria-labelledby"]) {
        console.warn("[Carousel] has no name, so screen readers can't say what its slides are of: give it a label, or aria-labelledby.", list.value);
      }
      const keys = slides.map((slide) => slide.value);
      for (const key of new Set(keys.filter((other, index) => keys.indexOf(other) !== index))) {
        console.warn(`[Carousel] has more than one slide with the value "${key}": give each one its own.`, list.value);
      }
      if (model.value !== undefined && slides.length > 0 && indexOf(model.value) === -1) {
        console.warn(`[Carousel] has no slide with the value "${model.value}", so it stayed where it was.`, list.value);
      }
    });
  }
});

onBeforeUnmount(() => {
  clearTimeout(ending);
  sizes?.disconnect();
  document.removeEventListener("keydown", onAnyKey, true);
});
</script>

<template>
  <div class="carousel" role="group" :aria-label="label" :data-size="size" @focusin="onFocusin" @focusout="onFocusout">
    <!-- Before the slides, so people press and then read on to what changed. -->
    <div data-slot="header">
      <div v-if="$slots.heading" data-slot="heading"><slot name="heading" /></div>
      <div v-if="scrolls" data-slot="controls">
        <span data-slot="count">{{ count }}</span>
        <button type="button" data-slot="previous" :aria-label="words.previous" :aria-disabled="view.atStart || undefined" @click="move(slideBefore)">
          <slot name="previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></slot>
        </button>
        <button type="button" data-slot="next" :aria-label="words.next" :aria-disabled="view.atEnd || undefined" @click="move(slideAfter)">
          <slot name="next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></slot>
        </button>
      </div>
    </div>

    <!-- A list says how many slides there are and where people are, as long as none is hidden. Safari drops the
         role from a list with no bullets, so it's written out. The tab stop lets the arrow keys scroll it. -->
    <ul
      ref="list"
      data-slot="list"
      role="list"
      :aria-label="words.slides"
      :tabindex="ready && !scrolls ? undefined : 0"
      @keydown="onKeydown"
      @pointerdown="onPointerdown"
      @scroll="onScroll"
    >
      <li v-for="slide in slides" :key="slide.value" data-slot="slide"><slot name="slide" :slide="slide" /></li>
    </ul>
  </div>
</template>
```

```ts [track.ts]
// Where a Carousel's slides are, and which one a press goes to. Only `trackOf` reads the page. The rest
// works on numbers, counted from the side people start reading on, so right to left needs no case of its own.

export interface Track {
  /** Where each slide starts and ends along the list, in reading order. */
  slides: Array<{ start: number; end: number }>;
  /** How much of the row the list shows at once. */
  room: number;
  /** As far as the list scrolls. */
  max: number;
}

/** The first and the last slide fully in view, from 0, and whether the list is at an end. */
export interface View {
  from: number;
  to: number;
  atStart: boolean;
  atEnd: boolean;
  /** Every slide is in view, so there's nothing to scroll. */
  fits: boolean;
}

// Browsers round where a scroll ends, so two places this close are the same one.
const SAME = 1;

export const isRtl = (list: HTMLElement) => getComputedStyle(list).direction === "rtl";
/** How far the list has scrolled. The browser counts down from 0 where the page reads right to left. */
export const scrolledBy = (list: HTMLElement) => Math.abs(list.scrollLeft);
export const isSamePlace = (one: number, other: number) => Math.abs(one - other) < SAME;

export function trackOf(list: HTMLElement): Track {
  const rtl = isRtl(list);
  const box = list.getBoundingClientRect();
  // A slide snaps inside the list's padding, which leaves room for the focus rings in it.
  const style = getComputedStyle(list);
  const before = Number.parseFloat(style.scrollPaddingInlineStart) || 0;
  const after = Number.parseFloat(style.scrollPaddingInlineEnd) || 0;
  const origin = scrolledBy(list) - before;
  return {
    slides: [...list.children].map((slide) => {
      const rect = slide.getBoundingClientRect();
      const start = (rtl ? box.right - rect.right : rect.left - box.left) + origin;
      return { start, end: start + rect.width };
    }),
    room: list.clientWidth - before - after,
    max: list.scrollWidth - list.clientWidth,
  };
}

/** Where the list scrolls to for a slide to come first, or as near as the row allows. Past an end, that's the end. */
export const placeOf = (track: Track, index: number) =>
  Math.max(0, Math.min(track.slides[Math.min(index, track.slides.length - 1)]?.start ?? 0, track.max));

export function viewAt(track: Track, at: number): View {
  const inside = track.slides.flatMap(({ start, end }, index) =>
    start >= at - SAME && end <= at + track.room + SAME ? [index] : [],
  );
  // Halfway through a scroll, no slide may be all in view, so the nearest one counts.
  const distances = track.slides.map(({ start }) => Math.abs(start - at));
  const nearest = Math.max(0, distances.indexOf(Math.min(...distances)));
  return {
    from: inside[0] ?? nearest,
    to: inside.at(-1) ?? nearest,
    atStart: at <= SAME,
    atEnd: at >= track.max - SAME,
    fits: track.max <= SAME,
  };
}

/** The first slide that isn't all in view. */
export function slideAfter(track: Track, at: number): number {
  const cutOff = track.slides.findIndex(({ end }) => end > at + track.room + SAME);
  // A slide wider than the list is never all in view, so this always moves on by one.
  return cutOff === -1 ? track.slides.length - 1 : Math.max(cutOff, viewAt(track, at).from + 1);
}

/** As many slides back as fit in the list, so people see the ones they passed. */
export function slideBefore(track: Track, at: number): number {
  const last = track.slides.findLast(({ start }) => start < at - SAME);
  return last ? track.slides.findIndex((slide) => slide === last || last.end - slide.start <= track.room + SAME) : 0;
}
```

```css [carousel.css]
/* What the Carousel draws, and how it scrolls. The root sets every variable, so one class on it
   restyles the buttons, the count and the slides.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .carousel {
    /* Between the header and the slides. */
    --carousel--gap: 0.75rem;
    /* Narrower than the list, so the edge of the next slide shows that there's more. */
    --carousel--slide--width: 85%;
    --carousel--slide--gap: 1rem;
    /* Room for the focus rings inside the slides, which the list would cut off. */
    --carousel--list--padding: 0.25rem;
    --carousel--list--radius: 0.5rem;

    --carousel--control--size: 2.25rem;
    --carousel--control--radius: 0.5rem;
    /* The text color at 55%, which has 3:1 against the page. */
    --carousel--control--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --carousel--control--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --carousel--control--disabled--opacity: 0.5;
    --carousel--icon--size: 1rem;
    /* The text color at 70%, which has 4.5:1 against the page. */
    --carousel--count--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --carousel--count--font-size: 0.875rem;
    /* Room for a count like "1–3 of 8", so the heading doesn't wrap again as the script starts. */
    --carousel--count--min-width: 4.5rem;

    box-sizing: border-box;
    /* No wider than its box, inside a grid or a flex row too. */
    min-inline-size: 0;
    max-inline-size: 100%;
    color: var(--color--neutral-text);
  }

  /* Sizes */
  .carousel[data-size="sm"] {
    --carousel--control--size: 2rem;
    --carousel--count--font-size: 0.8125rem;
    --carousel--icon--size: 0.875rem;
  }
  .carousel[data-size="lg"] {
    --carousel--control--size: 2.75rem;
    --carousel--count--font-size: 1rem;
    --carousel--count--min-width: 5rem;
    --carousel--icon--size: 1.25rem;
  }

  /* The header. It keeps the buttons' height and width before they're there, so nothing moves
     as the script starts. The heading keeps some room too, or large text on a phone leaves it a
     letter a line. */
  .carousel > [data-slot="header"] {
    display: grid;
    grid-template-columns:
      minmax(min(40%, 2.75rem), 1fr)
      minmax(min(50%, 2 * var(--carousel--control--size) + var(--carousel--count--min-width) + 1rem), auto);
    align-items: center;
    column-gap: 1rem;
    min-block-size: var(--carousel--control--size);
    margin-block-end: var(--carousel--gap);
  }
  .carousel > [data-slot="header"] > [data-slot="heading"] {
    grid-column: 1;
    min-inline-size: 0;
    overflow-wrap: break-word;
  }
  .carousel > [data-slot="header"] > [data-slot="controls"] {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
  }
  .carousel > [data-slot="header"] > [data-slot="controls"] > [data-slot="count"] {
    color: var(--carousel--count--color);
    font-size: var(--carousel--count--font-size);
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
  }

  .carousel > [data-slot="header"] > [data-slot="controls"] > button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--carousel--control--size);
    block-size: var(--carousel--control--size);
    margin: 0;
    padding: 0;
    border: 1px solid var(--carousel--control--border-color);
    border-radius: var(--carousel--control--radius);
    background: transparent;
    color: inherit;
    cursor: pointer;
    /* No delay or double-tap zoom on a tap. */
    touch-action: manipulation;
  }
  .carousel > [data-slot="header"] > [data-slot="controls"] > button > svg {
    flex: none;
    inline-size: var(--carousel--icon--size);
    block-size: var(--carousel--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .carousel > [data-slot="header"] > [data-slot="controls"] > button > svg:dir(rtl) {
    transform: scaleX(-1);
  }

  /* The slides. The browser scrolls the list and snaps to a slide, with no script. */
  .carousel > [data-slot="list"] {
    display: flex;
    gap: var(--carousel--slide--gap);
    margin: 0;
    padding: var(--carousel--list--padding);
    scroll-padding: var(--carousel--list--padding);
    border-radius: var(--carousel--list--radius);
    list-style: none;
    overflow-x: auto;
    /* A swipe past the end stays here, and never takes people back a page. */
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
  }
  .carousel > [data-slot="list"] > [data-slot="slide"] {
    flex: 0 0 var(--carousel--slide--width);
    box-sizing: border-box;
    min-inline-size: 0;
    /* Never wider than the list, so each slide fits a 320px screen. */
    max-inline-size: 100%;
    margin: 0;
    overflow-wrap: break-word;
    scroll-snap-align: start;
  }
  /* Before the script, and on a page with none. A link in a cut-off slide can have focus and stay
     half hidden, so its slide becomes the only place to snap to. Once the buttons are there, the
     script brings it in, and this has to stop, or a swipe would snap back to the slide with focus. */
  .carousel:not(:has(> [data-slot="header"] > [data-slot="controls"])) > [data-slot="list"]:has(> li :focus-visible) > li:not(:has(:focus-visible)) {
    scroll-snap-align: none;
  }

  /* States */
  @media (hover: hover) {
    .carousel > [data-slot="header"] > [data-slot="controls"] > button:not([aria-disabled="true"]):hover {
      background-color: var(--carousel--control--hover--background);
    }
  }
  /* Dashed too, so it never rests on the color alone. */
  .carousel > [data-slot="header"] > [data-slot="controls"] > button[aria-disabled="true"] {
    border-style: dashed;
    opacity: var(--carousel--control--disabled--opacity);
    cursor: default;
  }
  .carousel > [data-slot="header"] > [data-slot="controls"] > button:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
    /* The ring keeps its contrast at an end, where the button is faded. */
    opacity: 1;
  }
  .carousel > [data-slot="list"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 0;
  }

  /* With a touch screen, or any other coarse pointer, the buttons are as large as a fingertip. */
  @media (any-pointer: coarse) {
    .carousel:is([data-size="sm"], [data-size="md"]) {
      --carousel--control--size: 2.75rem;
    }
  }

  @media (prefers-contrast: more) {
    .carousel {
      --carousel--control--border-color: var(--color--neutral-text);
      --carousel--count--color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .carousel > [data-slot="header"] > [data-slot="controls"] > button {
      border-color: ButtonBorder;
      color: ButtonText;
    }
    .carousel > [data-slot="header"] > [data-slot="controls"] > button[aria-disabled="true"] {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
    .carousel > [data-slot="header"] > [data-slot="controls"] > button:focus-visible,
    .carousel > [data-slot="list"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
```

```ts [Carousel.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Carousel from "./Carousel.vue";
import type { CarouselSlide } from "./Carousel.vue";

const ROOMS = ["Kitchen", "Hall", "Bathroom", "Garden", "Attic", "Cellar", "Porch", "Study"];
const rooms = (total: number): Array<CarouselSlide> =>
  ROOMS.slice(0, total).map((label, index) => ({ value: `s${index + 1}`, label }));

// jsdom has no layout and doesn't scroll, so this stands in for both: a row of slides, all the same width,
// in a list that shows `room` pixels of it. A smooth scroll takes three steps, 20ms apart.
const layout = { room: 300, slide: 260, gap: 10, hidden: false };
let position = 0;
let steps: Array<ReturnType<typeof setTimeout>> = [];
let scrolls: Array<ScrollToOptions> = [];
let calm = false;
let resize: (el?: Element) => void = () => {};

const isList = (el: Element) => el.getAttribute("data-slot") === "list";
const rtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const width = (el: Element) =>
  Math.max(layout.room, el.children.length * (layout.slide + layout.gap) - layout.gap);
const list = () => document.querySelector<HTMLElement>('[data-slot="list"]')!;

function moveTo(el: Element, place: number) {
  position = Math.max(0, Math.min(place, width(el) - layout.room));
  el.dispatchEvent(new Event("scroll"));
}
/** People move the list with their hand, a trackpad or the scrollbar. */
async function swipeTo(slide: number) {
  moveTo(list(), (slide - 1) * (layout.slide + layout.gap));
  await settle();
}
/** People take hold of the list, which stops where a press was taking it. */
async function grab() {
  await fireEvent.pointerDown(list());
  steps.forEach(clearTimeout);
}
/** Long enough for a scroll to run and for its end to be noticed. */
async function settle() {
  await vi.advanceTimersByTimeAsync(1000);
}

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  Object.assign(layout, { room: 300, slide: 260, gap: 10, hidden: false });
  position = 0;
  scrolls = [];
  calm = false;
  vi.stubGlobal("matchMedia", () => ({ matches: calm }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      watched = new Set<Element>();
      constructor(callback: () => void) {
        // The browser only says so for what's watched.
        resize = (el = list()) => this.watched.has(el) && callback();
      }
      observe(el: Element) {
        this.watched.add(el);
      }
      disconnect() {
        this.watched.clear();
      }
    },
  );
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
    return isList(this) && !layout.hidden ? layout.room : 0;
  });
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return isList(this) && !layout.hidden ? width(this) : 0;
  });
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockImplementation(function (this: Element) {
    return isList(this) ? (rtl(this) ? -position : position) : 0;
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (layout.hidden || !this.parentElement) {
      return new DOMRect();
    }
    if (isList(this)) {
      return new DOMRect(0, 0, layout.room, 100);
    }
    const start = [...this.parentElement.children].indexOf(this) * (layout.slide + layout.gap) - position;
    return new DOMRect(rtl(this) ? layout.room - start - layout.slide : start, 0, layout.slide, 100);
  });
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    const { left = 0, behavior } = options as ScrollToOptions;
    scrolls.push(options as ScrollToOptions);
    steps.forEach(clearTimeout);
    const from = position;
    const to = Math.abs(left);
    if (behavior !== "smooth") {
      moveTo(this, to);
      return;
    }
    steps = [1, 2, 3].map((step) => setTimeout(() => moveTo(this, from + ((to - from) * step) / 3), step * 20));
  };
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(async () => {
  steps.forEach(clearTimeout);
  // What was announced goes, so the next test hears only its own.
  await vi.advanceTimersByTimeAsync(6000);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("dir");
});

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
const link = ({ slide }: { slide: CarouselSlide }) => h("a", { href: `#${slide.value}` }, `See the ${slide.label ?? slide.value}`);

const photos = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  h(Carousel, { label: "Photos of the flat", slides: rooms(5), ...props }, { slide: link, ...slots });

async function mount(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const result = render({ render: () => photos(props, slots) });
  await settle();
  return result;
}
/** Three slides in view at once. */
const three = () => Object.assign(layout, { slide: 90, gap: 15 });

/** With the value in the app, which each change is written to. */
async function mountBound(start: string | undefined, props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const value = ref(start);
  const changes: Array<string> = [];
  const result = render({
    render: () =>
      photos(
        {
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes.push(next);
            value.value = next;
          },
          ...props,
        },
        slots,
      ),
  });
  await settle();
  return { ...result, value, changes };
}

/** With slides that come and go. */
async function mountSlides(slides: { value: Array<CarouselSlide> }, start: string) {
  const value = ref(start);
  const result = render({
    render: () => photos({ slides: slides.value, modelValue: value.value, "onUpdate:modelValue": (next: string) => (value.value = next) }),
  });
  await settle();
  return { ...result, value };
}

const next = () => screen.getByRole("button", { name: "Next" });
const previous = () => screen.getByRole("button", { name: "Previous" });
const count = () => document.querySelector('[data-slot="count"]')?.textContent;
const said = () => [...document.querySelectorAll('[role="status"] > *')].map((el) => el.textContent);
/** Presses in the same moment, before the first scroll has moved anything. */
const press = (button: HTMLElement) => fireEvent.click(button);
const key = (name: string, init: KeyboardEventInit = {}, el: Element = list()) =>
  !el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));

describe("Carousel", () => {
  describe("what agents and screen readers find", () => {
    it("carousel/group-name: is a group, named by label or by a heading", async () => {
      await mount();
      expect(screen.getByRole("group", { name: "Photos of the flat" })).toHaveClass("carousel");
      render({
        render: () =>
          h(Carousel, { slides: rooms(5), "aria-labelledby": "rooms", "aria-describedby": "more" }, { heading: () => h("h2", { id: "rooms" }, "Rooms"), default: () => [] }),
      });
      expect(screen.getByRole("group", { name: "Rooms" })).toHaveAttribute("aria-describedby", "more");
    });

    it("carousel/list-semantics: has a named list with one item for each slide, in order", async () => {
      await mount();
      const slides = within(screen.getByRole("list", { name: "Slides" })).getAllByRole("listitem");
      expect(slides.map((el) => el.textContent)).toEqual(rooms(5).map(({ label }) => `See the ${label}`));
      // Written out, since Safari drops it from a list with no bullets.
      expect(list()).toHaveAttribute("role", "list");
    });

    it("carousel/no-roledescription: replaces no role with a word of its own", async () => {
      const { container } = await mount();
      expect(container.querySelector("[aria-roledescription]")).toBeNull();
    });

    it("carousel/all-exposed: hides no slide, and takes no link out of the tab order", async () => {
      const { container } = await mount();
      await press(next());
      await settle();
      expect(container.querySelector('[data-slot="list"] :is([hidden], [inert], [aria-hidden], [tabindex])')).toBeNull();
      expect(screen.getAllByRole("link")).toHaveLength(5);
    });

    it("carousel/list-focusable: gives the list a tab stop while it scrolls", async () => {
      await mount();
      expect(list()).toHaveAttribute("tabindex", "0");
    });

    it("carousel/button-names: has two native buttons, whose names stay the same at the ends", async () => {
      await mount();
      const names = () => screen.getAllByRole("button").map((el) => [el.tagName, el.getAttribute("type"), el.getAttribute("aria-label")]);
      const both = [["BUTTON", "button", "Previous"], ["BUTTON", "button", "Next"]];
      expect(names()).toEqual(both);
      await swipeTo(5);
      expect(names()).toEqual(both);
    });

    it("carousel/controls-first: puts the count and the buttons before the slides", async () => {
      const { container } = await mount({}, { heading: () => h("h2", "Photos") });
      const slots = [...container.querySelectorAll("[data-slot]:not([data-slot=slide])")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["header", "heading", "controls", "count", "previous", "next", "list"]);
    });

    it("carousel/deterministic-dom: renders the same markup from the same props, on the server and in the browser", async () => {
      const own = (html: string) => html.replaceAll(/<!--.*?-->/g, "");
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp({ render: () => photos() }))));
      expect(one).toBe(other);
      const first = await mount();
      const html = own(first.container.innerHTML);
      first.unmount();
      position = 0;
      const second = await mount();
      expect(own(second.container.innerHTML)).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });

    it("carousel/data-attributes: says its size on the root, and what each part is", async () => {
      const { container } = await mount({ size: "lg" });
      expect(container.querySelector(".carousel")).toHaveAttribute("data-size", "lg");
      expect(container.querySelectorAll('[data-slot="slide"]')).toHaveLength(5);
      render({ render: () => photos({ label: "Other" }) });
      expect(screen.getByRole("group", { name: "Other" })).toHaveAttribute("data-size", "md");
    });
  });

  describe("the buttons", () => {
    it("carousel/buttons: reach every slide, one press at a time, and back", async () => {
      await mount();
      const seen = [count()];
      for (let press = 0; press < 4; press += 1) {
        await user().click(next());
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]);
      for (let press = 0; press < 4; press += 1) {
        await user().click(previous());
        await settle();
      }
      expect(count()).toBe("1 of 5");
    });

    it("carousel/next-unseen: go to the first slide that isn't all in view, and back by as many as fit", async () => {
      three();
      await mount({ slides: rooms(8) });
      const seen = [count()];
      for (const button of [next, next, previous, previous, previous]) {
        await press(button());
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["1–3 of 8", "4–6 of 8", "6–8 of 8", "3–5 of 8", "1–3 of 8", "1–3 of 8"]);
    });

    it("carousel/next-unseen: move on by one when a slide is wider than the list", async () => {
      layout.slide = 400;
      await mount();
      await press(next());
      await settle();
      expect(count()).toBe("2 of 5");
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/stops-at-ends: do nothing at the first and the last slide", async () => {
      await mount();
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
      await swipeTo(5);
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
      expect(said()).toEqual([]);
    });

    it("carousel/ends-keep-focus: stay focusable at an end, with aria-disabled", async () => {
      await mount({ slides: rooms(2) });
      expect(previous()).toHaveAttribute("aria-disabled", "true");
      expect(next()).not.toHaveAttribute("aria-disabled");
      next().focus();
      await user().keyboard("{Enter}");
      await settle();
      expect(next()).toHaveAttribute("aria-disabled", "true");
      expect(next()).not.toHaveAttribute("disabled");
      expect(next()).toHaveFocus();
      expect(previous()).not.toHaveAttribute("aria-disabled");
    });

    it("carousel/keeps-focus: keep focus, and stay until it leaves once every slide fits", async () => {
      await mount();
      await user().click(next());
      await settle();
      expect(next()).toHaveFocus();

      layout.room = 2000;
      resize();
      await settle();
      expect(next()).toHaveFocus();
      expect(next()).toHaveAttribute("aria-disabled", "true");
      next().blur();
      await nextTick();
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("carousel/quick-presses: count each press, from where the last one is going", async () => {
      await mount();
      await press(next());
      await press(next());
      await press(next());
      await settle();
      expect(count()).toBe("4 of 5");
      expect(said()).toEqual(["Garden, 4 of 5"]);
    });

    it("carousel/quick-presses: turn back while the first scroll is still on its way", async () => {
      await mount();
      await swipeTo(2);
      await press(next());
      await press(previous());
      await settle();
      expect(count()).toBe("2 of 5");
    });

    it("carousel/quick-presses: turn back from either end before the scroll has started", async () => {
      await mount();
      await press(next());
      await press(previous());
      await settle();
      expect(count()).toBe("1 of 5");
      await swipeTo(5);
      await press(previous());
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
    });

    it("carousel/quick-presses: count from where people have swiped to, and not from the press before", async () => {
      await mount();
      await press(next());
      await grab();
      moveTo(list(), 3 * (layout.slide + layout.gap));
      await press(next());
      await settle();
      expect(count()).toBe("5 of 5");
    });
  });

  describe("the keyboard", () => {
    it("carousel/arrow-keys: move one slide on the list, and Home and End go to the ends", async () => {
      three();
      await mount({ slides: rooms(8) });
      const seen: Array<string | null | undefined> = [];
      for (const name of ["ArrowRight", "ArrowRight", "ArrowLeft", "End", "ArrowRight", "ArrowLeft", "Home", "ArrowLeft"]) {
        expect(key(name)).toBe(true);
        await settle();
        seen.push(count());
      }
      expect(seen).toEqual(["2–4 of 8", "3–5 of 8", "2–4 of 8", "6–8 of 8", "6–8 of 8", "5–7 of 8", "1–3 of 8", "1–3 of 8"]);
    });

    it("carousel/arrow-keys: stop at the ends, with one slide in view", async () => {
      await mount();
      key("ArrowLeft");
      await settle();
      expect(count()).toBe("1 of 5");
      key("End");
      await settle();
      key("ArrowRight");
      await settle();
      expect(count()).toBe("5 of 5");
    });

    it("carousel/arrow-keys: leave keys inside a slide, and up and down, alone", async () => {
      await mount();
      expect(key("ArrowRight", {}, screen.getAllByRole("link")[0])).toBe(false);
      expect(key("ArrowDown")).toBe(false);
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/modifier-keys: leave a key with a modifier to the browser", async () => {
      await mount();
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        expect(key("ArrowRight", { [modifier]: true })).toBe(false);
      }
      await settle();
      expect(count()).toBe("1 of 5");
    });

    it("carousel/focus-in-view: brings in the whole slide that Tab and Shift+Tab reach", async () => {
      await mount();
      const keys = user();
      list().focus();
      for (const [index, el] of screen.getAllByRole("link").entries()) {
        await keys.tab();
        await settle();
        expect(el).toHaveFocus();
        expect(count()).toBe(`${index + 1} of 5`);
      }
      await keys.tab({ shift: true });
      await settle();
      expect(count()).toBe("4 of 5");
    });

    it("carousel/press-stays-put: never moves a slide that people press in, on a text field too", async () => {
      await mount({}, { slide: ({ slide }: { slide: CarouselSlide }) => h("input", { "aria-label": slide.label }) });
      const [, hall] = screen.getAllByRole("textbox");
      await user().click(hall!);
      await settle();
      expect(hall).toHaveFocus();
      expect(scrolls).toEqual([]);
      // The next key is the keyboard's again.
      const keys = user();
      await keys.tab();
      await settle();
      expect(count()).toBe("3 of 5");
    });
  });

  describe("when it moves", () => {
    it("carousel/never-moves-alone: stays on its slide for as long as nobody moves it", async () => {
      await mount();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(scrolls).toEqual([]);
      expect(count()).toBe("1 of 5");
    });

    it("carousel/never-moves-alone: stays where people swiped to when they come back to the window", async () => {
      await mount();
      const [first] = screen.getAllByRole("link");
      list().focus();
      await user().tab();
      expect(first).toHaveFocus();
      // The window loses focus, and the link still has it.
      fireEvent.focusOut(first!);
      await swipeTo(3);
      fireEvent.focusIn(first!);
      await settle();
      expect(count()).toBe("3 of 5");
    });

    it("carousel/reduced-motion: slides smoothly, and goes at once with reduced motion", async () => {
      await mount();
      await press(next());
      await settle();
      calm = true;
      await press(next());
      await settle();
      expect(scrolls.map(({ behavior }) => behavior)).toEqual(["smooth", "instant"]);
      expect(count()).toBe("3 of 5");
    });

    it("carousel/count: says which slides are in view, and how many there are", async () => {
      await mount();
      expect(count()).toBe("1 of 5");
      await swipeTo(3);
      expect(count()).toBe("3 of 5");
    });

    it("carousel/count: says the range, with several slides in view", async () => {
      three();
      await mount();
      expect(count()).toBe("1–3 of 5");
    });

    it("carousel/announces-moves: says the slide's name and place once it stops, after a button or a key", async () => {
      await mount();
      await press(next());
      expect(said()).toEqual([]);
      await settle();
      expect(said()).toEqual(["Hall, 2 of 5"]);
      key("End");
      await settle();
      expect(said()).toEqual(["Hall, 2 of 5", "Attic, 5 of 5"]);
    });

    it("carousel/announces-moves: says the place alone, for slides with no label or with several in view", async () => {
      const { unmount } = await mount({ slides: [{ value: "a" }, { value: "b" }] });
      await press(next());
      await settle();
      expect(said()).toEqual(["2 of 2"]);
      unmount();
      position = 0;
      three();
      await mount({ slides: rooms(8) });
      await press(next());
      await settle();
      expect(said()).toEqual(["2 of 2", "4–6 of 8"]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe, Tab, a resize or the app's own change", async () => {
      const { value } = await mountBound("s1");
      await swipeTo(3);
      value.value = "s1";
      await settle();
      list().focus();
      await user().tab();
      await user().tab();
      await settle();
      layout.room = 320;
      resize();
      await settle();
      expect(count()).toBe("2 of 5");
      expect(said()).toEqual([]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe that follows a key with nowhere to go", async () => {
      await mount();
      key("Home");
      await swipeTo(2);
      expect(said()).toEqual([]);
    });

    it("carousel/silent-otherwise: says nothing after a swipe that takes over from a press", async () => {
      await mount();
      await press(next());
      await grab();
      await swipeTo(4);
      expect(count()).toBe("4 of 5");
      expect(said()).toEqual([]);
    });
  });

  describe("before the script, and when every slide fits", () => {
    it("carousel/before-script: sends every slide and a list that takes focus, and no button", async () => {
      document.body.innerHTML = await renderToString(createSSRApp({ render: () => photos({ modelValue: "s3" }) }));
      expect(screen.getAllByRole("listitem")).toHaveLength(5);
      expect(list()).toHaveAttribute("tabindex", "0");
      expect(screen.queryByRole("button")).toBeNull();
      expect(document.querySelector('[hidden], [inert], [data-slot="count"]')).toBeNull();
      document.body.innerHTML = "";
    });

    it("carousel/find-in-page: keeps the text of every slide in the page, where find in page looks", async () => {
      const { container } = await mount();
      for (const { label } of rooms(5)) {
        const slide = screen.getByText(`See the ${label}`);
        expect(slide.closest('[hidden], [inert], [style*="display"]')).toBeNull();
        expect(slide).toBeVisible();
      }
      // The browser scrolls to what it finds, and the Carousel follows.
      await swipeTo(4);
      expect(container.querySelector('[data-slot="count"]')).toHaveTextContent("4 of 5");
    });

    it("carousel/all-fit: has no buttons, count or tab stop when every slide is in view", async () => {
      await mount({ slides: rooms(1) });
      expect(screen.queryByRole("button")).toBeNull();
      expect(count()).toBeUndefined();
      expect(list()).not.toHaveAttribute("tabindex");
    });

    it("carousel/all-fit: copes with no slides, and with slides that arrive later", async () => {
      const slides = ref<Array<CarouselSlide>>([]);
      render({ render: () => photos({ slides: slides.value, modelValue: "s2" }) });
      await settle();
      expect(screen.queryByRole("button")).toBeNull();
      slides.value = rooms(5);
      await settle();
      expect(count()).toBe("2 of 5");
    });
  });

  describe("languages", () => {
    it("carousel/language: takes its words from labels and its numbers from locale", async () => {
      three();
      await mount({
        slides: rooms(8),
        locale: "fa-IR",
        labels: { previous: "قبلی", next: "بعدی", slides: "اسلایدها", count: "{current} از {total}" },
      });
      expect(screen.getByRole("list", { name: "اسلایدها" })).toBeInTheDocument();
      expect(count()).toBe(`${new Intl.NumberFormat("fa-IR").formatRange(1, 3)} از ۸`);
      await press(screen.getByRole("button", { name: "بعدی" }));
      await settle();
      expect(said()).toEqual([count()]);
    });

    it("carousel/follows-direction: goes on to the left where the page reads right to left", async () => {
      document.documentElement.dir = "rtl";
      await mount();
      await press(next());
      await settle();
      expect(count()).toBe("2 of 5");
      expect(scrolls.at(-1)!.left).toBeLessThan(0);
      key("ArrowLeft");
      await settle();
      expect(count()).toBe("3 of 5");
      key("ArrowRight");
      await settle();
      expect(count()).toBe("2 of 5");
    });
  });

  describe("what the app controls", () => {
    it("carousel/controllable: starts on value, follows it and reports each move once", async () => {
      const { value, changes } = await mountBound("s3");
      expect(count()).toBe("3 of 5");
      expect(changes).toEqual([]);
      await press(next());
      await press(next());
      await settle();
      expect(changes).toEqual(["s5"]);
      value.value = "s2";
      await settle();
      expect(count()).toBe("2 of 5");
      expect(changes).toEqual(["s5"]);
    });

    it("carousel/controllable: works with no value bound, and starts on the first slide", async () => {
      const onUpdate = vi.fn();
      await mount({ "onUpdate:modelValue": onUpdate });
      expect(onUpdate).not.toHaveBeenCalled();
      await press(next());
      await settle();
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("s2");
    });

    it("carousel/controllable: moves for a button in a slide that sets value, with focus still in it", async () => {
      const { value } = await mountBound("s1", {}, { slide: () => h("button", { onClick: () => (value.value = "s4") }, "Go") });
      const keys = user();
      list().focus();
      await keys.tab();
      await keys.keyboard("{Enter}");
      await settle();
      expect(count()).toBe("4 of 5");
      expect(screen.getAllByRole("button", { name: "Go" })[0]).toHaveFocus();
    });

    it("carousel/controllable: gives back the first slide in view, when the app asks for one that can't come first", async () => {
      three();
      const { value } = await mountBound("s1", { slides: rooms(8) });
      value.value = "s8";
      await settle();
      expect([count(), value.value]).toEqual(["6–8 of 8", "s6"]);
      // It's in view already, so nothing scrolls, and the value still comes back.
      value.value = "s7";
      await settle();
      expect(value.value).toBe("s6");
    });

    it("carousel/controllable: goes back when the app changes its mind before the list stops", async () => {
      const { value, changes } = await mountBound("s4");
      // Before the scroll has moved anything, on its way, and there but not yet still.
      for (const wait of [0, 30, 100]) {
        value.value = "s1";
        await vi.advanceTimersByTimeAsync(wait);
        value.value = "s4";
        await settle();
        expect([count(), value.value], `after ${wait}ms`).toEqual(["4 of 5", "s4"]);
      }
      expect(changes).toEqual([]);
      expect(said()).toEqual([]);
    });

    it("carousel/controllable: goes on with a press when the app is late to take the value before it", async () => {
      const value = ref("s1");
      const late = (next: string) => setTimeout(() => (value.value = next), 200);
      render({ render: () => photos({ modelValue: value.value, "onUpdate:modelValue": late }) });
      await settle();
      await press(next());
      // The list has stopped and said so, and the app hasn't written it down yet.
      await vi.advanceTimersByTimeAsync(300);
      expect([count(), value.value]).toEqual(["2 of 5", "s1"]);
      await press(next());
      await settle();
      expect([count(), value.value]).toEqual(["3 of 5", "s3"]);
      expect(scrolls).toHaveLength(2);
    });

    it("carousel/controllable: goes where the app asks after it turned that slide down", async () => {
      const value = ref("s1");
      const refuse = vi.fn();
      render({ render: () => photos({ modelValue: value.value, "onUpdate:modelValue": refuse }) });
      await settle();
      await press(next());
      await settle();
      expect(refuse).toHaveBeenCalledExactlyOnceWith("s2");
      await press(previous());
      await settle();
      value.value = "s2";
      await settle();
      expect(count()).toBe("2 of 5");
    });

    it("carousel/keeps-place: opens on its slide when it was hidden at first, or later", async () => {
      layout.hidden = true;
      const { value } = await mountBound("s3");
      layout.hidden = false;
      resize();
      await settle();
      expect(count()).toBe("3 of 5");

      layout.hidden = true;
      resize();
      value.value = "s4";
      await settle();
      expect(value.value).toBe("s4");
      // A browser forgets where a list was once it has no box.
      position = 0;
      layout.hidden = false;
      resize();
      await settle();
      expect([count(), value.value]).toEqual(["4 of 5", "s4"]);
    });

    it("carousel/slides-change: keeps the slide in view as others come and go", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s3");
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 6", "s3"]);
      slides.value = slides.value.slice(2);
      await settle();
      expect([count(), value.value]).toEqual(["2 of 4", "s3"]);
    });

    it("carousel/slides-change: shows the slide that takes the place of the one that went", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s3");
      slides.value = slides.value.filter((slide) => slide.value !== "s3");
      await settle();
      expect([count(), value.value]).toEqual(["3 of 4", "s4"]);
      await swipeTo(4);
      slides.value = slides.value.slice(0, -1);
      await settle();
      expect([count(), value.value]).toEqual(["3 of 3", "s4"]);
      expect(said()).toEqual([]);
    });

    it("carousel/slides-change: goes on to the slide people pressed for as others come and go", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await press(next());
      await vi.advanceTimersByTimeAsync(45);
      slides.value = rooms(6);
      await settle();
      expect([count(), value.value]).toEqual(["2 of 6", "s2"]);
      await press(next());
      await vi.advanceTimersByTimeAsync(45);
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 7", "s3"]);
      expect(said()).toEqual(["Hall, 2 of 6", "Bathroom, 4 of 7"]);
      await press(next());
      slides.value = slides.value.filter((slide) => slide.value !== "s4");
      await settle();
      expect([count(), value.value]).toEqual(["5 of 6", "s5"]);
    });

    it("carousel/slides-change: leaves a swipe alone when a slide is added after it", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await grab();
      const halfway = 1.6 * (layout.slide + layout.gap);
      moveTo(list(), halfway);
      slides.value = rooms(6);
      await nextTick();
      expect(position).toBe(halfway);
      await swipeTo(3);
      expect([count(), value.value]).toEqual(["3 of 6", "s3"]);
    });

    it("carousel/slides-change: keeps the slide people swiped to when one is added before it", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await grab();
      moveTo(list(), 2 * (layout.slide + layout.gap));
      slides.value = [{ value: "s0", label: "Street" }, ...slides.value];
      await settle();
      expect([count(), value.value]).toEqual(["4 of 6", "s3"]);
      expect(said()).toEqual([]);
    });

    it("carousel/slides-change: goes to a slide that the app adds and picks during a scroll", async () => {
      const slides = ref(rooms(5));
      const { value } = await mountSlides(slides, "s1");
      await press(next());
      slides.value = rooms(6);
      value.value = "s6";
      await settle();
      expect([count(), value.value]).toEqual(["6 of 6", "s6"]);
      expect(said()).toEqual([]);
    });

    it("carousel/resize-keeps-slide: leaves the list to a swipe when a picture loads", async () => {
      await mount();
      await grab();
      const halfway = 1.6 * (layout.slide + layout.gap);
      moveTo(list(), halfway);
      resize();
      expect(position).toBe(halfway);
    });

    it("carousel/resize-keeps-slide: watches the slides that are added later too", async () => {
      const slides = ref(rooms(3));
      await mountSlides(slides, "s3");
      slides.value = rooms(4);
      await settle();
      layout.slide = 200;
      resize(screen.getAllByRole("listitem")[3]);
      await settle();
      expect(position).toBe(2 * (layout.slide + layout.gap));
    });

    it("carousel/resize-keeps-slide: keeps the first slide in view when its size changes", async () => {
      const { value } = await mountBound("s3");
      Object.assign(layout, { room: 500, slide: 460 });
      resize();
      await settle();
      expect([count(), value.value]).toEqual(["3 of 5", "s3"]);
      expect(position).toBe(2 * (layout.slide + layout.gap));
    });

    it("carousel/any-content: renders anything in a slide, which gets its slide", async () => {
      await mount({}, { slide: ({ slide }: { slide: CarouselSlide }) => [h("h3", slide.label), h("p", slide.value)] });
      expect(screen.getAllByRole("heading").map((el) => el.textContent)).toEqual(rooms(5).map(({ label }) => label));
      expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("s2");
    });

    it("carousel/any-content: takes other icons for the buttons", async () => {
      await mount({}, { previous: () => h("i", "<"), next: () => h("i", ">") });
      expect(next()).toHaveTextContent(">");
      expect(previous()).toHaveTextContent("<");
    });

    it("leaves nothing listening on the page once it's gone", async () => {
      const added = vi.spyOn(document, "addEventListener");
      const removed = vi.spyOn(document, "removeEventListener");
      const { unmount } = await mount();
      const ours = added.mock.calls.filter(([type]) => type === "keydown");
      unmount();
      expect(ours).toHaveLength(1);
      expect(removed.mock.calls).toEqual(expect.arrayContaining(ours));
    });

    it("carousel/root-attributes: puts classes, attributes and listeners on the root", async () => {
      const onClick = vi.fn();
      await mount({ class: "flat", "data-test": "photos", onClick });
      const root = screen.getByRole("group");
      expect(root).toHaveClass("carousel", "flat");
      expect(root).toHaveAttribute("data-test", "photos");
      await press(next());
      expect(onClick).toHaveBeenCalledOnce();
    });

    it("carousel/dev-warnings: warns about a missing name, a repeated value and a value with no slide", async () => {
      await mount({ slides: rooms(2) });
      expect(warn).not.toHaveBeenCalled();
      await mountBound("nope", { label: undefined, slides: [{ value: "a" }, { value: "a" }] });
      const messages = warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Carousel]"));
      expect(messages).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('more than one slide with the value "a"'),
        expect.stringContaining('no slide with the value "nope"'),
      ]);
    });
  });
});
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 2.2.2: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), for what a carousel that moves by itself would need, and why stopping on hover isn't enough
- [Understanding SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for buttons beside the swipe, and for their size
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), for the tab stop on the list and its arrow keys
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for focus that stays on a button and never lands in a slide people can't see
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for the list, its name and the order of the parts
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for announcing a move without moving focus
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for slides that fit a 320px screen
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the count, the buttons and the focus rings
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [1.4.12: Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), for a header that wraps
- [Understanding SC 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), for a press that goes to the slide at once with reduced motion
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) and [3.1.2: Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), for each picture's `alt` and for the Carousel's own words
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for a group in place of a landmark, and for `aria-roledescription`
- [WAI-ARIA Authoring Practices: Carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and its [example with buttons](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/examples/carousel-1-prev-next/), for focus that stays on the buttons and their place before the slides. We differ on groups, tabs and the role description
- [W3C's tutorial on carousels](https://www.w3.org/WAI/tutorials/carousels/functionality/), for announcing "Item x of y" in place of the whole slide
- [HTML Standard: Inert subtrees](https://html.spec.whatwg.org/multipage/interaction.html), for find in page skipping what's `inert`
- [CSS Scroll Snap Module Level 1](https://www.w3.org/TR/css-scroll-snap-1/), for a row that settles on a slide, after a resize too
- [CSS Overflow Module Level 5](https://www.w3.org/TR/css-overflow-5/) and [MDN's browser compatibility data](https://github.com/mdn/browser-compat-data), for CSS's own buttons and markers, and which browsers have them
- [Erik Runyon: Carousel interaction stats](https://erikrunyon.com/2013/07/carousel-interaction-stats/) and [his first numbers](https://erikrunyon.com/2013/01/carousel-interaction-stats/), for how few people click a slide after the first
- [Nielsen Norman Group: Auto-forwarding carousels](https://www.nngroup.com/articles/auto-forwarding/), [Designing effective carousels](https://www.nngroup.com/articles/designing-effective-carousels/) and [Carousels on mobile](https://www.nngroup.com/articles/mobile-carousels/), for the harm of moving, five slides at most, and a cut-off slide as the sign of more
- [Baymard Institute: Homepage carousels](https://baymard.com/blog/homepage-carousel), for people who leave before the last slide, and for the case in favor of autoplay
- [WebAIM: Carousels](https://webaim.org/techniques/carousels/), for starting paused
- [Inclusive Components: A content slider](https://inclusive-components.design/a-content-slider/), for a list that scrolls, and for why a pause button comes too late
- [Smashing Magazine: A step-by-step guide to building accessible carousels](https://www.smashingmagazine.com/2023/02/guide-building-accessible-carousels/), for the buttons' place, and for hidden items that drop out of a list's count
- [Chrome: Accessible carousels](https://developer.chrome.com/blog/accessible-carousel) and [Keyboard focusable scrollers](https://developer.chrome.com/blog/keyboard-focusable-scrollers), for hiding none of a list, and for the tab stop some browsers add
- [Sara Soueidan: CSS carousels' accessibility](https://www.sarasoueidan.com/blog/css-carousels-accessibility/), for why CSS's own markers come out as tabs, and tabs don't fit a list
- [eBay: Carousel](https://opensource.ebay.com/evo-web/components/carousel/accessibility), for `aria-disabled` at the ends. We differ on hiding the slides out of view
