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
