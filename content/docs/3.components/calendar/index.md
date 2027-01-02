---
title: Calendar
description: How to build a calendar that picks the right day in every time zone, works from the keyboard and says why a day can't be picked.
seo:
  title: "Accessible Calendar - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A calendar shows a month and lets people pick a day from it, or a range of days. They see the weekday, what's around it and what's already taken, before they decide.

It's one of the hardest components to get right. Think of a booking that's saved a day early for everyone west of London, a grid of 30 buttons that keyboard users have to `Tab` through one by one, or a gray day that never says it's sold out.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/calendar/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a calendar looks, from its parts and sizes to the marks that tell a picked day, today, a range and a booked day apart.
:::

:::card{to="/docs/components/calendar/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a calendar behaves for every person, from its keys and ranges to unavailable days that say why, other languages and other calendars.
:::

:::card{to="/docs/components/calendar/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Calendar, from dates as plain strings and one prop for a range to the value and the month they can bind.
:::

:::card{to="/docs/components/calendar/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, pick from and check a calendar, from a name on every day that says its state to the contract, the DOM and the tests.
:::
::

## At a glance

The examples on these pages run on the Calendar from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can pick days and use the arrow keys as you read.

Inkline's Calendar has the standard's names for its props and its slots, and spells `aria-labelledby` as `ariaLabelledby`. It adds a `variant` for how a picked day looks, and the examples leave it at `solid`.

For a date people may want to type, use the [Date Picker](/docs/components/date-picker). It's a field with this same Calendar in its popup.

Our [reference implementation](/docs/components/calendar#reference-implementation) does its part of every rule in the [checklist](/docs/components/calendar#checklist), apart from `calendar/heard-well`. We haven't checked it with a screen reader yet, and Inkline hasn't checked its own.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Calendar with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/calendar/ax#deterministic).

An Astro component runs no script, so there the Calendar only shows dates. The playground shows React when you pick Astro. In the other examples, pressing a day, a button or a preset does nothing with Astro picked, since Inkline's Astro preview runs no client code.

::inkline-example{example="calendar/CalendarPlayground" title="Calendar playground" controls :height="420"}
::

| Aspect | Calendar |
| ------ | -------- |
| Element | A `<div>` around two buttons and a `<table>` for each month, with a `<button>` for each day |
| Role | `group`, with a `grid` for each month |
| Name | The group's `label`, like "Delivery date", or a visible heading with `aria-labelledby`. Each grid has its month, and each day its whole date and its state |
| Value | A date as `YYYY-MM-DD`, or `{ start, end }` with `range` |
| Keyboard | The days are one tab stop. The arrow keys move a day or a week, `Home` and `End` to the ends of the week, `PageUp` and `PageDown` a month, or a year with `Shift`. `Enter` and `Space` pick |
| Pointer | A press picks a day when people let go. Two presses pick a range |
| States | Picked, today, in a range, unavailable and booked. The whole Calendar can be read-only or disabled |
| Announced | Each pick, that a range wants its end, and each month a button or a select turns to |
| Languages | The names, the order, the digits, the first day of the week and the months follow `locale` |
| Pattern | The grid of the APG's [Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) example |
| WCAG 2.2 | 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.7, 2.5.8, 3.1.2, 4.1.2 and 4.1.3, among others |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A calendar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Calendar, and those are the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like asking for a birthday some other way, and you check them when you review a screen.

**Both** rules need the two to work together, like the reason a day is unavailable: you write it, and the Calendar says it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and many of the rules come from **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide, whose date picker sets the keys. One comes from **HTML**, the format of a date.

The rest are our own **Open Components** rules, like keeping the months still as people pick.

Where a rule goes further than WCAG asks at level AA, its basis says **beyond**, like marks that stay visible in forced colors.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/calendar/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/calendar/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/calendar/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/calendar/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. You can copy it into your design system and change how it looks. Keep how it behaves: dates as strings, one tab stop, a name on every day, and months that stay still as people pick.

It's one component, its date helpers and a stylesheet. The helpers have no Vue in them and need only the browser's `Intl`, so they work in any framework. Copy the [Button](/docs/components/button#reference-implementation)'s `tokens.css` and `announce.ts` too, for its colors and its announcements.

The tests are in `Calendar.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Calendar.vue]
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import {
  addDays,
  addMonths,
  clamp,
  dayNumber,
  EARLIEST,
  firstDayOf,
  isDate,
  LATEST,
  localToday,
  longDate,
  longRange,
  monthName,
  monthsOfYear,
  monthStart,
  monthTitle,
  moveMonths,
  moveYears,
  nextMonth,
  previousMonth,
  weekdayNames,
  weekdayOf,
  yearName,
  yearsBetween,
} from "./dates";
import "./calendar.css";

/** Two dates, each as `YYYY-MM-DD`, with `start` the earlier one. Both are in the range. */
export interface DateRange {
  start: string;
  end: string;
}

/** Days people can't pick, and why. With no `end`, it's `start` alone. */
export interface UnavailableDates {
  start?: string;
  end?: string;
  /** Only these days of the week, from 1, Monday, to 7. With no `start` or `end`, every one of them. */
  weekdays?: Array<number>;
  /** Why, as a short sentence, like "Closed on Sundays". People hear it and see it. */
  reason: string;
  /** Someone has these days already, so they look different from the ones nobody can have. */
  booked?: boolean;
}

/** The Calendar's own words, in the language of `locale`. */
export interface CalendarLabels {
  previous: string;
  next: string;
  month: string;
  year: string;
  today: string;
  selected: string;
  rangeStart: string;
  rangeEnd: string;
  inRange: string;
  /** Sentences, which end a day's name and show under the days, so they start with a capital. */
  unavailable: string;
  pickEnd: string;
  newRange: string;
}

export interface CalendarProps {
  /** Names the Calendar for what its date is, like "Delivery date". Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** People pick two ends, and the value is a `DateRange`. */
  range?: boolean;
  /** The first and the last date people can pick. */
  min?: string;
  max?: string;
  unavailable?: Array<UnavailableDates>;
  /** Lets a range run over unavailable days, the way time off runs over a weekend. */
  acrossUnavailable?: boolean;
  /** Today's date. Without it, the browser marks its own once the script runs. */
  today?: string;
  /** The language, the order, the digits and the calendar system, like `fa-IR` for Persian months. */
  locale?: string;
  /** The day the week starts on, from 1, Monday, to 7. The locale's, when there's none. */
  firstDay?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  months?: 1 | 2;
  /** `select` lets people jump to a month and a year. */
  caption?: "text" | "select";
  /** People can look, and turn the months, and pick nothing. */
  readonly?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  labels?: Partial<CalendarLabels>;
}

const {
  label,
  range = false,
  min,
  max,
  unavailable = [],
  acrossUnavailable = false,
  today,
  locale = "en-US",
  firstDay,
  months = 1,
  caption = "text",
  readonly = false,
  disabled = false,
  size = "md",
  labels,
} = defineProps<CalendarProps>();

/** The picked date, or a `DateRange` with `range`. */
const value = defineModel<string | DateRange>();
/** Any date in the first month shown. It reports the first day of the month people turn to. */
const month = defineModel<string>("month");

defineSlots<{
  /** The icon of the button to the month before. It mirrors right to left. */
  previous?: () => unknown;
  /** The icon of the button to the month after. */
  next?: () => unknown;
}>();

const root = useTemplateRef<HTMLElement>("root");

const words = computed<CalendarLabels>(() => ({
  previous: "Previous month",
  next: "Next month",
  month: "Month",
  year: "Year",
  today: "today",
  selected: "selected",
  rangeStart: "start of range",
  rangeEnd: "end of range",
  inRange: "in range",
  unavailable: "Unavailable",
  pickEnd: "Pick an end date",
  newRange: "Starts a new range",
  ...labels,
}));

// The server can't know the date where the person is, so it marks no day, and the browser marks
// its own once the script runs.
const browserToday = ref("");
const now = computed(() => (isDate(today) ? today : browserToday.value));

const lowest = computed(() => (isDate(min) && min > EARLIEST ? min : EARLIEST));
const highest = computed(() => (isDate(max) && max < LATEST ? max : LATEST));
const within = (date: string) => clamp(date, lowest.value, highest.value);

/** The value as two ends, which are the same day for a date. One of the wrong shape counts as none. */
const chosen = computed<DateRange | undefined>(() => {
  const held = value.value;
  if (typeof held === "string") {
    return !range && isDate(held) ? { start: held, end: held } : undefined;
  }
  return range && held && isDate(held.start) && isDate(held.end) && held.start <= held.end ? held : undefined;
});

// The months shown. They're a state of their own: the value is read for them once, here. Read on
// each change, a pick in the second of two months would turn both and move the day from under
// the pointer.
const began = chosen.value?.start;
const first = computed(() => {
  const anchor = [month.value, began, now.value && within(now.value)].find(isDate);
  return anchor ? monthStart(clamp(anchor, EARLIEST, LATEST), locale) : "";
});
/** The day after the last one shown. */
const end = computed(() => (first.value ? addMonths(first.value, months, locale) : ""));
const isShown = (date: string | undefined) => !!date && date >= first.value && date < end.value;

const noPrevious = computed(() => disabled || !first.value || first.value <= lowest.value);
const noNext = computed(() => disabled || !first.value || end.value > highest.value);

const weekStart = computed(() => firstDay ?? firstDayOf(locale));
const weekdays = computed(() => weekdayNames(weekStart.value, locale));

// The weeks of each month, with "" for a cell outside it. It holds nothing that changes as
// people pick: each day's state is looked up apart, so its button, and focus, stay.
const grids = computed(() =>
  (first.value ? Array.from({ length: months }, (_, index) => addMonths(first.value, index, locale)) : []).map((start) => {
    const after = nextMonth(start, locale);
    const cells: Array<string> = Array.from({ length: (weekdayOf(start) - weekStart.value + 7) % 7 }, () => "");
    for (let date = start; date < after; date = addDays(date, 1)) {
      cells.push(date);
    }
    while (cells.length % 7) {
      cells.push("");
    }
    const weeks = Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
    return { start, title: monthTitle(start, locale), weeks };
  }),
);

// An entry with a date that isn't one is left out. Without its limits, it would close every day.
const closed = computed(() =>
  unavailable.filter((dates) => [dates.start, dates.end].every((date) => date === undefined || isDate(date))),
);
const closedOn = (date: string) =>
  closed.value.find(({ start, end: last = start, weekdays: only }) =>
    (!start || date >= start) && (!last || date <= last) && (!only || only.includes(weekdayOf(date))),
  );

/** Why people can't pick a day, or nothing when they can. */
const reasonFor = (date: string) =>
  disabled || date !== within(date) ? words.value.unavailable : closedOn(date)?.reason;

// The first end of a range, once people have picked it. The value waits for the second.
const half = ref("");
/** The day the pointer or the focus is on, which the range would run to. */
const reached = ref("");

/** The days around the first end with no unavailable one between, which a range can run over. */
const free = computed<DateRange>(() => {
  if (!half.value || acrossUnavailable) {
    return { start: EARLIEST, end: LATEST };
  }
  let start = half.value;
  while (start >= first.value && !closedOn(addDays(start, -1))) {
    start = addDays(start, -1);
  }
  let last = half.value;
  while (last < end.value && !closedOn(addDays(last, 1))) {
    last = addDays(last, 1);
  }
  return { start, end: last };
});
/** Whether a press on a day gives up the first end and starts again there. */
const startsOver = (date: string) => !!half.value && (date < free.value.start || date > free.value.end);

const ordered = (one: string, other: string): DateRange =>
  one <= other ? { start: one, end: other } : { start: other, end: one };

/** What shows as picked: the value, or between two presses, the range the second one would make. */
const picked = computed(() => {
  if (!half.value) {
    return chosen.value;
  }
  const to = reached.value;
  return ordered(half.value, to && !reasonFor(to) && !startsOver(to) ? to : half.value);
});

function placeOf(date: string) {
  const { start, end: last } = picked.value ?? {};
  if (!start || !last || date < start || date > last) {
    return undefined;
  }
  if (start === last) {
    return "single";
  }
  if (date === start) {
    return "start";
  }
  return date === last ? "end" : "middle";
}

/** A day's whole name. Focus is on the button and the states are on its cell, so the name says them too. */
function nameOf(date: string) {
  const place = placeOf(date);
  const places = {
    single: half.value ? words.value.rangeStart : words.value.selected,
    start: words.value.rangeStart,
    middle: words.value.inRange,
    end: words.value.rangeEnd,
  };
  const states = [longDate(date, locale), date === now.value && words.value.today, place && places[place]];
  const sentence = reasonFor(date) ?? (startsOver(date) && words.value.newRange);
  return [states.filter(Boolean).join(", "), sentence].filter(Boolean).join(". ");
}

/** The day with focus, while focus is in the Calendar. */
const focused = ref("");

// One tab stop, always: the first of these in sight. An old booking past a limit still has it.
const tabStop = computed(() => {
  const own = [focused.value, half.value, chosen.value?.start, chosen.value?.end];
  const reachable = [now.value, first.value && within(first.value)].filter((date) => date && date === within(date));
  return [...own, ...reachable].find(isShown) ?? first.value;
});

/** The line under the days, about the day with focus. */
const message = computed(() => {
  const date = isShown(focused.value) ? focused.value : "";
  const reason = date && reasonFor(date);
  if (reason || !half.value) {
    return reason;
  }
  return date && startsOver(date) ? words.value.newRange : words.value.pickEnd;
});

const cellAttrs = (date: string) =>
  date
    ? {
        "aria-selected": !!placeOf(date),
        "aria-current": date === now.value ? ("date" as const) : undefined,
        "data-range": range ? placeOf(date) : undefined,
      }
    : {};
const dayAttrs = (date: string) => ({
  "aria-label": nameOf(date),
  "aria-disabled": reasonFor(date) ? true : undefined,
  "data-date": date,
  "data-booked": closedOn(date)?.booked ? "" : undefined,
  tabindex: date === tabStop.value ? 0 : -1,
});

function onPick(date: string, event: MouseEvent) {
  // Safari doesn't focus a button on a press.
  (event.currentTarget as HTMLElement).focus();
  const reason = reasonFor(date);
  if (reason) {
    announce(reason);
    return;
  }
  if (readonly) {
    return;
  }
  if (!range) {
    value.value = date;
    announce(`${longDate(date, locale)}, ${words.value.selected}`);
    return;
  }
  if (!half.value || startsOver(date)) {
    half.value = date;
    reached.value = date;
    announce(`${longDate(date, locale)}, ${words.value.rangeStart}. ${words.value.pickEnd}`);
    return;
  }
  const next = ordered(half.value, date);
  half.value = "";
  // Picking the same range again changes nothing, so it reports nothing.
  if (next.start !== chosen.value?.start || next.end !== chosen.value.end) {
    value.value = next;
  }
  announce(`${longRange(next.start, next.end, locale)}, ${words.value.selected}`);
}

/** Turns to a month from a button or a select. Focus stays there, so people hear the new month. */
function turn(to: string) {
  month.value = to;
  announce(Array.from({ length: months }, (_, index) => monthTitle(addMonths(to, index, locale), locale)).join(", "));
}

// The day a key goes to, or none. Left goes to the day on the left, which is the next one where
// the page reads right to left.
function destination(date: string, { key, shiftKey }: KeyboardEvent) {
  if (key === "PageUp" || key === "PageDown") {
    const step = key === "PageDown" ? 1 : -1;
    return shiftKey ? moveYears(date, step, locale) : moveMonths(date, step, locale);
  }
  if (shiftKey || !root.value) {
    return undefined;
  }
  const right = getComputedStyle(root.value).direction === "rtl" ? -1 : 1;
  const column = (weekdayOf(date) - weekStart.value + 7) % 7;
  const steps = new Map([
    ["ArrowLeft", -right],
    ["ArrowRight", right],
    ["ArrowUp", -7],
    ["ArrowDown", 7],
    ["Home", -column],
    ["End", 6 - column],
  ]);
  const step = steps.get(key);
  return step === undefined ? undefined : addDays(date, step);
}

async function onKeydown(date: string, event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  const asked = destination(date, event);
  if (!asked) {
    return;
  }
  event.preventDefault();
  const to = within(asked);
  if (!isShown(to)) {
    if (disabled) {
      return;
    }
    // Only as far as it takes: a later day turns up in the last month shown.
    const start = monthStart(to, locale);
    month.value = to < first.value ? start : addMonths(start, 1 - months, locale);
    await nextTick();
  }
  root.value?.querySelector<HTMLElement>(`[data-date="${to}"]`)?.focus();
}

function onFocus(date: string) {
  focused.value = date;
  reached.value = date;
}
function onFocusout(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) {
    focused.value = "";
  }
}

// A new value drops a half-picked day, so a preset pressed halfway through wins. It turns the
// months only when neither of its ends is in sight, which a pick's always is.
watch(
  () => (chosen.value ? `${chosen.value.start}/${chosen.value.end}` : ""),
  () => {
    half.value = "";
    const ends = chosen.value;
    if (ends && !isShown(ends.start) && !isShown(ends.end)) {
      month.value = monthStart(clamp(ends.start, EARLIEST, LATEST), locale);
    }
  },
);
watch(
  () => range,
  () => (half.value = ""),
);

// The selects. Each option is the first day of its month or its year.
const yearMonths = computed(() => (caption === "select" && first.value ? monthsOfYear(first.value, locale) : []));
const yearStart = computed(() => yearMonths.value[0] ?? "");
const CENTURY = 36_525;
const years = computed(() => {
  const start = yearStart.value;
  if (!start) {
    return [];
  }
  // The year shown is always in the list, past a limit too.
  const from = isDate(min) ? lowest.value : clamp(addDays(start, -CENTURY), EARLIEST, LATEST);
  const to = isDate(max) ? highest.value : clamp(addDays(start, CENTURY), EARLIEST, LATEST);
  return yearsBetween(from < start ? from : start, to > start ? to : start, locale);
});
const isPastLimits = (start: string) => start > highest.value || nextMonth(start, locale) <= lowest.value;

const picksOf = (event: Event) => (event.target as HTMLSelectElement).value;
function onYear(event: Event) {
  const name = monthName(first.value, locale);
  const options = monthsOfYear(picksOf(event), locale);
  // The same month, or the one in its place where a leap month has none.
  const same = options.find((start) => monthName(start, locale) === name) ?? options[yearMonths.value.indexOf(first.value)];
  turn(clamp(same ?? picksOf(event), monthStart(lowest.value, locale), monthStart(highest.value, locale)));
}

const attrs = useAttrs();
onMounted(() => {
  prepareAnnouncer();
  browserToday.value = localToday();

  if (import.meta.env.DEV) {
    const warn = (text: string) => console.warn(`[Calendar] ${text}`, root.value);
    watchEffect(() => {
      if (!label && !attrs["aria-label"] && !attrs["aria-labelledby"]) {
        warn("has no name, so screen readers can't say what its date is for: give it a label, or aria-labelledby.");
      }
    });
    watchEffect(() => {
      const given = { month: month.value, min, max, today };
      for (const [name, date] of Object.entries(given)) {
        if (date && !isDate(date)) {
          warn(`can't read ${name}="${date}": write a real date as YYYY-MM-DD.`);
        }
      }
      if (isDate(min) && isDate(max) && min > max) {
        warn(`has a min, ${min}, after its max, ${max}, so nobody can pick a day.`);
      }
      if (closed.value.length < unavailable.length) {
        warn("left out an entry of unavailable whose start or end isn't a real date as YYYY-MM-DD.");
      }
    });
    watchEffect(() => {
      if (value.value && !chosen.value) {
        const shape = range ? "{ start, end }, with start the earlier date," : "one date";
        warn(`can't read its value, ${JSON.stringify(value.value)}: pass ${shape} as YYYY-MM-DD.`);
      }
    });
  }
});
</script>

<template>
  <div
    ref="root"
    class="calendar"
    role="group"
    :lang="locale"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    :data-size="size"
    :data-range="range ? '' : undefined"
    :data-picking="half ? '' : undefined"
    @focusout="onFocusout"
  >
    <div data-slot="header">
      <!-- aria-disabled and not disabled, so the button keeps focus once people reach a limit. -->
      <button
        type="button"
        data-slot="previous"
        :aria-label="words.previous"
        :aria-disabled="noPrevious || undefined"
        @click="noPrevious || turn(previousMonth(first, locale))"
      >
        <slot name="previous">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </slot>
      </button>
      <template v-if="caption === 'select' && first">
        <select data-slot="month-select" :aria-label="words.month" :disabled="disabled" :value="first" @change="turn(picksOf($event))">
          <option v-for="start in yearMonths" :key="start" :value="start" :selected="start === first" :disabled="isPastLimits(start)">{{ monthName(start, locale) }}</option>
        </select>
        <select data-slot="year-select" :aria-label="words.year" :disabled="disabled" :value="yearStart" @change="onYear">
          <option v-for="start in years" :key="start" :value="start" :selected="start === yearStart">{{ yearName(start, locale) }}</option>
        </select>
      </template>
      <button
        type="button"
        data-slot="next"
        :aria-label="words.next"
        :aria-disabled="noNext || undefined"
        @click="noNext || turn(nextMonth(first, locale))"
      >
        <slot name="next">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </slot>
      </button>
    </div>

    <div data-slot="months">
      <!-- With no month to show yet, the server keeps its room. -->
      <template v-if="!first">
        <div v-for="index in months" :key="index" data-slot="month" />
      </template>
      <div v-for="grid in grids" :key="grid.start" data-slot="month">
        <!-- The grid has the same name, so screen readers would say this twice. -->
        <div data-slot="title" aria-hidden="true">{{ grid.title }}</div>
        <table
          data-slot="grid"
          role="grid"
          :aria-label="grid.title"
          :aria-multiselectable="range || undefined"
          :aria-readonly="readonly || undefined"
        >
          <!-- Every day's name has its weekday, and a screen reader on a phone would read "T, T". -->
          <thead aria-hidden="true">
            <tr>
              <th v-for="(name, index) in weekdays" :key="index" scope="col" data-slot="weekday">{{ name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(week, row) in grid.weeks" :key="row">
              <td v-for="(date, column) in week" :key="date || column" data-slot="cell" v-bind="cellAttrs(date)">
                <button
                  v-if="date"
                  type="button"
                  data-slot="day"
                  v-bind="dayAttrs(date)"
                  @click="onPick(date, $event)"
                  @keydown="onKeydown(date, $event)"
                  @focus="onFocus(date)"
                  @pointerenter="reached = date"
                >{{ dayNumber(date, locale) }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- The day's name and the announcement say the same, so it's only for people who see it. -->
    <div data-slot="message" aria-hidden="true">{{ message }}</div>
  </div>
</template>
```

```ts [dates.ts]
/**
 * The Calendar's date math. A date is an ISO string, like "2026-12-23", in and out, so it sorts
 * as text and has no time zone to shift it by a day.
 *
 * `Date` stays inside this file, and always in UTC. The months, their names and their digits come
 * from `Intl`, in the locale's own calendar system, so there's no date library to install.
 */
const DAY = 86_400_000;

/** The dates the Calendar goes to. Past them, a year has no plain four digits to write. */
export const EARLIEST = "0101-01-01";
export const LATEST = "9899-12-31";

const stamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Whether a value is a real date, as `YYYY-MM-DD`. "2026-02-30" isn't one. */
export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const time = stamp(value);
  return !Number.isNaN(time) && iso(time) === value;
}

export const addDays = (date: string, count: number) => iso(stamp(date) + count * DAY);

/** The date, or the limit it's past. */
export function clamp(date: string, min: string, max: string) {
  if (date < min) {
    return min;
  }
  return date > max ? max : date;
}

/** From 1, Monday, to 7, Sunday. */
export const weekdayOf = (date: string) => new Date(stamp(date)).getUTCDay() || 7;

const pad = (part: number, length: number) => String(part).padStart(length, "0");

/** Today where the person is. It's the one date read from the local clock. */
export function localToday() {
  const now = new Date();
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

// Making a formatter is slow and using one is fast, and a month needs a few for each day.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`;
  const made = formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  formatters.set(key, made);
  return made;
}

const format = (date: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  formatter(locale, options).format(stamp(date));

/** The whole date, like "Wednesday, December 23, 2026". */
export const longDate = (date: string, locale: string) =>
  format(date, locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

/** A range without what its ends share, like "December 23 – 27, 2026". */
export const longRange = (start: string, end: string, locale: string) =>
  formatter(locale, { year: "numeric", month: "long", day: "numeric" }).formatRange(stamp(start), stamp(end));

/** A month's title, like "December 2026". */
export const monthTitle = (date: string, locale: string) => format(date, locale, { year: "numeric", month: "long" });
export const monthName = (date: string, locale: string) => format(date, locale, { month: "long" });
export const yearName = (date: string, locale: string) => format(date, locale, { year: "numeric" });

const dayPart = (date: string, format_: Intl.DateTimeFormat) =>
  format_.formatToParts(stamp(date)).find((part) => part.type === "day")?.value ?? "";

/** The day's number in the locale's own digits, like "٢٣". */
export const dayNumber = (date: string, locale: string) => dayPart(date, formatter(locale, { day: "numeric" }));

// Which day of its month a date is, in the locale's calendar system: 23 December 2026 is the
// 2nd of Dey in Persian. In Latin digits, so it reads as a number.
function dayOfMonth(date: string, locale: string) {
  const { calendar } = formatter(locale, {}).resolvedOptions();
  return Number(dayPart(date, formatter("en", { calendar, numberingSystem: "latn", day: "numeric" })));
}

/** The first day of the month a date is in, in the locale's calendar system. */
export const monthStart = (date: string, locale: string) => addDays(date, 1 - dayOfMonth(date, locale));

// No month in any of these systems is longer than 31 days.
export const nextMonth = (start: string, locale: string) => monthStart(addDays(start, 32), locale);
export const previousMonth = (start: string, locale: string) => monthStart(addDays(start, -1), locale);

/** The first day of the month `count` months after the one a date is in, or before it. */
export function addMonths(date: string, count: number, locale: string) {
  let start = monthStart(date, locale);
  for (let turned = 0; turned < Math.abs(count); turned++) {
    start = count > 0 ? nextMonth(start, locale) : previousMonth(start, locale);
  }
  return start;
}

/** The same day some months away, or that month's last day when it's shorter. */
export function moveMonths(date: string, count: number, locale: string) {
  const start = addMonths(date, count, locale);
  const last = addDays(nextMonth(start, locale), -1);
  const same = addDays(start, dayOfMonth(date, locale) - 1);
  return same > last ? last : same;
}

/**
 * The same day and month a year away. A Hebrew or an Ethiopic year has 13 months, or 12. A year
 * with no month of that name has one that shares its start: Adar is Adar II in a leap year, and
 * Adar I and Adar II are both Adar in any other.
 */
export function moveYears(date: string, count: 1 | -1, locale: string) {
  const name = monthName(date, locale);
  const moved = (count > 0 ? [13, 12, 11] : [12, 13, 11]).map((months) => {
    const to = moveMonths(date, count * months, locale);
    return { to, other: monthName(to, locale) };
  });
  const same =
    moved.find(({ other }) => other === name) ??
    moved.find(({ other }) => other.startsWith(name) || name.startsWith(other));
  return same?.to ?? moveMonths(date, count * 12, locale);
}

function yearStart(date: string, locale: string) {
  const year = yearName(date, locale);
  let start = monthStart(date, locale);
  for (let before = previousMonth(start, locale); yearName(before, locale) === year; before = previousMonth(start, locale)) {
    start = before;
  }
  return start;
}

/** The first day of each month in a date's year, 12 or 13 of them. */
export function monthsOfYear(date: string, locale: string) {
  const year = yearName(date, locale);
  const months: Array<string> = [];
  for (let start = yearStart(date, locale); yearName(start, locale) === year; start = nextMonth(start, locale)) {
    months.push(start);
  }
  return months;
}

// The first day of the year after the one that starts at `start`. Its last month or so is a jump
// away, but for a year cut short, like the last of a Japanese era, which is walked.
function nextYear(start: string, locale: string) {
  const year = yearName(start, locale);
  const late = monthStart(addDays(start, 340), locale);
  let next = yearName(late, locale) === year ? late : start;
  while (yearName(next, locale) === year) {
    next = nextMonth(next, locale);
  }
  return next;
}

/** The first day of each year from one date to another. */
export function yearsBetween(from: string, to: string, locale: string) {
  const years: Array<string> = [];
  for (let start = yearStart(from, locale); start <= to; start = nextYear(start, locale)) {
    years.push(start);
  }
  return years;
}

// The day a week starts on, by region, from CLDR's weekData. Monday is the rest of the world's.
// `Intl.Locale` has it too, in `getWeekInfo()`, which Node before 24 and Firefox before 153 don't
// have, and a server and a browser that disagree would lay the month out twice.
const FRIDAY = new Set(["MV"]);
const SATURDAY = new Set("AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "));
const SUNDAY = new Set(
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(" "),
);
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** The day the week starts on in a locale, from 1, Monday, to 7. One it asks for, like `en-US-u-fw-mon`, wins. */
export function firstDayOf(locale: string) {
  const asked = /-u-(?:.*-)?fw-(mon|tue|wed|thu|fri|sat|sun)/i.exec(locale)?.[1];
  if (asked) {
    return WEEKDAYS.indexOf(asked.toLowerCase()) + 1;
  }
  const region = new Intl.Locale(locale).maximize().region ?? "";
  if (FRIDAY.has(region)) {
    return 5;
  }
  if (SATURDAY.has(region)) {
    return 6;
  }
  return SUNDAY.has(region) ? 7 : 1;
}

/** The seven weekday names, in order. They're short, or one letter each where a short one is a whole word. */
export function weekdayNames(firstDay: number, locale: string) {
  // 1 January 2024 was a Monday.
  const week = Array.from({ length: 7 }, (_, index) => addDays("2024-01-01", firstDay - 1 + index));
  const short = week.map((date) => format(date, locale, { weekday: "short" }));
  return short.some((name) => name.length > 4) ? week.map((date) => format(date, locale, { weekday: "narrow" })) : short;
}
```

```css [calendar.css]
/* What the Calendar draws. The root sets every variable, so one class on it restyles the
   header, the days and every state's mark.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .calendar {
    /* Between two months. */
    --calendar--gap: 1.5rem;
    --calendar--font-size: 0.875rem;

    --calendar--control--size: 2.25rem;
    --calendar--icon--size: 1rem;
    /* The text color at 70%, which has 4.5:1 against the page. */
    --calendar--weekday--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --calendar--weekday--font-size: 0.75rem;
    --calendar--weekday--height: 1.5rem;
    --calendar--message--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --calendar--message--font-size: 0.8125rem;

    /* A day's height, and the width it starts from. A narrow screen makes it narrower. */
    --calendar--day--size: 2.5rem;
    --calendar--day--radius: 0.375rem;
    --calendar--day--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    /* A picked day is filled, with 3:1 against the page, so it never rests on its text's color. */
    --calendar--day--selected--background: var(--color--primary);
    --calendar--day--selected--color: var(--color--primary-contrast);
    /* The rest of a range has a pale band, which is decoration, and lines with 3:1 that join it up. */
    --calendar--day--in-range--background: color-mix(in srgb, var(--color--primary) 12%, transparent);
    --calendar--day--in-range--border-color: var(--color--primary);
    /* Today's bar takes the number's color, so it shows on a filled day too. */
    --calendar--day--today--size: 2px;
    --calendar--day--unavailable--color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);

    display: grid;
    /* No wider than its box, whatever the longest month in the select asks for. */
    grid-template-columns: minmax(0, 1fr);
    box-sizing: border-box;
    inline-size: calc(7 * var(--calendar--day--size));
    max-inline-size: 100%;
    color: var(--color--neutral-text);
    font-size: var(--calendar--font-size);
    line-height: 1.25;
  }
  .calendar:has([data-slot="month"] + [data-slot="month"]) {
    inline-size: calc(14 * var(--calendar--day--size) + var(--calendar--gap));
  }

  /* Sizes */
  .calendar[data-size="sm"] {
    --calendar--font-size: 0.8125rem;
    --calendar--control--size: 2rem;
    --calendar--day--size: 2rem;
  }
  .calendar[data-size="lg"] {
    --calendar--font-size: 1rem;
    --calendar--control--size: 2.5rem;
    --calendar--icon--size: 1.25rem;
    --calendar--weekday--font-size: 0.875rem;
    --calendar--weekday--height: 1.75rem;
    --calendar--message--font-size: 0.875rem;
    --calendar--day--size: 3rem;
  }

  /* The header. The buttons sit over the row of titles, at its two ends. With the selects, it's
     a row of its own. */
  .calendar > [data-slot="header"] {
    z-index: 1;
    grid-area: 1 / 1;
    align-self: start;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    pointer-events: none;
  }
  .calendar > [data-slot="header"] > * {
    pointer-events: auto;
  }
  .calendar > [data-slot="header"] > [data-slot="next"] {
    margin-inline-start: auto;
  }
  .calendar > [data-slot="header"] > button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: var(--calendar--control--size);
    block-size: var(--calendar--control--size);
    padding: 0;
    border: 0;
    border-radius: var(--calendar--day--radius);
    background: transparent;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  .calendar > [data-slot="header"] > button[aria-disabled="true"] {
    color: var(--calendar--day--unavailable--color);
    cursor: not-allowed;
  }
  .calendar > [data-slot="header"] > button > svg {
    inline-size: var(--calendar--icon--size);
    block-size: var(--calendar--icon--size);
  }
  .calendar > [data-slot="header"] > button > svg:dir(rtl) {
    scale: -1 1;
  }
  /* With no room for it all, the next button goes on a line below, and no month or year is cut off. */
  .calendar > [data-slot="header"]:has(select) {
    flex-wrap: wrap;
  }
  .calendar > [data-slot="header"] > select {
    box-sizing: border-box;
    flex: 1 1 auto;
    min-inline-size: 0;
    min-block-size: var(--calendar--control--size);
    padding-inline: 0.25rem;
    border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
    border-radius: var(--calendar--day--radius);
    background: Canvas;
    color: inherit;
    font: inherit;
  }

  /* The months, side by side while there's room for both, and stacked when there isn't. */
  .calendar > [data-slot="months"] {
    grid-area: 1 / 1;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7 * var(--calendar--day--size)), 1fr));
    gap: var(--calendar--gap);
  }
  .calendar:has(select) > [data-slot="months"] {
    grid-area: 2 / 1;
    margin-block-start: 0.5rem;
  }
  /* Room for the title, the weekday names and six weeks, the most a month has. So turning to
     another month moves nothing, and neither does the script, which fills in an empty one. */
  .calendar [data-slot="month"] {
    min-inline-size: 0;
    min-block-size: calc(var(--calendar--control--size) + var(--calendar--weekday--height) + 6 * (var(--calendar--day--size) + 2px));
  }
  .calendar [data-slot="title"] {
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: var(--calendar--control--size);
    padding-inline: var(--calendar--control--size);
    font-weight: 600;
    text-align: center;
  }
  /* With one month, the selects say which it is. */
  .calendar:has(select) [data-slot="month"]:only-child {
    min-block-size: calc(var(--calendar--weekday--height) + 6 * (var(--calendar--day--size) + 2px));
  }
  .calendar:has(select) [data-slot="month"]:only-child > [data-slot="title"] {
    display: none;
  }

  /* The grid keeps a table's own layout. With `display: contents` or a grid on its rows, some
     browsers no longer say it's a table. */
  .calendar [data-slot="grid"] {
    inline-size: 100%;
    margin: 0;
    border: 0;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .calendar [data-slot="weekday"] {
    block-size: var(--calendar--weekday--height);
    padding: 0;
    border: 0;
    color: var(--calendar--weekday--color);
    font-size: var(--calendar--weekday--font-size);
    font-weight: 400;
    text-align: center;
  }
  .calendar [data-slot="cell"] {
    /* Between weeks, so two rows of a range don't run into each other. */
    padding: 0;
    padding-block-end: 2px;
    border: 0;
  }

  /* A day. A min-height, so larger text grows it and nothing is cut off. */
  .calendar [data-slot="day"] {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 1.5rem;
    min-block-size: var(--calendar--day--size);
    margin: 0;
    padding: 0;
    border: 0 solid transparent;
    border-radius: var(--calendar--day--radius);
    background: transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    /* No delay or double-tap zoom on a tap. */
    touch-action: manipulation;
  }
  @media (hover: hover) {
    .calendar :is([data-slot="day"], [data-slot="previous"], [data-slot="next"]):hover:not([aria-disabled="true"]) {
      background-color: var(--calendar--day--hover--background);
    }
  }

  /* Today has a bar under its number. */
  .calendar [aria-current="date"] > [data-slot="day"]::after {
    content: "";
    position: absolute;
    inset-block-end: 0.25rem;
    inset-inline: 30%;
    border-block-end: var(--calendar--day--today--size) solid currentColor;
  }

  /* The middle of a range, then its ends and a single picked day, which are filled. */
  .calendar [data-range="middle"] > [data-slot="day"] {
    border-block: 2px solid var(--calendar--day--in-range--border-color);
    border-radius: 0;
    background-color: var(--calendar--day--in-range--background);
  }
  .calendar [aria-selected="true"]:not([data-range="middle"]) > [data-slot="day"],
  .calendar [aria-selected="true"]:not([data-range="middle"]) > [data-slot="day"]:hover {
    background-color: var(--calendar--day--selected--background);
    color: var(--calendar--day--selected--color);
  }
  .calendar [data-range="start"] > [data-slot="day"] {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .calendar [data-range="end"] > [data-slot="day"] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  /* An unavailable day is faded and struck through. A booked one has a dashed frame too. */
  .calendar [data-slot="day"][aria-disabled="true"] {
    text-decoration: line-through;
    cursor: not-allowed;
  }
  .calendar [aria-selected]:not([aria-selected="true"]) > [data-slot="day"][aria-disabled="true"] {
    color: var(--calendar--day--unavailable--color);
  }
  .calendar [data-slot="day"][data-booked]::before {
    content: "";
    position: absolute;
    inset: 0.1875rem;
    border: 1px dashed currentColor;
    border-radius: inherit;
  }

  /* Outside the day and over its neighbors, so the ring shows on a filled day too. */
  .calendar :is([data-slot="day"], [data-slot="header"] > *):focus-visible {
    z-index: 1;
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  .calendar > [data-slot="message"] {
    min-block-size: 1.25em;
    margin-block-start: 0.5rem;
    color: var(--calendar--message--color);
    font-size: var(--calendar--message--font-size);
    overflow-wrap: anywhere;
  }

  /* With a touch screen, or any other coarse pointer, a day is 44px, or as wide as a seventh of
     the room there is. */
  @media (any-pointer: coarse) {
    .calendar:is([data-size="sm"], [data-size="md"]) {
      --calendar--control--size: 2.75rem;
      --calendar--day--size: 2.75rem;
    }
    /* Below 16px, Safari on iOS zooms in when a select takes focus. */
    .calendar > [data-slot="header"] > select {
      font-size: max(1rem, 16px);
    }
  }

  /* Forced colors mode drops every fill, so a picked day takes the system's own pair for one,
     and the band is its two lines. */
  @media (forced-colors: active) {
    .calendar [data-range="middle"] > [data-slot="day"] {
      border-color: Highlight;
    }
    .calendar [aria-selected="true"]:not([data-range="middle"]) > [data-slot="day"],
    .calendar [aria-selected="true"]:not([data-range="middle"]) > [data-slot="day"]:hover {
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
    }
    .calendar [data-slot="day"][aria-disabled="true"],
    .calendar [aria-selected]:not([aria-selected="true"]) > [data-slot="day"][aria-disabled="true"],
    .calendar > [data-slot="header"] > button[aria-disabled="true"] {
      color: GrayText;
    }
    .calendar :is([data-slot="day"], [data-slot="header"] > *):focus-visible {
      outline-color: CanvasText;
    }
  }
}
```

```ts [Calendar.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Calendar from "./Calendar.vue";
import type { DateRange, UnavailableDates } from "./Calendar.vue";
import { firstDayOf, isDate, localToday, monthsOfYear, monthStart, moveMonths, moveYears, yearName, yearsBetween } from "./dates";

type Props = Record<string, unknown>;

const TODAY = "2026-12-21";
const PERSIAN = "fa-IR";
const HEBREW = "he-IL-u-ca-hebrew";

/** A Calendar bound to refs, the way a page binds it, with every change it reports. */
function mount(props: Props = {}, start: { value?: string | DateRange; month?: string } = {}) {
  const value = ref(start.value);
  const month = ref(start.month);
  const given = ref<Props>(props);
  const values: Array<unknown> = [];
  const months: Array<unknown> = [];
  const view = render({
    render: () =>
      h(Calendar, {
        label: "Delivery date",
        today: TODAY,
        ...given.value,
        modelValue: value.value,
        "onUpdate:modelValue": (next: string | DateRange | undefined) => {
          values.push(next);
          value.value = next;
        },
        month: month.value,
        "onUpdate:month": (next: string | undefined) => {
          months.push(next);
          month.value = next;
        },
      }),
  });
  return { ...view, given, month, months, value, values };
}

const button = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const cell = (date: string) => button(date).parentElement!;
const nameOf = (date: string) => button(date).getAttribute("aria-label");
const shownDates = () => [...document.querySelectorAll<HTMLElement>("[data-date]")].map((day) => day.dataset.date);
const titles = () => screen.getAllByRole("grid").map((grid) => grid.getAttribute("aria-label"));
const stops = () => [...document.querySelectorAll<HTMLElement>('[data-date][tabindex="0"]')].map((day) => day.dataset.date);
const message = () => document.querySelector('[data-slot="message"]')!.textContent;
const focusedDate = () => (document.activeElement as HTMLElement).dataset.date;
const press = (date: string) => userEvent.click(button(date));
const previous = () => screen.getByRole("button", { name: "Previous month" });
const next = () => screen.getByRole("button", { name: "Next month" });
const announced = () => [...document.querySelectorAll('[role="status"] > div')].map((node) => node.textContent);

/** Presses keys on a day, then says where focus is. */
async function keys(from: string | undefined, typed: string) {
  if (from) {
    button(from).focus();
  }
  await userEvent.keyboard(typed);
  return focusedDate();
}
// Whether the Calendar takes a key pressed on a day. One it leaves goes on to the page.
const takes = (date: string, key: string, init: KeyboardEventInit = {}) =>
  !button(date).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));

const SUNDAYS: UnavailableDates = { weekdays: [7], reason: "Closed on Sundays" };
const BOOKED: UnavailableDates = { start: "2026-12-12", reason: "Fully booked", booked: true };

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  vi.useRealTimers();
  document.documentElement.removeAttribute("style");
  document.querySelectorAll('[role="status"]').forEach((region) => region.replaceChildren());
});

describe("Calendar", () => {
  describe("roles, names and states", () => {
    it("calendar/group-named: is a group, named by its label or by a heading", () => {
      render({
        render: () => [
          h("h2", { id: "heading" }, "Check-in"),
          h(Calendar, { today: TODAY, "aria-labelledby": "heading" }),
          h(Calendar, { today: TODAY, label: "Delivery date" }),
        ],
      });
      expect(screen.getByRole("group", { name: "Check-in" })).toBeInTheDocument();
      expect(screen.getByRole("group", { name: "Delivery date" })).toBeInTheDocument();
    });

    it("calendar/grid-named: names each grid by its month and year", () => {
      mount({ months: 2 });
      expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
      expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    });

    it("calendar/day-name: says the weekday and the date, then the states, then why it's unavailable", () => {
      mount({ unavailable: [SUNDAYS] }, { value: TODAY });
      expect(nameOf("2026-12-23")).toBe("Wednesday, December 23, 2026");
      expect(nameOf(TODAY)).toBe("Monday, December 21, 2026, today, selected");
      expect(nameOf("2026-12-20")).toBe("Sunday, December 20, 2026. Closed on Sundays");
      expect(within(cell(TODAY)).getByRole("button", { name: /^Monday, December 21/ })).toHaveTextContent(/^21$/);
    });

    it("calendar/day-name: says a day's place in a range", () => {
      mount({ range: true }, { value: { start: "2026-12-08", end: "2026-12-10" } });
      expect(["2026-12-08", "2026-12-09", "2026-12-10"].map(nameOf)).toEqual([
        "Tuesday, December 8, 2026, start of range",
        "Wednesday, December 9, 2026, in range",
        "Thursday, December 10, 2026, end of range",
      ]);
    });

    it("calendar/weekdays-hidden: hides the weekday row, which every day's name has", () => {
      mount();
      const row = document.querySelector("thead")!;
      expect(row).toHaveAttribute("aria-hidden", "true");
      expect(row.textContent).toBe("SunMonTueWedThuFriSat");
      expect(screen.queryByRole("columnheader")).toBeNull();
    });

    it("calendar/selected-state: gives every day's cell aria-selected, and a range's grid aria-multiselectable", () => {
      const { unmount } = mount({}, { value: "2026-12-23" });
      expect(document.querySelectorAll("td[aria-selected]")).toHaveLength(31);
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
      expect(cell("2026-12-23")).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("grid")).not.toHaveAttribute("aria-multiselectable");
      unmount();
      mount({ range: true }, { value: { start: "2026-12-23", end: "2026-12-25" } });
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(3);
      expect(screen.getByRole("grid")).toHaveAttribute("aria-multiselectable", "true");
    });

    it("calendar/today-state: marks today's cell alone with aria-current", () => {
      mount();
      expect([...document.querySelectorAll("[aria-current]")]).toEqual([cell(TODAY)]);
      expect(cell(TODAY)).toHaveAttribute("aria-current", "date");
    });

    it("calendar/data-attributes: puts the state in attributes", async () => {
      mount({ range: true, months: 1, unavailable: [BOOKED] }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      const root = screen.getByRole("group");
      expect(root).toHaveAttribute("data-size", "md");
      expect(root).toHaveAttribute("data-range", "");
      expect(root).not.toHaveAttribute("data-picking");
      expect(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].map((date) => cell(date).dataset.range)).toEqual(["start", "middle", "end", undefined]);
      expect(button("2026-12-12")).toHaveAttribute("data-booked", "");
      await press("2026-12-05");
      expect(root).toHaveAttribute("data-picking", "");
      expect(cell("2026-12-05")).toHaveAttribute("data-range", "single");
      const slots = [...root.querySelectorAll<HTMLElement>("[data-slot]")].map((part) => part.dataset.slot);
      expect([...new Set(slots)]).toEqual(["header", "previous", "next", "months", "month", "title", "grid", "weekday", "cell", "day", "message"]);
    });

    it("calendar/deterministic-dom: renders the same markup from the same props, and a pick changes no element", async () => {
      const props = { label: "Delivery date", today: TODAY, modelValue: "2026-12-23" };
      const [one, other] = await Promise.all([1, 2].map(() => renderToString(createSSRApp(Calendar, props))));
      expect(one).toBe(other);
      expect(one).not.toMatch(/ id=/);

      mount({}, { value: "2026-12-23" });
      const before = [...document.querySelectorAll(".calendar *")];
      await press("2026-12-09");
      const after = [...document.querySelectorAll(".calendar *")];
      expect(after).toHaveLength(before.length);
      expect(after.every((element, index) => element === before[index])).toBe(true);
    });
  });

  describe("days", () => {
    it("calendar/days-once: leaves the cells outside the month blank, so no date shows twice", () => {
      mount({ months: 2 });
      const dates = shownDates();
      expect(dates).toHaveLength(31 + 31);
      expect(new Set(dates).size).toBe(dates.length);
      expect(document.querySelectorAll("td:empty:not([aria-selected])").length).toBeGreaterThan(0);
    });

    it("calendar/first-day: starts the week on the locale's day, or on firstDay", () => {
      const heads = (props: Props) => {
        const { unmount } = mount(props);
        const week = [...document.querySelectorAll("th")].map((head) => head.textContent);
        // The first full week, to check the days line up under their names.
        const first = document.querySelectorAll("tbody tr")[1]!.querySelector<HTMLElement>("[data-date]")!.dataset.date;
        unmount();
        return [week[0], first];
      };
      expect(heads({ locale: "en-US" })).toEqual(["Sun", "2026-12-06"]);
      expect(heads({ locale: "de-DE" })).toEqual(["Mo", "2026-12-07"]);
      expect(heads({ locale: "ar-EG" })).toEqual(["س", "2026-12-05"]);
      expect(heads({ locale: "en-US", firstDay: 1 })).toEqual(["Mon", "2026-12-07"]);
      expect([firstDayOf("dv-MV"), firstDayOf("en-US-u-ca-buddhist-fw-wed"), firstDayOf("pt")]).toEqual([5, 3, 7]);
    });

    it("calendar/first-day: is the same on the server, whatever its Intl.Locale has", async () => {
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", today: TODAY, locale: "en-GB" }));
      expect(html).toMatch(/<th[^>]*>Mon<\/th>/);
      const weekInfo = Object.getOwnPropertyDescriptor(Intl.Locale.prototype, "getWeekInfo");
      Reflect.deleteProperty(Intl.Locale.prototype, "getWeekInfo");
      const without = await renderToString(createSSRApp(Calendar, { label: "Date", today: TODAY, locale: "en-GB" }));
      if (weekInfo) {
        Object.defineProperty(Intl.Locale.prototype, "getWeekInfo", weekInfo);
      }
      expect(without).toBe(html);
    });

    it("calendar/locale-text: takes names, order, digits and months from the locale", () => {
      const { unmount } = mount({ locale: "de-DE" });
      expect(titles()).toEqual(["Dezember 2026"]);
      expect(nameOf("2026-12-23")).toBe("Mittwoch, 23. Dezember 2026");
      unmount();
      mount({ locale: PERSIAN });
      expect(titles()).toEqual(["۱۴۰۵ آذر"]);
      expect(shownDates().at(0)).toBe("2026-11-22");
      expect(shownDates()).toHaveLength(30);
      expect(button("2026-11-22")).toHaveTextContent("۱");
    });

    it("calendar/locale-text: finds the months of eight calendar systems", () => {
      const starts = {
        "en-US": "2026-12-01",
        "th-TH": "2026-12-01",
        "ja-JP-u-ca-japanese": "2026-12-01",
        [PERSIAN]: "2026-12-22",
        "ar-SA-u-ca-islamic-umalqura": "2026-12-10",
        [HEBREW]: "2026-12-11",
        "en-u-ca-ethiopic": "2026-12-10",
        "hi-u-ca-indian": "2026-12-22",
      };
      expect(Object.keys(starts).map((locale) => monthStart("2026-12-23", locale))).toEqual(Object.values(starts));
    });

    it("calendar/language: marks its language on the root, and takes its words from labels", () => {
      mount({ locale: "de-DE", labels: { previous: "Voriger Monat", today: "heute", unavailable: "Nicht verfügbar" }, max: "2026-12-24" });
      expect(screen.getByRole("group")).toHaveAttribute("lang", "de-DE");
      expect(screen.getByRole("button", { name: "Voriger Monat" })).toBeInTheDocument();
      expect(nameOf(TODAY)).toBe("Montag, 21. Dezember 2026, heute");
      expect(nameOf("2026-12-25")).toBe("Freitag, 25. Dezember 2026. Nicht verfügbar");
      // One that's left out keeps its default.
      expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
    });
  });

  describe("time zones", () => {
    it.runIf(process.env.TZ)("runs in the time zone TZ names", () => {
      expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(process.env.TZ);
    });

    it("calendar/same-date: picks the date people pressed, whatever the time zone", async () => {
      const { values } = mount();
      await press("2026-12-09");
      expect(values).toEqual(["2026-12-09"]);
      expect(nameOf("2026-12-09")).toBe("Wednesday, December 9, 2026, selected");
    });

    it("calendar/browser-today: marks no day on the server, and the browser's own once it runs", async () => {
      // Half past midnight and 23:30 on the last day of the year, on the clock of whoever runs this.
      // In UTC it's the day before for people in the east, and the day after for people in the west.
      vi.useFakeTimers({ now: new Date(2026, 11, 31, 0, 30), toFake: ["Date"] });
      expect(localToday()).toBe("2026-12-31");
      vi.setSystemTime(new Date(2026, 11, 31, 23, 30));
      expect(localToday()).toBe("2026-12-31");
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", month: "2026-12-01" }));
      expect(html).not.toContain("aria-current");
      mount({ today: undefined }, { month: "2026-12-01" });
      await nextTick();
      expect(cell("2026-12-31")).toHaveAttribute("aria-current", "date");
    });

    it("calendar/browser-today: sends the room for its months when the server has none to show", async () => {
      vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30), toFake: ["Date"] });
      const html = await renderToString(createSSRApp(Calendar, { label: "Date", months: 2 }));
      expect(html.match(/data-slot="month"/g)).toHaveLength(2);
      expect(html).not.toContain("data-date");
      mount({ today: undefined });
      await nextTick();
      expect(titles()).toEqual(["December 2026"]);
    });
  });

  describe("keyboard", () => {
    it("calendar/one-tab-stop: stops once in the days, on the picked one, or on today, or on the first people can reach", async () => {
      const stopFor = (props: Props, start?: Parameters<typeof mount>[1]) => {
        const { unmount } = mount(props, start);
        const found = stops();
        unmount();
        return found;
      };
      expect(stopFor({}, { value: "2026-12-23" })).toEqual(["2026-12-23"]);
      expect(stopFor({ range: true }, { value: { start: "2026-11-23", end: "2026-12-05" }, month: "2026-12-01" })).toEqual(["2026-12-05"]);
      expect(stopFor({})).toEqual([TODAY]);
      expect(stopFor({ min: "2026-12-24" })).toEqual(["2026-12-24"]);
      expect(stopFor({}, { month: "2027-03-15" })).toEqual(["2027-03-01"]);

      mount({}, { value: "2026-12-23" });
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
      expect(focusedDate()).toBe("2026-12-23");
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it("calendar/one-tab-stop: keeps one on a value before min or after max", () => {
      for (const limits of [{ min: "2027-02-01" }, { max: "2026-10-31" }]) {
        const { unmount } = mount(limits, { value: "2026-12-23" });
        expect(stops()).toEqual(["2026-12-23"]);
        unmount();
      }
      mount({ max: "2026-10-31" }, { month: "2026-12-01" });
      expect(stops()).toEqual(["2026-12-01"]);
    });

    it("calendar/one-tab-stop: follows focus, and goes back to the value once focus leaves", async () => {
      mount({}, { value: "2026-12-23" });
      await keys("2026-12-23", "{ArrowRight}");
      expect(stops()).toEqual(["2026-12-24"]);
      await userEvent.tab();
      expect(stops()).toEqual(["2026-12-23"]);
    });

    it("calendar/arrow-keys: moves by a day and by a week", async () => {
      mount();
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-15");
      expect(await keys("2026-12-16", "{ArrowDown}")).toBe("2026-12-23");
      expect(await keys("2026-12-16", "{ArrowUp}")).toBe("2026-12-09");
    });

    it("calendar/arrows-follow-direction: goes to the day on that side, right to left too", async () => {
      const { unmount } = mount({ locale: "en-US" });
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-15");
      unmount();
      document.documentElement.style.direction = "rtl";
      mount({ locale: "ar-EG" });
      expect(await keys("2026-12-16", "{ArrowLeft}")).toBe("2026-12-17");
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-15");
      // The week starts on Saturday in Egypt.
      expect(await keys("2026-12-16", "{Home}")).toBe("2026-12-12");
    });

    it("calendar/home-end: goes to the first and the last day of the week", async () => {
      mount();
      expect(await keys("2026-12-16", "{Home}")).toBe("2026-12-13");
      expect(await keys("2026-12-16", "{End}")).toBe("2026-12-19");
      expect(await keys("2026-12-01", "{Home}")).toBe("2026-11-29");
    });

    it("calendar/page-keys: moves a month, and a year with Shift, to the same day or the month's last", async () => {
      mount({}, { month: "2027-01-01" });
      expect(await keys("2027-01-31", "{PageDown}")).toBe("2027-02-28");
      expect(await keys(undefined, "{PageUp}")).toBe("2027-01-28");
      expect(await keys(undefined, "{Shift>}{PageDown}{/Shift}")).toBe("2028-01-28");
      expect(await keys(undefined, "{Shift>}{PageUp}{/Shift}")).toBe("2027-01-28");
      expect(moveYears("2028-02-29", 1, "en-US")).toBe("2029-02-28");
      expect(moveMonths("2026-12-23", -10, "en-US")).toBe("2026-02-23");
    });

    it("calendar/page-keys: keeps the month's name across a leap month", () => {
      // 1 Nisan 5787, 5788 and 5786. 5787 has two months of Adar.
      expect(moveYears("2027-04-08", 1, HEBREW)).toBe("2028-03-28");
      expect(moveYears("2027-04-08", -1, HEBREW)).toBe("2026-03-19");
    });

    it("calendar/page-keys: goes from Adar to Adar II, and from either Adar to Adar", () => {
      // 10 Adar 5786, 10 Adar I and 10 Adar II 5787, and 10 Adar 5788.
      expect(moveYears("2026-02-27", 1, HEBREW)).toBe("2027-03-19");
      expect(moveYears("2027-02-17", 1, HEBREW)).toBe("2028-03-08");
      expect(moveYears("2027-03-19", 1, HEBREW)).toBe("2028-03-08");
      expect(moveYears("2028-03-08", -1, HEBREW)).toBe("2027-03-19");
      expect(moveYears("2027-02-17", -1, HEBREW)).toBe("2026-02-27");
      expect(moveYears("2027-03-19", -1, HEBREW)).toBe("2026-02-27");
    });

    it("calendar/crosses-months: turns to the new day, no further than it takes, with focus on it", async () => {
      const { months } = mount({ months: 2 });
      expect(await keys("2026-12-31", "{ArrowRight}")).toBe("2027-01-01");
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      expect(await keys("2027-01-31", "{ArrowRight}")).toBe("2027-02-01");
      expect(titles()).toEqual(["January 2027", "February 2027"]);
      expect(await keys("2027-01-01", "{ArrowLeft}")).toBe("2026-12-31");
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      expect(months).toEqual(["2027-01-01", "2026-12-01"]);
      expect(stops()).toEqual(["2026-12-31"]);
    });

    it("calendar/limits: stops keys and buttons at min and max, and keeps focus on the button", async () => {
      const { months } = mount({ min: "2026-12-10", max: "2027-01-05" });
      expect(await keys("2026-12-11", "{PageUp}")).toBe("2026-12-10");
      expect(await keys(undefined, "{ArrowLeft}")).toBe("2026-12-10");
      expect(previous()).toHaveAttribute("aria-disabled", "true");
      await userEvent.click(previous());
      expect(titles()).toEqual(["December 2026"]);
      await userEvent.click(next());
      expect(next()).toHaveAttribute("aria-disabled", "true");
      expect(next()).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(months).toEqual(["2027-01-01"]);
      expect(await keys("2027-01-04", "{PageDown}")).toBe("2027-01-05");
    });

    it("calendar/limits: goes to the limit from a value past it", async () => {
      const { unmount } = mount({ min: "2027-02-01" }, { value: "2026-12-23" });
      expect(await keys("2026-12-23", "{ArrowRight}")).toBe("2027-02-01");
      unmount();
      mount({ max: "2026-10-31" }, { value: "2026-12-23" });
      expect(await keys("2026-12-23", "{ArrowLeft}")).toBe("2026-10-31");
    });

    it("calendar/modifier-keys: leaves keys with a modifier, and Escape, to the page", () => {
      mount();
      expect(takes("2026-12-16", "ArrowLeft")).toBe(true);
      expect(takes("2026-12-16", "ArrowLeft", { altKey: true })).toBe(false);
      expect(takes("2026-12-16", "ArrowLeft", { metaKey: true })).toBe(false);
      expect(takes("2026-12-16", "Home", { ctrlKey: true })).toBe(false);
      expect(takes("2026-12-16", "ArrowLeft", { shiftKey: true })).toBe(false);
      expect(takes("2026-12-16", "Escape")).toBe(false);
      expect(takes("2026-12-16", "a")).toBe(false);
    });
  });

  describe("picking a date", () => {
    it("calendar/keeps-focus: leaves focus on the picked day, and on the button that turned the month", async () => {
      mount();
      await press("2026-12-09");
      expect(button("2026-12-09")).toHaveFocus();
      await userEvent.click(next());
      expect(next()).toHaveFocus();
    });

    it("calendar/keeps-focus: focuses a pressed day in a browser that doesn't, like Safari", async () => {
      mount();
      await fireEvent.click(button("2026-12-09"));
      expect(button("2026-12-09")).toHaveFocus();
    });

    it.each([
      ["a date", 1, false],
      ["a date", 2, false],
      ["a range", 1, true],
      ["a range", 2, true],
    ])("calendar/steady-months: picking %s in the last of %i shown turns nothing", async (_, months, range) => {
      const { months: turned } = mount({ months, range });
      const [first, second] = months === 1 ? ["2026-12-14", "2026-12-16"] : ["2027-01-13", "2027-01-15"];
      const before = titles();
      const kept = [button(first), button(second)];
      await press(first);
      await press(second);
      expect(titles()).toEqual(before);
      expect([button(first), button(second)]).toEqual(kept);
      expect(kept[1]).toHaveFocus();
      expect(turned).toEqual([]);
    });

    it("calendar/steady-months: turns for a value from the app with neither end in sight, and for month", async () => {
      const { month, value } = mount({ range: true, months: 2 });
      value.value = { start: "2026-11-20", end: "2026-12-02" };
      await nextTick();
      expect(titles()).toEqual(["December 2026", "January 2027"]);
      value.value = { start: "2027-06-10", end: "2027-06-12" };
      await nextTick();
      expect(titles()).toEqual(["June 2027", "July 2027"]);
      value.value = undefined;
      await nextTick();
      expect(titles()).toEqual(["June 2027", "July 2027"]);
      month.value = "2030-03-15";
      await nextTick();
      expect(titles()).toEqual(["March 2030", "April 2030"]);
    });

    it("calendar/controllable: reports each change of value and month once, bound or not", async () => {
      const { months, value, values } = mount();
      await press("2026-12-09");
      await press("2026-12-09");
      expect(values).toEqual(["2026-12-09"]);
      await userEvent.click(next());
      expect(months).toEqual(["2027-01-01"]);
      value.value = "2027-01-05";
      await nextTick();
      expect(cell("2027-01-05")).toHaveAttribute("aria-selected", "true");
      expect(values).toHaveLength(1);
    });

    it("calendar/controllable: keeps its own value and month when nothing is bound", async () => {
      render(Calendar, { props: { label: "Date", today: TODAY } });
      await press("2026-12-09");
      expect(cell("2026-12-09")).toHaveAttribute("aria-selected", "true");
      await userEvent.click(next());
      expect(titles()).toEqual(["January 2027"]);
    });

    it("calendar/controllable: drops a half-picked day for a value the app sets, like a preset", async () => {
      const { value, values } = mount({ range: true });
      await press("2026-12-02");
      value.value = { start: "2026-12-14", end: "2026-12-20" };
      await nextTick();
      expect(screen.getByRole("group")).not.toHaveAttribute("data-picking");
      expect(cell("2026-12-02")).toHaveAttribute("aria-selected", "false");
      expect(cell("2026-12-14")).toHaveAttribute("data-range", "start");
      // The next press starts a range. It doesn't finish one from the 2nd.
      await press("2026-12-22");
      expect(values).toEqual([]);
      expect(nameOf("2026-12-22")).toContain("start of range");
    });

    it("calendar/controllable: keeps a half-picked day when the app renders the same value again", async () => {
      const { given, value } = mount({ range: true }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-09");
      value.value = { start: "2026-12-01", end: "2026-12-03" };
      given.value = { range: true, size: "lg" };
      await nextTick();
      expect(cell("2026-12-09")).toHaveAttribute("data-range", "single");
    });

    it("calendar/announces-pick: announces the date, and a range without what its ends share", async () => {
      const { unmount } = mount();
      await press("2026-12-09");
      expect(announced().at(-1)).toBe("Wednesday, December 9, 2026, selected");
      unmount();
      mount({ range: true });
      await press("2026-12-09");
      await press("2026-12-11");
      expect(announced().at(-1)).toMatch(/^December 9\s–\s11, 2026, selected$/u);
    });

    it("calendar/announces-month: announces a month from a button or a select, and not from a key", async () => {
      mount({ caption: "select", months: 2 });
      await userEvent.click(next());
      expect(announced()).toEqual(["January 2027, February 2027"]);
      await fireEvent.update(screen.getByRole("combobox", { name: "Year" }), "2030-01-01");
      expect(announced().at(-1)).toBe("January 2030, February 2030");
      const count = announced().length;
      expect(await keys("2030-01-01", "{PageUp}")).toBe("2029-12-01");
      expect(announced()).toHaveLength(count);
    });

    it("readonly: people can look and turn the months, and pick nothing", async () => {
      const { values } = mount({ readonly: true }, { value: "2026-12-23" });
      expect(screen.getByRole("grid")).toHaveAttribute("aria-readonly", "true");
      await press("2026-12-09");
      expect(values).toEqual([]);
      expect(await keys("2026-12-09", "{ArrowRight}")).toBe("2026-12-10");
      await userEvent.click(next());
      expect(titles()).toEqual(["January 2027"]);
    });

    it("disabled: nothing picks or turns, and every part says so", async () => {
      const { months, values } = mount({ disabled: true, caption: "select" });
      expect(screen.getByRole("group")).toHaveAttribute("aria-disabled", "true");
      expect(screen.getByRole("combobox", { name: "Month" })).toBeDisabled();
      await press("2026-12-09");
      await userEvent.click(next());
      expect([...months, ...values]).toEqual([]);
      expect(button("2026-12-09")).toHaveAttribute("aria-disabled", "true");
    });

    it("disabled: the keys go to the days shown, and turn nothing", async () => {
      const { months } = mount({ disabled: true });
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      for (const [date, key] of [
        ["2026-12-31", "{ArrowRight}"],
        ["2026-12-01", "{ArrowLeft}"],
        ["2026-12-16", "{PageDown}"],
        ["2026-12-16", "{Shift>}{PageUp}{/Shift}"],
      ] as const) {
        expect(await keys(date, key)).toBe(date);
        expect([titles(), months]).toEqual([["December 2026"], []]);
      }
    });
  });

  describe("unavailable days", () => {
    it("calendar/unavailable-reachable: goes to one with the keys", async () => {
      mount({ unavailable: [BOOKED] });
      expect(await keys("2026-12-11", "{ArrowRight}")).toBe("2026-12-12");
      expect(await keys(undefined, "{ArrowRight}")).toBe("2026-12-13");
    });

    it("calendar/unavailable-inert: has aria-disabled, and a press picks nothing", async () => {
      const { values } = mount({ unavailable: [BOOKED], min: "2026-12-05" });
      for (const date of ["2026-12-12", "2026-12-04"]) {
        expect(button(date)).toHaveAttribute("aria-disabled", "true");
        expect(button(date)).not.toHaveAttribute("disabled");
        await press(date);
      }
      await keys("2026-12-12", "{Enter}");
      expect(values).toEqual([]);
      expect(button("2026-12-05")).not.toHaveAttribute("aria-disabled");
    });

    it("calendar/unavailable-reason: says why in its name, and under the days once it has focus", async () => {
      mount({ unavailable: [BOOKED, SUNDAYS] });
      expect(nameOf("2026-12-12")).toBe("Saturday, December 12, 2026. Fully booked");
      expect(message()).toBe("");
      await keys("2026-12-11", "{ArrowRight}");
      expect(message()).toBe("Fully booked");
      await press("2026-12-13");
      expect(message()).toBe("Closed on Sundays");
      expect(announced().at(-1)).toBe("Closed on Sundays");
      await keys("2026-12-13", "{ArrowRight}");
      expect(message()).toBe("");
    });

    it("takes a day, a span, an open end and weekdays", () => {
      mount({
        unavailable: [
          { end: "2026-12-02", reason: "Past" },
          { start: "2026-12-10", end: "2026-12-11", reason: "Holiday" },
          { start: "2026-12-14", end: "2026-12-31", weekdays: [1], reason: "Closed on Mondays" },
        ],
      });
      const closed = [...document.querySelectorAll<HTMLElement>('[data-date][aria-disabled="true"]')].map((day) => day.dataset.date!.slice(-2));
      expect(closed).toEqual(["01", "02", "10", "11", "14", "21", "28"]);
    });
  });

  describe("picking a range", () => {
    it.each([
      ["2026-12-16", "2026-12-18"],
      ["2026-12-18", "2026-12-16"],
    ])("calendar/range-presses: picks one from %s to %s, in either order", async (one, other) => {
      const { values } = mount({ range: true });
      await press(one);
      await press(other);
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-18" }]);
    });

    it("calendar/range-presses: picks one day with two presses on it", async () => {
      const { values } = mount({ range: true });
      await press("2026-12-16");
      await press("2026-12-16");
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-16" }]);
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, selected");
    });

    it("calendar/range-presses: picks one over months people turned to in between", async () => {
      const { values } = mount({ range: true });
      await press("2026-12-28");
      await userEvent.click(next());
      expect(message()).toBe("Pick an end date");
      await press("2027-01-03");
      expect(values).toEqual([{ start: "2026-12-28", end: "2027-01-03" }]);
      expect(titles()).toEqual(["January 2027"]);
    });

    it("calendar/range-hint: shows and announces that the first press wants an end date", async () => {
      mount({ range: true });
      await press("2026-12-16");
      expect(message()).toBe("Pick an end date");
      expect(announced().at(-1)).toBe("Wednesday, December 16, 2026, start of range. Pick an end date");
      await press("2026-12-18");
      expect(message()).toBe("");
    });

    it("calendar/range-keeps-value: changes the value once, with both ends", async () => {
      const { value, values } = mount({ range: true }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-16");
      expect(value.value).toEqual({ start: "2026-12-01", end: "2026-12-03" });
      expect(values).toHaveLength(0);
      await press("2026-12-18");
      expect(values).toHaveLength(1);
    });

    it("calendar/range-restart: starts a new one after a full range, and past an unavailable day", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED] }, { value: { start: "2026-12-01", end: "2026-12-03" } });
      await press("2026-12-10");
      expect(cell("2026-12-02")).toHaveAttribute("aria-selected", "false");
      expect(cell("2026-12-10")).toHaveAttribute("data-range", "single");
      await press("2026-12-16");
      expect(cell("2026-12-10")).toHaveAttribute("aria-selected", "false");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026, start of range");
      expect(values).toEqual([]);
      await press("2026-12-18");
      expect(values).toEqual([{ start: "2026-12-16", end: "2026-12-18" }]);
    });

    it("calendar/range-gap: runs over no unavailable day, and says that a day past one starts a new range", async () => {
      mount({ range: true, unavailable: [BOOKED] });
      await press("2026-12-10");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026. Starts a new range");
      expect(button("2026-12-16")).not.toHaveAttribute("aria-disabled");
      expect(nameOf("2026-12-11")).toBe("Friday, December 11, 2026");
      expect(await keys("2026-12-16", "{ArrowRight}")).toBe("2026-12-17");
      expect(message()).toBe("Starts a new range");
    });

    it("calendar/range-gap: runs over one with acrossUnavailable, and still never ends on one", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED], acrossUnavailable: true });
      await press("2026-12-10");
      expect(nameOf("2026-12-16")).toBe("Wednesday, December 16, 2026");
      await press("2026-12-12");
      expect(values).toEqual([]);
      await press("2026-12-16");
      expect(values).toEqual([{ start: "2026-12-10", end: "2026-12-16" }]);
    });

    it("calendar/range-preview: shows the range up to the focus or the pointer between the presses", async () => {
      const { values } = mount({ range: true, unavailable: [BOOKED] });
      const places = () => ["2026-12-08", "2026-12-09", "2026-12-10"].map((date) => cell(date).dataset.range);
      await press("2026-12-10");
      await keys("2026-12-10", "{ArrowLeft}{ArrowLeft}");
      expect(places()).toEqual(["start", "middle", "end"]);
      await userEvent.hover(button("2026-12-09"));
      expect(places()).toEqual([undefined, "start", "end"]);
      // It would run over a booked day, so there's no range to show.
      await userEvent.hover(button("2026-12-16"));
      expect(places()).toEqual([undefined, undefined, "single"]);
      expect(values).toEqual([]);
    });
  });

  describe("the selects", () => {
    it("lists the months of the year shown, and the years between the limits", async () => {
      const { months } = mount({ caption: "select", min: "2020-05-10", max: "2030-03-05" });
      const [monthSelect, yearSelect] = screen.getAllByRole<HTMLSelectElement>("combobox");
      expect(monthSelect!.selectedOptions[0]).toHaveTextContent("December");
      expect(within(yearSelect!).getAllByRole("option").map((option) => option.textContent)).toEqual(Array.from({ length: 11 }, (_, index) => String(2020 + index)));
      await fireEvent.update(monthSelect!, "2026-03-01");
      expect(titles()).toEqual(["March 2026"]);
      // December 2030 is past max, so it goes to the last month there is.
      await fireEvent.update(monthSelect!, "2026-12-01");
      await fireEvent.update(yearSelect!, "2030-01-01");
      expect(titles()).toEqual(["March 2030"]);
      expect(monthSelect!.value).toBe("2030-03-01");
      expect(yearSelect!.value).toBe("2030-01-01");
      expect(within(monthSelect!).getByRole("option", { name: "April" })).toBeDisabled();
      expect(months).toEqual(["2026-03-01", "2026-12-01", "2030-03-01"]);
    });

    it("counts the locale's own months and years", () => {
      expect(monthsOfYear("2027-03-20", HEBREW)).toHaveLength(13);
      expect(monthsOfYear("2027-12-20", HEBREW)).toHaveLength(12);
      expect(monthsOfYear("2026-12-23", PERSIAN)[0]).toBe("2026-03-21");
      expect(yearsBetween("2018-06-01", "2020-06-01", "en-US")).toEqual(["2018-01-01", "2019-01-01", "2020-01-01"]);
      // Reiwa started in May 2019, partway through a year.
      const japanese = "ja-JP-u-ca-japanese";
      expect(yearsBetween("2018-06-01", "2020-06-01", japanese).map((start) => yearName(start, japanese))).toEqual(["平成30年", "平成31年", "令和元年", "令和2年"]);
    });

    it("keeps the year of a value past the limits in the list", () => {
      mount({ caption: "select", max: "2026-12-31" }, { value: "2029-05-05" });
      expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Year" }).value).toBe("2029-01-01");
    });
  });

  describe("dates and the root", () => {
    it("calendar/iso-dates: takes and reports dates as YYYY-MM-DD, and knows a real one", async () => {
      const { months, values } = mount({ range: true });
      await press("2026-12-09");
      await press("2026-12-11");
      await userEvent.click(next());
      expect(values).toEqual([{ start: "2026-12-09", end: "2026-12-11" }]);
      expect(months).toEqual(["2027-01-01"]);
      expect(["2028-02-29", "2027-02-29", "2026-1-5", "2026-12-23T00:00:00Z", "", undefined, 20_261_223].map(isDate)).toEqual([true, false, false, false, false, false, false]);
    });

    it("calendar/root-attributes: puts attributes, classes and listeners on the root", async () => {
      const onClick = vi.fn<() => void>();
      render(Calendar, { props: { label: "Date", today: TODAY }, attrs: { id: "delivery", class: "wide", dir: "rtl", "data-testid": "root", onClick } });
      const root = screen.getByTestId("root");
      expect(root).toBe(screen.getByRole("group", { name: "Date" }));
      expect(root).toHaveClass("calendar", "wide");
      expect(root).toHaveAttribute("id", "delivery");
      expect(root).toHaveAttribute("dir", "rtl");
      await press("2026-12-09");
      expect(onClick).toHaveBeenCalledOnce();
    });

    it("fills the previous and next slots, for icons of your own", () => {
      render(Calendar, { props: { label: "Date", today: TODAY }, slots: { previous: "<i>back</i>", next: "<i>on</i>" } });
      expect(previous()).toHaveTextContent("back");
      expect(next()).toHaveTextContent("on");
    });
  });

  describe("development warnings", () => {
    const warnings = () => warn.mock.calls.map(([text]) => String(text));

    it("calendar/dev-warnings: warns about a missing name, a bad date, limits that cross and a value of the wrong shape", () => {
      const warnsAbout = (props: Props, start?: Parameters<typeof mount>[1]) => {
        warn.mockClear();
        mount(props, start).unmount();
        return warnings().join("\n");
      };
      expect(warnsAbout({ label: undefined })).toContain("has no name");
      expect(warnsAbout({ min: "2026-02-30" })).toContain('can\'t read min="2026-02-30"');
      expect(warnsAbout({}, { month: "12/2026" })).toContain('can\'t read month="12/2026"');
      expect(warnsAbout({ min: "2027-01-01", max: "2026-01-01" })).toContain("after its max");
      expect(warnsAbout({ unavailable: [{ start: "soon", reason: "Closed" }] })).toContain("left out an entry of unavailable");
      expect(warnsAbout({}, { value: "tomorrow" })).toContain("can't read its value");
      expect(warnsAbout({ range: true }, { value: "2026-12-23" })).toContain("{ start, end }");
      expect(warnsAbout({ range: true }, { value: { start: "2026-12-23", end: "2026-12-01" } })).toContain("start the earlier date");
    });

    it("calendar/dev-warnings: stays quiet when it's used as the page shows", async () => {
      mount({ range: true, months: 2, caption: "select", min: "2026-01-01", max: "2027-12-31", unavailable: [SUNDAYS] }, { value: { start: "2026-12-01", end: "2026-12-03" }, month: "2026-12-01" });
      await press("2026-12-09");
      expect(warnings()).toEqual([]);
    });

    it("treats a date it can't read as none, and still shows a month", () => {
      mount({ min: "soon", unavailable: [{ start: "soon", reason: "Closed" }] }, { value: "2026-13-01", month: "nope" });
      expect(titles()).toEqual(["December 2026"]);
      expect(document.querySelector('[aria-selected="true"], [data-date][aria-disabled]')).toBeNull();
    });

    it("stays within the years it can write", async () => {
      const { unmount } = mount({ months: 2 }, { value: "9999-12-31" });
      expect(titles()).toEqual(["December 9899", "January 9900"]);
      expect(next()).toHaveAttribute("aria-disabled", "true");
      unmount();
      mount({ min: "0001-01-01", max: "9999-12-31" }, { month: "0001-01-01" });
      expect(titles()).toEqual(["January 101"]);
      expect(await keys("0101-01-01", "{Shift>}{PageUp}{/Shift}")).toBe("0101-01-01");
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for the `grid` role on a native table, focus on the button in a cell, `aria-selected`, `aria-multiselectable`, `aria-current` and `aria-disabled`. Behind `calendar/grid-role`, `calendar/selected-state`, `calendar/today-state` and `calendar/unavailable-inert`
- [WAI-ARIA Authoring Practices: Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/), for the keys, the tab stop and a grid named by its month. Behind `calendar/one-tab-stop`, `calendar/arrow-keys`, `calendar/home-end`, `calendar/page-keys` and `calendar/grid-named`. It puts focus on the cell, and we put it on the button
- [WAI-ARIA Authoring Practices: Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), for every day taking focus. Behind `calendar/unavailable-reachable`
- [HTML Standard: dates](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html), for the format of a date. Behind `calendar/iso-dates`
- [Temporal: PlainDate](https://tc39.es/proposal-temporal/docs/plaindate.html) and [MDN: Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date), for why a date isn't a moment. Behind `calendar/same-date`
- [Unicode CLDR: dates](https://unicode.org/reports/tr35/tr35-dates.html), for the first day of the week in each region, and [MDN's browser compatibility data](https://unpkg.com/@mdn/browser-compat-data/data.json), for which browsers have `getWeekInfo()` and `Temporal`. Behind `calendar/first-day`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [React Aria: Calendar](https://react-aria.adobe.com/Calendar) and [Date and Time Pickers for All](https://react-aria.adobe.com/blog/date-and-time-pickers-for-all), with its source for [a day](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/calendar/useCalendarCell.ts), [the grid](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/calendar/useCalendarGrid.ts) and [the announcements](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/calendar/useCalendarBase.ts), for a day's name, the hidden weekday row, ranges that stop at unavailable days and what to announce. Behind `calendar/day-name`, `calendar/weekdays-hidden`, `calendar/range-gap` and `calendar/announces-month`. It blocks the days past an unavailable one, and we start a new range there
- [USWDS: Date picker](https://designsystem.digital.gov/components/date-picker/) and [its fix for weekday names](https://github.com/uswds/uswds/pull/6758), for typing a date people know and for what a phone's screen reader said. Behind `calendar/right-component` and `calendar/weekdays-hidden`
- [GOV.UK Design System: Date input](https://design-system.service.gov.uk/components/date-input/), for typing a date people know. Behind `calendar/right-component`
- [Nielsen Norman Group: Date-Input Form Fields](https://www.nngroup.com/articles/date-input/), for dates less than a year away and two months for a range. Behind `calendar/right-component` and `calendar/year-jump`
- [Cally: Calendar Range](https://wicky.nillia.ms/cally/components/calendar-range/), for keeping a half-picked day apart from the value. Behind `calendar/range-keeps-value`
- [React DayPicker: Accessibility](https://daypicker.dev/guides/accessibility) and [Reka UI: Calendar](https://reka-ui.com/docs/components/calendar), for the keys and the names other libraries use
- [Adrian Roselli: Tables, CSS Display Properties and ARIA](https://adrianroselli.com/2018/02/tables-css-display-properties.html), for keeping a table's own layout. Behind `calendar/grid-role`
