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
