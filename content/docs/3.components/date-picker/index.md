---
title: Date Picker
description: How to build a date picker that reads the dates people type, says what's wrong with one and opens a calendar when they'd rather pick.
seo:
  title: "Accessible Date Picker - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A date picker is a field for a date or a range. People type the date the way they'd write it, or open a calendar beside the field and pick it there.

Most of them get the typing wrong. Think of a field that takes one format and never says which, a February 30 that turns into March 2 without a word, or a "3/4/2027" that means March to one person and April to the next.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/date-picker/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a date picker looks, from its parts, sizes and range to its borders, its errors and the tokens that change them.
:::

:::card{to="/docs/components/date-picker/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a date picker behaves for every person, from typed dates and clear errors to the calendar, ranges, languages and what works before a script.
:::

:::card{to="/docs/components/date-picker/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Date Picker, from one ISO string in and out to its form, its limits, its language and the errors it sets.
:::

:::card{to="/docs/components/date-picker/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in, build and check a date picker, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Date Picker from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type dates and open the calendar as you read.

Inkline's Date Picker has the standard's names for its props and its slot, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`. It adds a `color` and a `variant` for the field, and the examples leave both at their defaults. Nobody has checked it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Date Picker with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/date-picker/ax#deterministic).

With Astro picked, the examples show the browser's own date field, with no calendar of ours and nothing in the line under it, since an Astro component runs no script. The playground shows React there.

::inkline-example{example="date-picker/DatePickerPlayground" title="Date Picker playground" controls :height="513"}
::

| Aspect | Date Picker |
| ------ | ----------- |
| Element | One `<input type="text">` for each date, a `<button>` that opens the calendar, and a line of text under them |
| Role | `textbox`, from the browser. A range is a `group`, and the popup a `dialog` |
| Name | Its `<label>`. The button has "Change date" and the whole date, and each end of a range has a label |
| Value | A date as `YYYY-MM-DD`, or `{ start, end }` with `range` |
| Keyboard | `Tab` goes to each input and then to the button. `Enter` in an input submits the form, and on the button it opens the calendar. `Escape` closes it |
| Pointer | A press on the button opens the calendar, and a press on a day picks it |
| States | Hover, focus, invalid, read-only, disabled and open |
| Before the script | `<input type="date">`, with the same name and limits |
| Languages | The order, the digits, the names of the months and the calendar system follow `locale` |
| Pattern | The button and the popup of the APG's [Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) example, with a [Popover](/docs/components/popover) in place of its modal dialog |
| WCAG 2.2 | 1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 2.5.8, 3.1.2, 3.2.1, 3.3.1, 3.3.2, 3.3.3 and 4.1.2, among others |

It isn't the right field for every date. A birthday is better in `<input type="date">`, and a page that's all about free days is better with the [Calendar](/docs/components/calendar) always in view. [Date Picker or something else?](/docs/components/date-picker/ux#date-picker-or-something-else) says when to pick each one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A date picker meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Date Picker, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like checking each date again on the server, and you check them when you review a screen.

**Both** rules need the two to work together, like an error for a closed day: you write the reason, and the Date Picker shows it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about two in five of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide.

The rest are our own **Open Components** rules, like never guessing at a date the field can't read. Where a rule goes further than its criterion, its basis says **beyond**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/date-picker/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/date-picker/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/date-picker/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/date-picker/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. It does its part of every rule in the checklist, apart from `date-picker/heard-well`, since we haven't checked it with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one component, two helpers and a stylesheet. `parse.ts` reads what people type, and has no Vue in it, so it works in any framework. `early.ts` keeps a date people entered before the script started.

The popup is our own, so copy the reference implementations of the [Calendar](/docs/components/calendar#reference-implementation) and the [Popover](/docs/components/popover#reference-implementation) beside it, with what each of them asks for. The [Button](/docs/components/button#reference-implementation)'s `tokens.css` has the colors.

The tests are in `DatePicker.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [DatePicker.vue]
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import Calendar from "../calendar/Calendar.vue";
import type { CalendarLabels, CalendarProps, DateRange, UnavailableDates } from "../calendar/Calendar.vue";
import { addDays, clamp, isDate, localToday, longDate, longRange, weekdayOf } from "../calendar/dates";
import Popover from "../popover/Popover.vue";
import { earlyDates } from "./early";
import { fieldText, readDate } from "./parse";
import "./date-picker.css";

/** The Calendar's words and the Date Picker's own, in the language of `locale`. `{date}` is where a date goes. */
export interface DatePickerLabels extends CalendarLabels {
  /** The button before there's a date, and the popup's title. */
  open: string;
  /** The button once there's a date, like "Change date, {date}". */
  change: string;
  close: string;
  start: string;
  end: string;
  example: string;
  notDate: string;
  tooEarly: string;
  tooLate: string;
  endFirst: string;
  /** A range that runs over a day people can't pick. */
  crosses: string;
  missingStart: string;
  missingEnd: string;
}

export interface DatePickerProps {
  /** The first input's `id`, which a `<label for>` points at. The other parts' IDs start with it. */
  id: string;
  /** The form sends the date under this name, as `YYYY-MM-DD`. A range sends both ends under it, the start first. */
  name?: string;
  /** The `id` of the form it belongs to, when it isn't inside it. */
  form?: string;
  /** People give two ends, and the value is a `DateRange`. */
  range?: boolean;
  /** The first and the last date people can type or pick. */
  min?: string;
  max?: string;
  /** Days people can't type or pick, and why. */
  unavailable?: Array<UnavailableDates>;
  /** Lets a range run over unavailable days, the way time off runs over a weekend. */
  acrossUnavailable?: boolean;
  /** Today's date. Without it, it's the browser's. */
  today?: string;
  /** The language, the order, the digits and the calendar system. */
  locale?: string;
  firstDay?: CalendarProps["firstDay"];
  months?: CalendarProps["months"];
  caption?: CalendarProps["caption"];
  required?: boolean;
  disabled?: boolean;
  /** People can read the date and not change it. Its form still sends it. */
  readonly?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  labels?: Partial<DatePickerLabels>;
}

// Attributes go on the root, but for the ones that name and describe an input.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  form,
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
  required = false,
  disabled = false,
  readonly = false,
  size = "md",
  labels,
} = defineProps<DatePickerProps>();

/** The date as `YYYY-MM-DD`, or a `DateRange` with `range`. It's `""` for none, and while the text isn't a date people may pick. */
const value = defineModel<string | DateRange>({ default: "" });

defineSlots<{
  /** The icon in the button that opens the calendar. */
  icon?: () => unknown;
}>();

const attrs = useAttrs();
// Attrs aren't reactive, so these run on every render.
const ON_INPUTS = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !ON_INPUTS.has(key)));
/** What names it: the group's name with `range`, where each input has a label, and the input's without. */
const nameAttrs = () => ({
  "aria-label": attrs["aria-label"] as string | undefined,
  "aria-labelledby": attrs["aria-labelledby"] as string | undefined,
});
const describedBy = () => [attrs["aria-describedby"], `${id}-message`].filter(Boolean).join(" ");
const isInvalid = (problem: string) =>
  problem || attrs["aria-invalid"] === true || attrs["aria-invalid"] === "true" ? "true" : undefined;

const root = useTemplateRef<HTMLElement>("root");
const startInput = useTemplateRef<HTMLInputElement>("start-input");
const endInput = useTemplateRef<HTMLInputElement>("end-input");
const startSent = useTemplateRef<HTMLInputElement>("start-sent");
const endSent = useTemplateRef<HTMLInputElement>("end-sent");

/** The Calendar has its own words in English, and the line shares one of them. */
type Words = Omit<DatePickerLabels, Exclude<keyof CalendarLabels, "unavailable">>;
const words = computed<Words>(() => ({
  unavailable: "Unavailable",
  open: "Choose date",
  change: "Change date, {date}",
  close: "Close",
  start: "Start date",
  end: "End date",
  example: "For example, {date}",
  notDate: "Enter a real date, like {date}",
  tooEarly: "Enter {date} or later",
  tooLate: "Enter {date} or earlier",
  endFirst: "Enter an end date on or after the start date",
  crosses: "Some of these dates are unavailable",
  missingStart: "Enter a start date",
  missingEnd: "Enter an end date",
  ...labels,
}));
const fill = (sentence: string, date: string) => sentence.replace("{date}", () => date);

/** Its day is past the 12th, so it shows which number is the day. */
const EXAMPLE = "2026-12-31";
const example = computed(() => fieldText(EXAMPLE, locale));

const NONE: DateRange = { start: "", end: "" };
/** The value as two ends, with `""` for one that isn't there. One of the wrong shape counts as none. */
function endsOf(held: string | DateRange): DateRange {
  if (typeof held === "string") {
    return !range && isDate(held) ? { start: held, end: "" } : NONE;
  }
  return range && held
    ? { start: isDate(held.start) ? held.start : "", end: isDate(held.end) ? held.end : "" }
    : NONE;
}
const ends = computed(() => endsOf(value.value));
/** A range of its own, since an app can change the one it holds in place. */
const copyOf = (held: string | DateRange) => (typeof held === "string" ? held : { ...held });
const isSame = (one: DateRange, other: DateRange) => one.start === other.start && one.end === other.end;
/** The value, once it's all there. The Calendar can't show half a range. */
const whole = computed<string | DateRange>(() => {
  const { start, end } = ends.value;
  if (!range) {
    return start;
  }
  return start && end && start <= end ? ends.value : "";
});

// The server can't know the browser's language or read what people type, so it sends native date
// fields. The script turns them into text fields.
const scripted = ref(false);
const early = earlyDates(id);
const firstValue = copyOf(value.value);

const texts = reactive({ start: fieldText(ends.value.start, locale), end: fieldText(ends.value.end, locale) });
/** The ends people are still typing, which show no error yet. */
const typing = reactive({ start: false, end: false });
/** Whether a form was checked with half a range, which then says what's missing until people start on it. */
const wasChecked = ref(false);

const lowest = computed(() => (isDate(min) ? min : undefined));
const highest = computed(() => (isDate(max) ? max : undefined));

// An entry with a date that isn't one is left out, as the Calendar does.
const closed = computed(() =>
  unavailable.filter((dates) => [dates.start, dates.end].every((date) => date === undefined || isDate(date))),
);
/** Whether an entry closes any day from one date to another. A range can be centuries long, so it walks a week at most. */
function closes({ start, end = start, weekdays }: UnavailableDates, from: string, to: string) {
  const first = start && start > from ? start : from;
  const last = end && end < to ? end : to;
  const week = Array.from({ length: 7 }, (_, index) => addDays(clamp(first, from, to), index));
  return first <= last && (!weekdays || week.some((date) => date <= last && weekdays.includes(weekdayOf(date))));
}

interface End {
  /** The date the text says, a refused one too. */
  date: string;
  /** What's wrong with it, or `""`. */
  problem: string;
}

/** Reads one end. A typed date obeys what a pressed one does. */
function readEnd(text: string): End {
  if (!text.trim()) {
    return { date: "", problem: "" };
  }
  const limits = { today: isDate(today) ? today : localToday(), min: lowest.value, max: highest.value };
  const date = readDate(text, locale, limits);
  if (!date) {
    return { date: "", problem: fill(words.value.notDate, example.value) };
  }
  if (lowest.value && date < lowest.value) {
    return { date, problem: fill(words.value.tooEarly, fieldText(lowest.value, locale)) };
  }
  if (highest.value && date > highest.value) {
    return { date, problem: fill(words.value.tooLate, fieldText(highest.value, locale)) };
  }
  const entry = closed.value.find((dates) => closes(dates, date, date));
  return { date, problem: entry ? entry.reason || words.value.unavailable : "" };
}

/** What's wrong with the two ends together, once each is right alone. */
function pairProblem(start: End, end: End) {
  if (!start.date || !end.date || start.problem || end.problem) {
    return "";
  }
  if (end.date < start.date) {
    return words.value.endFirst;
  }
  const crosses = !acrossUnavailable && closed.value.some((dates) => closes(dates, start.date, end.date));
  return crosses ? words.value.crosses : "";
}

/** What the field says now, whether or not people are done typing. */
const reading = computed(() => {
  const start = readEnd(texts.start);
  const end = range ? readEnd(texts.end) : readEnd("");
  const pair = pairProblem(start, end);
  const has = { start: !!texts.start.trim(), end: !!texts.end.trim() };
  return {
    start,
    end,
    pair,
    missingStart: range && !has.start && has.end ? words.value.missingStart : "",
    missingEnd: range && has.start && !has.end ? words.value.missingEnd : "",
    isRight: !!start.date && !start.problem && (!range || (!!end.date && !end.problem && !pair)),
  };
});
const readValue = computed<string | DateRange>(() => {
  const { start, end, isRight } = reading.value;
  if (!isRight) {
    return "";
  }
  return range ? { start: start.date, end: end.date } : start.date;
});

/** Nothing to fix in a field people can't change, and nothing to read before the script. */
const isLocked = computed(() => disabled || readonly);
const showsErrors = computed(() => scripted.value && !isLocked.value);
const startError = computed(() => {
  const { start, missingStart } = reading.value;
  return showsErrors.value ? (!typing.start && start.problem) || (wasChecked.value && missingStart) || "" : "";
});
const endError = computed(() => {
  const { end, pair, missingEnd } = reading.value;
  if (!showsErrors.value) {
    return "";
  }
  return (!typing.end && end.problem) || (!typing.start && !typing.end && pair) || (wasChecked.value && missingEnd) || "";
});

function inWords({ start, end }: DateRange) {
  if (start && end) {
    return start <= end ? longRange(start, end, locale) : "";
  }
  return start || end ? longDate(start || end, locale) : "";
}
/** The one end of a range people have typed so far, which the value doesn't have yet. */
const halfway = computed<DateRange>(() => {
  const { start, end } = reading.value;
  return {
    start: typing.start || start.problem ? "" : start.date,
    end: typing.end || end.problem ? "" : end.date,
  };
});
/** One thing at a time: what's wrong, or the date in words, or an example. */
const message = computed(() => {
  // Nothing would keep it right before the script, once people change the native field.
  if (!scripted.value) {
    return "";
  }
  const date = isSame(ends.value, NONE) ? halfway.value : ends.value;
  return startError.value || endError.value || inWords(date) || fill(words.value.example, example.value);
});
const buttonName = computed(() => {
  const date = whole.value ? inWords(ends.value) : "";
  return date ? fill(words.value.change, date) : words.value.open;
});

/** What stops the form at each end. It's there as people type, and shows only once it's an error. */
const stops = computed(() => {
  const { start, end, pair, missingStart, missingEnd } = reading.value;
  return isLocked.value ? NONE : { start: start.problem || missingStart, end: end.problem || pair || missingEnd };
});
/** What the form sends: the value while the field shows it, past a limit too, or else what the field says. */
const sent = computed<DateRange>(() => {
  const { start, end } = ends.value;
  if (texts.start === fieldText(start, locale) && (!range || texts.end === fieldText(end, locale))) {
    return ends.value;
  }
  const read = readValue.value;
  return typeof read === "string" ? { start: read, end: "" } : read;
});

/**
 * Puts the errors and the form's dates in the page. It runs after each render, and at once after
 * each edit too, since `Enter` submits in the same task as the `change` it causes.
 */
function apply() {
  startInput.value?.setCustomValidity(stops.value.start);
  endInput.value?.setCustomValidity(stops.value.end);
  if (startSent.value) {
    startSent.value.value = sent.value.start;
  }
  if (endSent.value) {
    endSent.value.value = sent.value.end;
  }
}
watchEffect(apply, { flush: "post" });

/** The ends the app and the field last agreed on. A change that comes back from the app isn't news. */
let settled = ends.value;

/** Shows the value, with its errors, as the app sets it. */
function show() {
  settled = ends.value;
  Object.assign(texts, { start: fieldText(ends.value.start, locale), end: fieldText(ends.value.end, locale) });
  Object.assign(typing, { start: false, end: false });
  wasChecked.value = false;
}

/** Takes what the field says as the value. Text that's refused stays as people wrote it. */
function settle() {
  const { start, end, pair } = reading.value;
  if (start.date && !start.problem) {
    texts.start = fieldText(start.date, locale);
  }
  if (end.date && !end.problem && !pair) {
    texts.end = fieldText(end.date, locale);
  }
  const next = readValue.value;
  const nextEnds = typeof next === "string" ? { start: next, end: "" } : next;
  apply();
  if (!isSame(nextEnds, ends.value)) {
    settled = nextEnds;
    value.value = copyOf(next);
  }
}

const isHalf = () => !!(reading.value.missingStart || reading.value.missingEnd);

function onInput(side: "start" | "end", event: Event) {
  const problemOf = () => reading.value[side].problem || (side === "end" && reading.value.pair);
  const showed = !typing[side] && problemOf();
  texts[side] = (event.target as HTMLInputElement).value;
  // An error that's already there stays until the text is right. A new one waits.
  if (!showed || !problemOf()) {
    typing[side] = true;
  }
  wasChecked.value &&= isHalf();
  apply();
}

/** People left an end or pressed `Enter`. */
function onChange(side: "start" | "end") {
  typing[side] = false;
  settle();
}

/** The browser fires no `change` when people type the same text again, and it's still theirs to check. */
function onBlur(side: "start" | "end") {
  if (typing[side]) {
    onChange(side);
  }
}

/** A form was checked, so what stopped it shows, half a range too. */
function onInvalid() {
  Object.assign(typing, { start: false, end: false });
  wasChecked.value = isHalf();
}

watch([ends, () => locale], ([next], [, before]) => {
  if (!isSame(next, settled)) {
    show();
    return;
  }
  if (locale === before) {
    return;
  }
  // The same text can be another date in the new language, so it's written again from its date.
  // Text that never was one stays.
  const limits = { today: isDate(today) ? today : localToday(), min: lowest.value, max: highest.value };
  for (const side of ["start", "end"] as const) {
    const isShown = texts[side] === fieldText(next[side], before);
    const date = isShown ? next[side] : readDate(texts[side], before, limits);
    if (date) {
      texts[side] = fieldText(date, locale);
    }
  }
});

// The popup. The Popover gives focus back to the button by itself, after a pick too.
const open = ref(false);
const month = ref<string>();
/** Each opening gets a fresh Calendar, so half a range never outlives the popup. */
const round = ref(0);
const picked = computed({
  get: () => whole.value,
  set: (next) => (value.value = next),
});

/** Safari doesn't focus a button on a press, so focus would go back to something else, like a Dialog around it. */
const onToggleClick = (event: MouseEvent) => (event.currentTarget as HTMLElement).focus();

const TAB_STOP = '[data-slot="day"][tabindex="0"]';

async function onBeforetoggle(event: Event) {
  if ((event as ToggleEvent).newState !== "open") {
    return;
  }
  const popup = event.currentTarget as HTMLElement;
  // On an end that's right, also while the range isn't yet. A refused date can be centuries from any
  // day people can pick, so it opens on today.
  month.value = halfway.value.start || halfway.value.end || undefined;
  round.value += 1;
  await nextTick();
  // The Popover puts focus here as it opens. Without it, focus would go to the first button.
  popup.querySelector(TAB_STOP)?.setAttribute("data-autofocus", "");
}

/** Closes after a pick, also of the day that's already picked, which changes nothing the app could hear. */
async function onPopupClick(event: Event) {
  const day = (event.target as Element).closest('[data-slot="day"]');
  const calendar = day?.closest(".calendar");
  // A day people can't pick keeps it open, with its reason.
  if (!calendar || day?.getAttribute("aria-disabled") === "true") {
    return;
  }
  await nextTick();
  // Halfway through a range, the Calendar says so.
  if (!calendar.hasAttribute("data-picking")) {
    open.value = false;
  }
}

/** A form's reset brings the first value back. It empties the fields itself, once this event is over. */
function onReset(event: Event) {
  setTimeout(async () => {
    if (event.defaultPrevented || !startInput.value || event.target !== startInput.value.form) {
      return;
    }
    if (!isSame(ends.value, settled) || !isSame(ends.value, endsOf(firstValue))) {
      value.value = copyOf(firstValue);
      await nextTick();
    }
    show();
    // The browser emptied the inputs, and a framework that already has this text draws nothing.
    for (const [input, text] of [
      [startInput.value, texts.start],
      [endInput.value, texts.end],
    ] as const) {
      if (input) {
        input.value = text;
      }
    }
    apply();
  });
}

onMounted(() => {
  scripted.value = true;
  document.addEventListener("reset", onReset);
  // A date people entered before the script is the one they meant, and it goes by the same rules.
  if (early && !isSame(early, ends.value)) {
    Object.assign(texts, { start: fieldText(early.start, locale), end: fieldText(early.end, locale) });
    settle();
  }

  if (import.meta.env.DEV) {
    const warn = (text: string) => console.warn(`[DatePicker] ${text}`, root.value);
    const isNamed = attrs["aria-label"] || attrs["aria-labelledby"] || (!range && startInput.value?.labels?.length);
    if (!isNamed) {
      warn(
        range
          ? "has no name for its two dates: give it an aria-label, or an aria-labelledby that points at its label."
          : "has no name: give it a <label for>, or put it in a Field.",
      );
    }
    watchEffect(() => {
      for (const [prop, date] of Object.entries({ min, max, today })) {
        if (date && !isDate(date)) {
          warn(`can't read ${prop}="${date}": write a real date as YYYY-MM-DD.`);
        }
      }
      if (lowest.value && highest.value && lowest.value > highest.value) {
        warn(`has a min, ${min}, after its max, ${max}, so no date is right.`);
      }
    });
    watchEffect(() => {
      const held = value.value;
      const given = typeof held === "string" ? [held] : [held.start, held.end];
      const isShape = !held || (typeof held === "string") !== range;
      if (!isShape || given.some((date) => date && !isDate(date))) {
        warn(`can't read its value, ${JSON.stringify(held)}: pass ${range ? "{ start, end }" : "one date"} as YYYY-MM-DD.`);
      }
    });
  }
});
onBeforeUnmount(() => document.removeEventListener("reset", onReset));
</script>

<template>
  <div
    ref="root"
    class="date-picker"
    :role="range ? 'group' : undefined"
    v-bind="{ ...rootAttrs(), ...(range && nameAttrs()) }"
    :data-size="size"
    :data-range="range ? '' : undefined"
    @invalid.capture="onInvalid"
  >
    <div data-slot="field">
      <label v-if="range" data-slot="name" :for="id">{{ words.start }}</label>
      <!-- `type` comes before `value`, since a date field drops any text that isn't an ISO date. -->
      <input
        :id="id"
        ref="start-input"
        data-slot="control"
        :type="scripted ? 'text' : 'date'"
        :value="scripted ? texts.start : ends.start"
        :name="scripted ? undefined : name"
        :form="form"
        :min="scripted ? undefined : lowest"
        :max="scripted ? undefined : highest"
        autocomplete="off"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        :aria-label="range ? undefined : nameAttrs()['aria-label']"
        :aria-labelledby="range ? undefined : nameAttrs()['aria-labelledby']"
        :aria-describedby="describedBy()"
        :aria-invalid="isInvalid(startError)"
        @input="onInput('start', $event)"
        @change="onChange('start')"
        @blur="onBlur('start')"
      />
      <template v-if="range">
        <span data-slot="separator" aria-hidden="true">–</span>
        <label data-slot="name" :for="`${id}-end`">{{ words.end }}</label>
        <input
          :id="`${id}-end`"
          ref="end-input"
          data-slot="control"
          :type="scripted ? 'text' : 'date'"
          :value="scripted ? texts.end : ends.end"
          :name="scripted ? undefined : name"
          :form="form"
          :min="scripted ? undefined : lowest"
          :max="scripted ? undefined : highest"
          autocomplete="off"
          :required="required"
          :disabled="disabled"
          :readonly="readonly"
          :aria-describedby="describedBy()"
          :aria-invalid="isInvalid(endError)"
          @input="onInput('end', $event)"
          @change="onChange('end')"
          @blur="onBlur('end')"
        />
      </template>
      <template v-if="scripted && !readonly">
        <button
          type="button"
          data-slot="toggle"
          :popovertarget="`${id}-popup`"
          aria-haspopup="dialog"
          :aria-label="buttonName"
          :disabled="disabled"
          @click="onToggleClick"
        >
          <slot name="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></svg>
          </slot>
        </button>
        <Popover
          :id="`${id}-popup`"
          v-model:open="open"
          :title="words.open"
          :close-label="words.close"
          @beforetoggle="onBeforetoggle"
          @click="onPopupClick"
        >
          <Calendar
            :key="round"
            v-model="picked"
            v-model:month="month"
            :label="words.open"
            :range="range"
            :min="min"
            :max="max"
            :unavailable="unavailable"
            :across-unavailable="acrossUnavailable"
            :today="today"
            :locale="locale"
            :first-day="firstDay"
            :months="months"
            :caption="caption"
            :size="size === 'xs' ? 'sm' : size === 'xl' ? 'lg' : size"
            :labels="labels"
          />
        </Popover>
      </template>
      <!-- What the form sends. A disabled field sends nothing, as a native one does. -->
      <template v-if="scripted && name && !disabled">
        <input ref="start-sent" type="hidden" data-slot="value" :name="name" :form="form" :value="sent.start" />
        <input v-if="range" ref="end-sent" type="hidden" data-slot="value" :name="name" :form="form" :value="sent.end" />
      </template>
    </div>
    <!-- It isn't a live region. People hear it with the field it describes, and it never talks over the next one. -->
    <p :id="`${id}-message`" data-slot="message" :data-error="startError || endError ? '' : undefined" :lang="locale">{{ message }}</p>
  </div>
</template>
```

```ts [parse.ts]
/**
 * Reads a date people typed, and writes one the way the language does. `Intl` has the order, the
 * digits, the month names and the calendar system, so there's no format to set and no library.
 *
 * It reads the Gregorian, Buddhist, Persian, Umm al-Qura, Ethiopic and Indian calendars. The Hebrew,
 * Japanese-era and Chinese ones aren't supported.
 */
import { addDays, EARLIEST, isDate, LATEST, monthsOfYear, nextMonth, yearName } from "../calendar/dates";

type Part = "year" | "month" | "day";
const PARTS: ReadonlyArray<string> = ["year", "month", "day"] satisfies Array<Part>;

const NUMERIC: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric" };
const LONG: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric", weekday: "long" };

const DAY = 86_400_000;
const YEAR = 365 * DAY;
const stamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
const inReach = (date: string) => date >= EARLIEST && date <= LATEST;

// Making a formatter is slow, and the text is read on each key.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`;
  const made = formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  formatters.set(key, made);
  return made;
}

/** A date as the field shows it, like "12/31/2026", or nothing when it isn't one. */
export const fieldText = (date: string, locale: string) =>
  isDate(date) ? formatter(locale, NUMERIC).format(stamp(date)) : "";

/** A text without what people can't see or tell apart, like full-width digits and direction marks. */
const clean = (text: string) =>
  text
    .normalize("NFKC")
    .replaceAll(/[\u200E\u200F\u061C]/g, "")
    .toLowerCase();

const wordsIn = (text: string): Array<string> => text.match(/\p{L}[\p{L}\p{M}'’]*/gu) ?? [];

/** Turns the language's own digits into 0 to 9. */
function toAsciiDigits(text: string, locale: string) {
  const { numberingSystem } = formatter(locale, {}).resolvedOptions();
  const digits = new Intl.NumberFormat(`en-u-nu-${numberingSystem}`, { useGrouping: false });
  return Array.from({ length: 10 }, (_, digit) => digit).reduce(
    (read, digit) => read.replaceAll(digits.format(digit), String(digit)),
    text,
  );
}

/** What a language's dates look like: the order of their numbers, and the words that aren't a month. */
interface Pattern {
  order: Array<Part>;
  fillers: Set<string>;
}

// The endings and the signs people put on a number, which `Intl` may leave out of its own dates.
const ON_NUMBERS = ["st", "nd", "rd", "th", "er", "年", "月", "日", "년", "월", "일"];
// Any week does, since it has every weekday's name.
const WEEK = Array.from({ length: 7 }, (_, index) => stamp(addDays("2026-12-21", index)));

const patterns = new Map<string, Pattern>();
function patternOf(locale: string): Pattern {
  const known = patterns.get(locale);
  if (known) {
    return known;
  }
  const others = [LONG, { ...LONG, month: "short" } satisfies Intl.DateTimeFormatOptions, NUMERIC]
    .flatMap((options) => WEEK.flatMap((day) => formatter(locale, options).formatToParts(day)))
    // Vietnamese numbers its months in words too, like "tháng 12".
    .filter(({ type, value }) => type !== "month" || /\p{Nd}/u.test(value));
  const pattern: Pattern = {
    order: formatter(locale, NUMERIC)
      .formatToParts(WEEK[0])
      .map(({ type }) => type)
      .filter((type): type is Part => PARTS.includes(type)),
    fillers: new Set([...ON_NUMBERS, ...others.flatMap(({ value }) => wordsIn(clean(value)))]),
  };
  patterns.set(locale, pattern);
  return pattern;
}

const isGregorian = (locale: string) =>
  ["gregory", "iso8601"].includes(formatter(locale, {}).resolvedOptions().calendar);

/** The year a date is in, as the language's calendar counts it: 1405 in Persian for the end of 2026. */
const yearOf = (date: string, locale: string) =>
  Number(/\d+/.exec(toAsciiDigits(clean(yearName(date, locale)), locale))?.[0]);

/** Any date in a year of the language's calendar, found by stepping there from today. */
function dateInYear(asked: number, today: string, locale: string) {
  let date = today;
  for (let tries = 0; tries < 12; tries++) {
    const year = yearOf(date, locale);
    if (year === asked) {
      return date;
    }
    const time = stamp(date) + Math.round((asked - year) * 360) * DAY;
    if (!(time >= stamp(EARLIEST) && time <= stamp(LATEST))) {
      return undefined;
    }
    date = new Date(time).toISOString().slice(0, 10);
  }
  return undefined;
}

/** The names a month goes by, long and short, alone and beside a day, since some languages change them. */
function namesOf(start: string, locale: string) {
  const styles = (["long", "short"] as const).flatMap((month) => [{ month }, { month, day: "numeric" as const }]);
  const { fillers } = patternOf(locale);
  return styles.flatMap((options) => {
    const parts = formatter(locale, options).formatToParts(stamp(start));
    // Hebrew joins a word to the month, so the whole text has the name as people write it.
    const texts = [parts.find(({ type }) => type === "month")?.value ?? "", parts.map(({ value }) => value).join("")];
    return texts.map((text) => wordsIn(clean(text)).filter((word) => !fillers.has(word)).join(" "));
  });
}

/** The first day of the month a word names, or nothing when it could be two of them, like "ju". */
function monthNamed(name: string, months: Array<string>, locale: string) {
  const named = months.map((start) => ({ start, names: namesOf(start, locale).filter(Boolean) }));
  const whole = named.filter(({ names }) => names.includes(name));
  const begun = named.filter(({ names }) => name.length > 2 && names.some((full) => full.startsWith(name)));
  const found = whole.length ? whole : begun;
  return found.length === 1 ? found[0]?.start : undefined;
}

/** The numbers of a date typed with nothing between them, like `12312026`, or the numbers as they are. */
function split(numbers: Array<string>, order: Array<Part>) {
  const [run = ""] = numbers;
  if (numbers.length !== 1 || (run.length !== 8 && run.length !== 6)) {
    return numbers;
  }
  let at = 0;
  return order.map((part) => {
    const from = at;
    at += part === "year" ? run.length - 4 : 2;
    return run.slice(from, at);
  });
}

/** What today is, for a year of two digits, and the limits it's read inside of first. */
export interface ReadingLimits {
  today: string;
  min?: string;
  max?: string;
}

const closestTo = (today: string, dates: Array<string>) =>
  dates.toSorted((one, other) => Math.abs(stamp(one) - stamp(today)) - Math.abs(stamp(other) - stamp(today)))[0];

/**
 * The date some text says, as `YYYY-MM-DD`, or nothing. A date that doesn't exist, like February 30,
 * is nothing too, and never the day after.
 */
export function readDate(typed: string, locale: string, limits: ReadingLimits): string | undefined {
  const text = toAsciiDigits(clean(typed), locale).trim();
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(text)) {
    // `2026-12-31` is what people paste, in every language. `1405-10-10` is most likely a year of the
    // language's own calendar, since it's centuries away in this one.
    const iso = readWith(text, "en-CA", limits);
    if (isGregorian(locale) || (iso && Math.abs(stamp(iso) - stamp(limits.today)) < 100 * YEAR)) {
      return iso;
    }
  }
  return readWith(text, locale, limits);
}

function readWith(text: string, locale: string, { today, min, max }: ReadingLimits) {
  const { order, fillers } = patternOf(locale);
  const name = wordsIn(text).filter((word) => !fillers.has(word)).join(" ");
  const parts = name ? order.filter((part) => part !== "month") : [...order];
  const found: Array<string> = text.match(/\d+/g) ?? [];
  const numbers = name ? found : split(found, order);
  if (numbers.length !== parts.length) {
    return undefined;
  }
  // Four digits are the year, wherever they are. A month's number then comes before the day's.
  if ((numbers[0]?.length ?? 0) > 2 && parts[0] !== "year") {
    parts.splice(0, parts.length, ...(name ? (["year", "day"] as const) : (["year", "month", "day"] as const)));
  } else if (name && (numbers[1]?.length ?? 0) > 2) {
    parts.splice(0, parts.length, "day", "year");
  }
  const at = (part: Part) => numbers[parts.indexOf(part)] ?? "";
  const [year, month, day] = [at("year"), at("month"), at("day")];
  if (![2, 4].includes(year.length) || day.length > 2 || month.length > 2) {
    return undefined;
  }

  /** The date in a whole year, when that year has it. */
  function dateIn(full: number) {
    const inYear = isGregorian(locale) ? `${String(full).padStart(4, "0")}-06-15` : dateInYear(full, today, locale);
    if (!inYear || !isDate(inYear) || !inReach(inYear)) {
      return undefined;
    }
    const months = monthsOfYear(inYear, locale);
    const start = name ? monthNamed(name, months, locale) : months[Number(month) - 1];
    if (!start || Number(day) < 1) {
      return undefined;
    }
    const date = addDays(start, Number(day) - 1);
    return date < nextMonth(start, locale) && inReach(date) ? date : undefined;
  }

  if (year.length === 4) {
    return dateIn(Number(year));
  }
  // The closest year to today that ends in the two digits, inside the limits when one is.
  const century = Math.floor(yearOf(today, locale) / 100);
  const near = [century - 1, century, century + 1].flatMap((hundreds) => dateIn(hundreds * 100 + Number(year)) ?? []);
  const allowed = near.filter((date) => (!min || date >= min) && (!max || date <= max));
  return closestTo(today, allowed.length ? allowed : near);
}
```

```ts [early.ts]
/**
 * What's in the server's native date fields as the component starts, before the framework takes the
 * markup over. People may have entered a date while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a
 * component that wasn't in the server's markup.
 */
export function earlyDates(id: string) {
  const start = nativeDate(id);
  return start === undefined ? undefined : { start, end: nativeDate(`${id}-end`) ?? "" };
}

function nativeDate(id: string) {
  const fields = globalThis.document?.querySelectorAll<HTMLInputElement>('input[type="date"][data-slot="control"]') ?? [];
  return [...fields].find((field) => field.id === id)?.value;
}
```

```css [date-picker.css]
/* What the Date Picker draws. The root sets every variable, so one class on it restyles the field,
   the button and the line under it. The popup is a Popover with a Calendar in it, which have their own.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .date-picker {
    /* Set per size. They're the Input's, so the two line up in a form. */
    --date-picker--height: 2.25rem;
    --date-picker--padding: 0.75rem;
    --date-picker--font-size: 0.875rem;
    --date-picker--icon--size: 1rem;
    --date-picker--radius: 0.5rem;
    /* The text color at 55%, which has 3:1 against the page, so people can see where to type. */
    --date-picker--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --date-picker--border-width: 1px;
    /* The text color at 70%, which has 4.5:1 against the page. */
    --date-picker--icon--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --date-picker--toggle--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --date-picker--message--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --date-picker--message--font-size: 0.8125rem;
    --date-picker--message--gap: 0.375rem;

    /* The ends of a range stack by the room the field has, not by the screen's. */
    container-type: inline-size;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--color--neutral-text);
    font-size: var(--date-picker--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .date-picker[data-size="xs"] {
    --date-picker--height: 1.5rem;
    --date-picker--padding: 0.5rem;
    --date-picker--font-size: 0.75rem;
    --date-picker--icon--size: 0.875rem;
    --date-picker--radius: 0.375rem;
    --date-picker--message--font-size: 0.75rem;
  }
  .date-picker[data-size="sm"] {
    --date-picker--height: 2rem;
    --date-picker--padding: 0.625rem;
    --date-picker--radius: 0.375rem;
  }
  .date-picker[data-size="lg"] {
    --date-picker--height: 2.5rem;
    --date-picker--padding: 0.875rem;
    --date-picker--font-size: 1rem;
    --date-picker--icon--size: 1.25rem;
    --date-picker--message--font-size: 0.875rem;
  }
  .date-picker[data-size="xl"] {
    --date-picker--height: 3rem;
    --date-picker--padding: 1rem;
    --date-picker--font-size: 1rem;
    --date-picker--icon--size: 1.25rem;
    --date-picker--radius: 0.75rem;
    --date-picker--message--font-size: 0.875rem;
  }

  /* The field. The last row holds the inputs and the button, and `::after` draws the one border
     around them. It's drawn over them, so it takes no room and each target keeps the full height. */
  .date-picker > [data-slot="field"] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    /* A minimum rather than a height, so the field grows with larger text. */
    grid-template-rows: minmax(var(--date-picker--height), auto);
  }
  .date-picker > [data-slot="field"]::after {
    content: "";
    grid-area: -2 / 1 / -1 / -1;
    border: var(--date-picker--border-width) solid var(--date-picker--border-color);
    border-radius: var(--date-picker--radius);
    pointer-events: none;
  }
  .date-picker > [data-slot="field"] > [data-slot="control"] {
    grid-row: -2;
    grid-column: 1;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    margin: 0;
    padding: 0 var(--date-picker--padding);
    border: 0;
    border-radius: var(--date-picker--radius);
    appearance: none;
    background-color: transparent;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: start;
  }
  /* The native date field, before the script, is as tall as the text field that takes its place. */
  .date-picker > [data-slot="field"] > [data-slot="control"]::-webkit-date-and-time-value {
    text-align: start;
  }
  .date-picker > [data-slot="field"] > [data-slot="toggle"] {
    position: relative;
    grid-row: -2;
    grid-column: -2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--date-picker--height);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--date-picker--radius);
    background: transparent;
    color: var(--date-picker--icon--color);
    cursor: pointer;
    touch-action: manipulation;
  }
  .date-picker > [data-slot="field"] > [data-slot="toggle"] > svg {
    flex: none;
    inline-size: var(--date-picker--icon--size);
    block-size: var(--date-picker--icon--size);
  }

  /* A range. Each input has its label above it, and stays beside the other while both fit. */
  .date-picker[data-range] > [data-slot="field"] {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
    grid-template-rows: auto minmax(var(--date-picker--height), auto);
  }
  .date-picker > [data-slot="field"] > [data-slot="name"] {
    grid-row: 1;
    grid-column: 1;
    padding-block-end: 0.25rem;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .date-picker > [data-slot="field"] > [data-slot="separator"] {
    grid-row: 2;
    grid-column: 2;
    align-self: center;
    color: var(--date-picker--icon--color);
  }
  .date-picker > [data-slot="field"] > [data-slot="separator"] ~ :is([data-slot="name"], [data-slot="control"]) {
    grid-column: 3;
  }
  .date-picker > [data-slot="field"] > [data-slot="separator"] ~ [data-slot="name"] {
    padding-inline-start: var(--date-picker--padding);
  }
  /* Two dates and the button need about this much. With less, the end goes under the start. */
  @container (max-width: 24em) {
    .date-picker[data-range] > [data-slot="field"] {
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-rows: repeat(2, auto minmax(var(--date-picker--height), auto));
    }
    .date-picker[data-range] > [data-slot="field"]::after {
      grid-row: 1 / -1;
    }
    .date-picker[data-range] > [data-slot="field"] > [data-slot="name"] {
      grid-column: 1 / -1;
      padding: 0.5rem var(--date-picker--padding) 0;
    }
    .date-picker[data-range] > [data-slot="field"] > [data-slot="control"] {
      grid-row: 2;
    }
    .date-picker[data-range] > [data-slot="field"] > [data-slot="separator"] {
      display: none;
    }
    .date-picker[data-range] > [data-slot="field"] > [data-slot="separator"] ~ [data-slot="name"] {
      grid-row: 3;
      /* With the dash gone, a line keeps the two apart. */
      border-block-start: 1px solid var(--date-picker--border-color);
    }
    .date-picker[data-range] > [data-slot="field"] > [data-slot="separator"] ~ [data-slot="control"] {
      grid-row: 4;
      grid-column: 1;
    }
  }

  /* The line. It keeps its height while it's empty, so nothing moves as the script starts. */
  .date-picker > [data-slot="message"] {
    min-block-size: 1.5em;
    margin: var(--date-picker--message--gap) 0 0;
    color: var(--date-picker--message--color);
    font-size: var(--date-picker--message--font-size);
    line-height: 1.5;
    overflow-wrap: break-word;
  }

  /* The popup is as wide as its Calendar, and never wider than the screen. */
  .date-picker > [data-slot="field"] > .popover {
    width: max-content;
    max-width: calc(100vw - 2rem);
  }

  /* States. Each reads the attribute that exposes it, so what people see and what assistive
     technologies report can't drift apart. */
  @media (hover: hover) {
    .date-picker > [data-slot="field"]:where(:not(:has(> [data-slot="control"]:is(:disabled, [readonly])))):hover {
      --date-picker--border-color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    }
    .date-picker > [data-slot="field"] > [data-slot="toggle"]:enabled:hover {
      background-color: var(--date-picker--toggle--hover--background);
    }
  }
  .date-picker > [data-slot="field"] > :is([data-slot="control"], [data-slot="toggle"]):focus-visible {
    z-index: 1;
    outline: 2px solid var(--color--focus);
    outline-offset: 1px;
  }
  .date-picker > [data-slot="field"]:has(> [data-slot="control"][readonly])::after {
    /* Dashed, so it reads as something you can't change, while the date keeps its contrast. */
    border-style: dashed;
  }
  /* A thicker border, drawn over the inputs, so the field doesn't grow. */
  .date-picker > [data-slot="field"]:has(> [data-slot="control"][aria-invalid="true"]) {
    --date-picker--border-color: var(--color--error-text);
    --date-picker--border-width: 2px;
  }
  /* In a range, a line under the end that's wrong. */
  .date-picker[data-range] > [data-slot="field"] > [data-slot="control"][aria-invalid="true"] {
    padding-block-start: 4px;
    border-block-end: 4px solid var(--color--error-text);
    border-radius: 0;
  }
  .date-picker[data-range] > [data-slot="field"] > [data-slot="control"][aria-invalid="true"]:nth-of-type(1) {
    border-end-start-radius: var(--date-picker--radius);
  }
  .date-picker > [data-slot="message"][data-error] {
    color: var(--color--error-text);
  }
  .date-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
    opacity: 0.5;
  }
  .date-picker > [data-slot="field"] > :disabled {
    cursor: not-allowed;
  }

  /* On touch screens, the text is at least 16px, or Safari on iOS zooms in when an input gets
     focus, and the button's hit area reaches past it to 44px. */
  @media (any-pointer: coarse) {
    .date-picker > [data-slot="field"] > [data-slot="control"] {
      font-size: max(var(--date-picker--font-size), 1rem);
    }
    .date-picker > [data-slot="field"] > [data-slot="toggle"]::after {
      content: "";
      position: absolute;
      inset: min(0px, (var(--date-picker--height) - 2.75rem) / 2);
    }
  }

  /* With more contrast, the border and the icon are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .date-picker {
      --date-picker--border-color: var(--color--neutral-text);
      --date-picker--icon--color: var(--color--neutral-text);
      --date-picker--message--color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .date-picker > [data-slot="field"] > :is([data-slot="control"], [data-slot="toggle"]):focus-visible {
      outline-color: Highlight;
    }
    .date-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
      opacity: 1;
      color: GrayText;
    }
    .date-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled)::after {
      border-color: GrayText;
    }
  }
}
```

```ts [DatePicker.test.ts]
import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import type { DateRange } from "../calendar/Calendar.vue";
import { addDays } from "../calendar/dates";
import Field from "../field/Field.vue";
import DatePicker from "./DatePicker.vue";
import { fieldText, readDate } from "./parse";

// jsdom has no Popover API, so these stand in for what the Popover needs, as its own tests do:
// showing and hiding, with `beforetoggle` at once and `toggle` a task later, a `popovertarget`
// button, and the close the browser makes after a press outside.
const shown = new Set<HTMLElement>();
function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null) {
  const oldState = newState === "open" ? "closed" : "open";
  const fire = (type: string) => el.dispatchEvent(Object.assign(new Event(type), { newState, oldState, source }));
  fire("beforetoggle");
  if (newState === "open") {
    shown.add(el);
  } else {
    shown.delete(el);
  }
  el.style.display = newState === "open" ? "flex" : "";
  setTimeout(() => fire("toggle"));
}
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    if (!shown.has(this)) {
      toggle(this, "open");
    }
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (shown.has(this)) {
      toggle(this, "closed");
    }
  };
  document.addEventListener("click", (event) => {
    const invoker = (event.target as Element).closest("[popovertarget]");
    const target = document.getElementById(invoker?.getAttribute("popovertarget") ?? "");
    if (target) {
      queueMicrotask(() => toggle(target, shown.has(target) ? "closed" : "open", invoker));
    }
  });
  document.addEventListener("pointerup", ({ target }) => {
    for (const el of shown) {
      if (!el.contains(target as Node) && !(target as Element).closest(`[popovertarget="${el.id}"]`)) {
        queueMicrotask(() => el.hidePopover());
      }
    }
  });
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  shown.clear();
  document.body.innerHTML = "";
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const TODAY = "2026-12-23";
const NAME = "Delivery date";
type Props = Record<string, unknown>;

/** A date with its label, or a range with its group's name, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    props.range ? undefined : h("label", { for: "date" }, NAME),
    h(DatePicker, { id: "date", name: "date", today: TODAY, ...(props.range === true && { "aria-label": "Stay" }), ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first: string | DateRange = given.range ? { start: "", end: "" } : "") {
  const value = ref<string | DateRange>(first);
  const props = reactive(given);
  const changes = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string | DateRange) => {
        changes(next);
        value.value = next;
      },
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, user: userEvent.setup(), app, ...page };
}

const inputs = () => screen.getAllByRole<HTMLInputElement>("textbox");
const input = () => screen.getByRole<HTMLInputElement>("textbox");
const start = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Start date" });
const end = () => screen.getByRole<HTMLInputElement>("textbox", { name: "End date" });
const line = () => document.getElementById("date-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="toggle"]')!;
const popup = () => document.querySelector<HTMLElement>(".popover")!;
const day = (date: string) => popup().querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("date");

/** Opens the calendar and waits for focus to move in. */
async function openIt(user: ReturnType<typeof userEvent.setup>) {
  await user.click(button());
  await waitFor(() => expect(popup()).toContainElement(document.activeElement as HTMLElement));
}
/** The first value comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
const closed = () => waitFor(() => expect(popup()).toHaveAttribute("data-state", "closed"));
/** Types a date in place of the one there, and leaves the field. */
async function enter(user: ReturnType<typeof userEvent.setup>, el: HTMLElement, text: string) {
  await user.clear(el);
  if (text) {
    await user.type(el, text);
  }
  await fireEvent.blur(el);
  await user.click(document.body);
}

const CLOSED = [{ weekdays: [7], reason: "Closed on Sundays" }, { start: "2026-12-25", reason: "Closed for Christmas" }];

describe("DatePicker", () => {
  describe("typing", () => {
    it("date-picker/typing-works: takes a typed date, with no need for the calendar", async () => {
      const { user, value } = await setup();
      await user.tab();
      expect(input()).toHaveFocus();
      await user.keyboard("12/31/2026");
      await user.tab();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");
      expect(popup()).toHaveAttribute("data-state", "closed");
    });

    it("date-picker/says-format: shows an example under the field, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, 12/31/2026");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it.each([
      ["en-US", "3/4/2026", "2026-03-04"],
      ["en-GB", "3/4/2026", "2026-04-03"],
      ["de-DE", "3.4.2026", "2026-04-03"],
      ["ko-KR", "2026. 3. 4.", "2026-03-04"],
      ["fa-IR", "۱۴۰۵/۱۰/۲", "2026-12-23"],
      ["fa-IR", "1405/10/2", "2026-12-23"],
      ["ar-EG", "٣١/١٢/٢٠٢٦", "2026-12-31"],
      ["th-TH", "31/12/2569", "2026-12-31"],
    ])("date-picker/locale-order: in %s, reads %s as %s", async (locale, text, date) => {
      const { user, value } = await setup({ locale });
      await enter(user, input(), text);
      expect(value.value).toBe(date);
      expect(input()).toHaveValue(fieldText(date, locale));
    });

    it.each([
      ["12/31/2026", "en-US"],
      ["12-31-2026", "en-US"],
      ["12.31.2026", "en-US"],
      ["12 31 2026", "en-US"],
      ["12312026", "en-US"],
      ["123126", "en-US"],
      ["12/31/26", "en-US"],
      ["Dec 31, 2026", "en-US"],
      ["31 december 2026", "en-US"],
      ["Thursday, December 31st, 2026", "en-US"],
      ["2026-12-31", "en-US"],
      ["2026/12/31", "en-US"],
      ["１２/３１/２０２６", "en-US"],
      ["2026-12-31", "de-DE"],
      ["31. Dezember 2026", "de-DE"],
      ["2026-12-31", "fa-IR"],
      ["2026-12-31", "am-ET-u-ca-ethiopic"],
      ["31 בדצמבר 2026", "he-IL"],
      ["31 tháng 12, 2026", "vi-VN"],
      ["2026年12月31日", "ja-JP"],
    ])("date-picker/forgiving-formats: reads %s in %s", (text, locale) => {
      expect(readDate(text, locale, { today: TODAY })).toBe("2026-12-31");
    });

    it("date-picker/forgiving-formats: reads YYYY-MM-DD in the language's own calendar, once it's centuries away in ours", () => {
      expect(readDate("1405-10-02", "fa-IR", { today: TODAY })).toBe(TODAY);
    });

    it("date-picker/forgiving-formats: reads a short year as the closest to today, inside the limits first", async () => {
      expect(readDate("1/2/85", "en-US", { today: TODAY })).toBe("1985-01-02");
      expect(readDate("1/2/85", "en-US", { today: TODAY, min: TODAY })).toBe("2085-01-02");
      expect(readDate("1/2/70", "en-US", { today: TODAY, max: TODAY })).toBe("1970-01-02");
    });

    it.each(["en-US", "en-GB", "de-DE", "fr-FR", "pl-PL", "ja-JP", "ko-KR", "ar-EG", "fa-IR", "th-TH", "hi-IN", "he-IL", "vi-VN"])(
      "date-picker/forgiving-formats: in %s, reads back every date it writes",
      (locale) => {
        for (let days = 0; days < 800; days += 13) {
          const date = addDays("2025-01-01", days);
          expect(readDate(fieldText(date, locale), locale, { today: TODAY })).toBe(date);
        }
      },
    );

    it.each([
      ["en-US", "2/30/2026", "Enter a real date, like 12/31/2026"],
      ["en-GB", "30/2/2026", "Enter a real date, like 31/12/2026"],
      ["de-DE", "30.2.2026", "Enter a real date, like 31.12.2026"],
      ["en-US", "31/12/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "1/0/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "0/1/2026", "Enter a real date, like 12/31/2026"],
      ["en-US", "tomorrow", "Enter a real date, like 12/31/2026"],
      ["en-US", "12/31", "Enter a real date, like 12/31/2026"],
      ["en-US", "ju 3 2026", "Enter a real date, like 12/31/2026"],
    ])("date-picker/never-guesses: in %s, %s is an error, and its text stays", async (locale, text, error) => {
      const { user, value } = await setup({ locale }, "2026-12-01");
      await enter(user, input(), text);
      expect(value.value).toBe("");
      expect(input()).toHaveValue(text);
      expect(line()).toHaveTextContent(error);
      expect(sent()).toEqual([""]);
    });

    it("date-picker/never-guesses: takes text of any length without hanging", async () => {
      const began = performance.now();
      for (const text of ["1".repeat(1e5), "a".repeat(1e5), "1/".repeat(5e4)]) {
        expect(readDate(text, "en-US", { today: TODAY })).toBeUndefined();
      }
      expect(performance.now() - began).toBeLessThan(2000);
    });

    it("date-picker/leaves-text-alone: changes nothing while people type, and never moves focus", async () => {
      const { user } = await setup({ range: true });
      await user.click(start());
      let typed = "";
      for (const key of "1-2-2027") {
        await user.keyboard(key);
        typed += key;
        expect(start()).toHaveValue(typed);
        expect(start()).toHaveFocus();
      }
    });

    it("date-picker/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup();
      await user.type(input(), "13/1/2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");

      await user.clear(input());
      expect(input()).not.toHaveAttribute("aria-invalid");
      // The same text again fires no change, and it's as wrong as it was.
      await user.type(input(), "13/1/2026");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      // It's still wrong on the next key, so it still says so.
      await user.type(input(), "{Backspace}");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter a real date, like 12/31/2026");
      await user.clear(input());
      await user.type(input(), "12/1/2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(line()).toHaveTextContent("For example, 12/31/2026");
    });

    it("date-picker/validate-late: leaving the start never marks an end people are still typing", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      await user.type(end(), "12/2");
      expect(end()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(start()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/validate-late: an end before its start is no error while people type it", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      await user.type(end(), "12/2/2026");
      expect(end()).not.toHaveAttribute("aria-invalid");
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      await user.tab();
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter an end date on or after the start date");
    });

    it.each([
      ["end", start, end],
      ["start", end, start],
    ])("date-picker/validate-late: once a missing %s is given, clearing it to type another shows no error", async (_, given, missing) => {
      const { user } = await setup({ range: true });
      await enter(user, given(), "12/28/2026");
      formOf().checkValidity();
      await nextTick();
      expect(missing()).toHaveAttribute("aria-invalid", "true");
      await enter(user, missing(), "12/28/2026");
      expect(missing()).not.toHaveAttribute("aria-invalid");
      await user.clear(missing());
      expect(missing()).toHaveFocus();
      expect(missing()).not.toHaveAttribute("aria-invalid");
      // The next check says it again.
      formOf().checkValidity();
      await nextTick();
      expect(missing()).toHaveAttribute("aria-invalid", "true");
    });

    it("date-picker/validate-late: a check that found a wrong end says nothing as people clear it", async () => {
      const { user } = await setup({ range: true, max: "2026-12-31" });
      await enter(user, start(), "12/28/2026");
      await enter(user, end(), "1/5/2050");
      formOf().checkValidity();
      await user.clear(end());
      expect(end()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/reads-back: says the date in words, with its weekday", async () => {
      const { user } = await setup();
      await enter(user, input(), "12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
    });

    it("date-picker/reads-back: says one end of a range, then both", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "12/28/2026");
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      await enter(user, end(), "12/31/2026");
      expect(line()).toHaveTextContent(/^December 28 – 31, 2026$/);
    });
  });

  describe("limits", () => {
    it.each([
      ["12/1/2026", "Enter 12/10/2026 or later"],
      ["1/20/2027", "Enter 1/10/2027 or earlier"],
      ["12/27/2026", "Closed on Sundays"],
      ["12/25/2026", "Closed for Christmas"],
    ])("date-picker/error-text: for %s, says %s", async (text, error) => {
      const { user, value } = await setup({ min: "2026-12-10", max: "2027-01-10", unavailable: CLOSED });
      await enter(user, input(), text);
      expect(line()).toHaveTextContent(error);
      expect(value.value).toBe("");
    });

    it("date-picker/error-look: an error is in words, beside its color", async () => {
      const { user } = await setup();
      await enter(user, input(), "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).toHaveTextContent("Enter a real date, like 12/31/2026");
    });

    it("date-picker/same-limits: refuses exactly the days the calendar does", async () => {
      const limits = { min: "2026-12-04", max: "2026-12-29", unavailable: [...CLOSED, { start: "2026-12-14", end: "2026-12-16", reason: "Full" }] };
      const { user, value } = await setup(limits);
      await openIt(user);
      const days = [...popup().querySelectorAll<HTMLElement>("[data-date]")];
      const refused = new Set([...popup().querySelectorAll<HTMLElement>('[data-date][aria-disabled="true"]')].map((el) => el.dataset.date));
      expect(days).toHaveLength(31);
      expect(refused).toContain("2026-12-15");
      for (const { dataset } of days) {
        await fireEvent.update(input(), fieldText(dataset.date!, "en-US"));
        await fireEvent.change(input());
        expect(value.value, dataset.date).toBe(refused.has(dataset.date) ? "" : dataset.date);
      }
    });

    it("date-picker/same-limits: a range can't run over a closed day, unless acrossUnavailable lets it", async () => {
      const { user, value, props } = await setup({ range: true, unavailable: CLOSED });
      await enter(user, start(), "12/24/2026");
      await enter(user, end(), "12/26/2026");
      expect(line()).toHaveTextContent("Some of these dates are unavailable");
      expect(value.value).toEqual({ start: "", end: "" });
      expect(end()).toHaveAttribute("aria-invalid", "true");

      props.acrossUnavailable = true;
      await nextTick();
      expect(line()).not.toHaveAttribute("data-error");
      await fireEvent.change(end());
      expect(value.value).toEqual({ start: "2026-12-24", end: "2026-12-26" });
    });

    it("date-picker/same-limits: checks a range of centuries at once", async () => {
      const { user } = await setup({ range: true, unavailable: CLOSED });
      await enter(user, start(), "1/1/1000");
      const began = performance.now();
      await enter(user, end(), "1/1/9000");
      expect(performance.now() - began).toBeLessThan(1500);
      expect(line()).toHaveTextContent("Some of these dates are unavailable");
    });

    it("date-picker/same-limits: a limit that changes while the page is open counts at once", async () => {
      const { props } = await setup({}, "2026-12-23");
      expect(input().validity.valid).toBe(true);
      props.max = "2026-12-10";
      await nextTick();
      expect(line()).toHaveTextContent("Enter 12/10/2026 or earlier");
      expect(input().validationMessage).toBe("Enter 12/10/2026 or earlier");

      props.max = "2026-12-31";
      await nextTick();
      expect(line()).toHaveTextContent("Wednesday, December 23, 2026");
      expect(input().validity.valid).toBe(true);
    });
  });

  describe("the calendar", () => {
    it("date-picker/opens-by-button: opens on the button, and never on focus or typing", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("12/3{ArrowDown}");
      expect(popup()).toHaveAttribute("data-state", "closed");
      await openIt(user);
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it.each([
      ["the picked day", {}, "2027-02-03", "2027-02-03"],
      ["today, with no date", {}, "", TODAY],
      ["the start of a range", { range: true }, { start: "2027-02-03", end: "2027-02-05" }, "2027-02-03"],
    ])("date-picker/opens-on-day: puts focus on %s", async (_, props, value, date) => {
      const { user } = await setup(props, value);
      await openIt(user);
      expect(day(date)).toHaveFocus();
    });

    it("date-picker/opens-on-day: opens on the date just typed, and on the one end typed", async () => {
      const { user } = await setup({ range: true });
      await enter(user, end(), "3/15/2027");
      await openIt(user);
      expect(day("2027-03-15")).toBeInTheDocument();
    });

    it.each([
      ["2 centuries past a limit", "1/5/2250"],
      ["a day past a limit", "1/16/2027"],
      ["on a closed day", "12/27/2026"],
    ])("date-picker/opens-on-day: a refused date isn't picked, so %s it opens on today", async (_, text) => {
      const { user } = await setup({ min: "2026-12-01", max: "2027-01-15", unavailable: CLOSED });
      await enter(user, input(), text);
      await openIt(user);
      expect(day(TODAY)).toHaveFocus();
    });

    it("date-picker/opens-on-day: a range that isn't right yet opens on the end that is", async () => {
      const { user } = await setup({ range: true, max: "2027-06-30" });
      await enter(user, start(), "1/5/2050");
      await openIt(user);
      expect(day(TODAY)).toHaveFocus();
      await user.keyboard("{Escape}");
      await closed();
      await enter(user, end(), "3/15/2027");
      await openIt(user);
      expect(day("2027-03-15")).toBeInTheDocument();
    });

    it("date-picker/opens-on-day: a value the app set past a limit is still the picked day", async () => {
      const { user } = await setup({ max: "2026-12-10" }, "2026-12-24");
      await openIt(user);
      expect(day("2026-12-24")).toHaveFocus();
    });

    it.each([
      ["xs", "sm"],
      ["md", "md"],
      ["xl", "lg"],
    ])("sizes the calendar with the field: %s has a calendar of %s", async (size, calendar) => {
      await setup({ size });
      expect(popup().querySelector(".calendar")).toHaveAttribute("data-size", calendar);
    });

    it("date-picker/closes-on-pick: closes on a picked day, and on the one that's already picked", async () => {
      const { user, value, changes } = await setup();
      await openIt(user);
      await user.click(day("2026-12-31"));
      await closed();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");

      await openIt(user);
      await user.keyboard("{Enter}");
      await closed();
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
    });

    it("date-picker/closes-on-pick: a range closes on its second press", async () => {
      const { user, value, changes } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      await nextTick();
      expect(popup()).toHaveAttribute("data-state", "open");
      await user.click(day("2026-12-31"));
      await closed();
      expect(value.value).toEqual({ start: "2026-12-28", end: "2026-12-31" });
      expect([start().value, end().value]).toEqual(["12/28/2026", "12/31/2026"]);
      expect(changes).toHaveBeenCalledOnce();
    });

    it.each([
      ["a pick", () => day("2026-12-31").click()],
      ["Escape", () => userEvent.keyboard("{Escape}")],
      ["Close", () => within(popup()).getByRole("button", { name: "Close" }).click()],
    ])("date-picker/returns-focus: focus is on the button after %s", async (_, close) => {
      const { user } = await setup();
      await openIt(user);
      await close();
      await closed();
      expect(button()).toHaveFocus();
    });

    // Safari doesn't focus a button on a press, and neither does click() here.
    it("date-picker/returns-focus: the button takes focus on a press, so there's one to come back to", async () => {
      await setup();
      button().click();
      expect(button()).toHaveFocus();
    });

    it("date-picker/outside-press: a press outside closes it, and leaves focus there", async () => {
      const { user } = await setup();
      await openIt(user);
      await user.click(screen.getByRole("button", { name: "Send" }));
      await closed();
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    });

    it("date-picker/unavailable-stays-open: pressing a closed day keeps it open, with its reason", async () => {
      const { user, value } = await setup({ unavailable: CLOSED });
      await openIt(user);
      await user.click(day("2026-12-25"));
      await nextTick();
      expect(popup()).toHaveAttribute("data-state", "open");
      expect(popup()).toHaveTextContent("Closed for Christmas");
      expect(value.value).toBe("");
    });
  });

  describe("a range", () => {
    it("date-picker/range-labels: each end has an input with a visible label", async () => {
      await setup({ range: true });
      expect(inputs().map((el) => el.labels?.[0]?.textContent)).toEqual(["Start date", "End date"]);
      expect(inputs().map((el) => el.id)).toEqual(["date", "date-end"]);
    });

    it.each(["start", "end"])("date-picker/range-order: an end before its start is wrong on the end, whether people left the %s last", async (last) => {
      const { user, value } = await setup({ range: true });
      const steps: Array<[() => HTMLElement, string]> = [[start, "12/31/2026"], [end, "12/28/2026"]];
      for (const [el, text] of last === "end" ? steps : steps.toReversed()) {
        await enter(user, el(), text);
      }
      expect(line()).toHaveTextContent("Enter an end date on or after the start date");
      expect(end()).toHaveAttribute("aria-invalid", "true");
      expect(start()).not.toHaveAttribute("aria-invalid");
      expect([start().value, end().value]).toEqual(["12/31/2026", "12/28/2026"]);
      expect(value.value).toEqual({ start: "", end: "" });
    });

    it.each([
      ["end", start, end, "Enter an end date"],
      ["start", end, start, "Enter a start date"],
    ])("date-picker/range-missing: stops the form, and says the %s is missing once it's checked", async (_, given, missing, error) => {
      const { user } = await setup({ range: true });
      await enter(user, given(), "12/28/2026");
      expect(formOf().matches(":invalid")).toBe(true);
      expect(line()).toHaveTextContent("Monday, December 28, 2026");
      expect(formOf().reportValidity()).toBe(false);
      await nextTick();
      expect(line()).toHaveTextContent(error);
      expect(missing()).toHaveAttribute("aria-invalid", "true");
      expect(given()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/range-abandoned: a calendar closed halfway changes nothing, and starts fresh", async () => {
      const { user, changes } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      await user.keyboard("{Escape}");
      await closed();
      expect(changes).not.toHaveBeenCalled();
      expect(start()).toHaveValue("");

      await openIt(user);
      expect(popup().querySelector("[data-picking]")).toBeNull();
      expect(day(TODAY)).toHaveFocus();
    });
  });

  describe("language", () => {
    it("date-picker/language: the line has its language, and labels are the app's", async () => {
      await setup({ locale: "de-DE", labels: { example: "Zum Beispiel {date}", open: "Datum wählen" } });
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(line()).toHaveTextContent("Zum Beispiel 31.12.2026");
      expect(button()).toHaveAccessibleName("Datum wählen");
    });

    it("date-picker/language: a new locale writes the same date again", async () => {
      const { props, value, changes } = await setup({}, "2026-12-23");
      props.locale = "en-GB";
      await nextTick();
      expect(input()).toHaveValue("23/12/2026");
      expect(input().validationMessage).toBe("");
      expect(line()).toHaveTextContent(/^Wednesday,? 23 December 2026$/);
      expect(value.value).toBe("2026-12-23");
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/language: a new locale writes both ends of a range again", async () => {
      const { props } = await setup({ range: true }, { start: "2026-12-05", end: "2026-12-07" });
      props.locale = "en-GB";
      await nextTick();
      expect([start().value, end().value]).toEqual(["05/12/2026", "07/12/2026"]);
      expect(formOf().checkValidity()).toBe(true);
    });

    it("date-picker/language: a new locale keeps a refused date's day, and text that isn't a date", async () => {
      const { user, props } = await setup({ range: true, max: "2026-12-10" });
      await enter(user, start(), "12/11/2026");
      await enter(user, end(), "soon");
      props.locale = "en-GB";
      await nextTick();
      expect([start().value, end().value]).toEqual(["11/12/2026", "soon"]);
      expect(line()).toHaveTextContent("Enter 10/12/2026 or earlier");
    });
  });

  describe("before the script", () => {
    /** The page as the server sent it. */
    async function served(render_: () => ReturnType<typeof h>) {
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      return root;
    }
    /** What a page's script does as it starts. */
    async function hydrate(root: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(root);
      await nextTick();
      expect(errors).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }
    const native = (id: string) => document.getElementById(id) as HTMLInputElement;

    it("date-picker/before-script: is a native date field, with its limits and its name", async () => {
      await served(() => form({ modelValue: "2026-12-23", min: "2026-12-01", max: "2026-12-31", required: true }));
      expect(native("date")).toHaveAttribute("type", "date");
      expect(native("date")).toHaveAttribute("min", "2026-12-01");
      expect(native("date")).toHaveAttribute("max", "2026-12-31");
      expect(native("date")).toBeRequired();
      expect(button()).toBeNull();
      expect(popup()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toEqual(["2026-12-23"]);

      await fireEvent.update(native("date"), "2026-12-24");
      expect(sent()).toEqual(["2026-12-24"]);
    });

    it("date-picker/before-script: a range is two of them, under one name", async () => {
      await served(() => form({ range: true, modelValue: { start: "2026-12-23", end: "2026-12-24" } }));
      expect(native("date-end")).toHaveAttribute("type", "date");
      expect(sent()).toEqual(["2026-12-23", "2026-12-24"]);
    });

    it("date-picker/keeps-early-date: a date entered before the script becomes the value, once", async () => {
      const changes = vi.fn();
      const app = () => form({ "onUpdate:modelValue": changes });
      const root = await served(app);
      const field = native("date");
      await fireEvent.update(field, "2026-12-31");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
      expect(native("date")).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue("12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
      expect(sent()).toEqual(["2026-12-31"]);
      client.unmount();
    });

    it("date-picker/keeps-early-date: keeps both ends of a range", async () => {
      const changes = vi.fn();
      const app = () => form({ range: true, modelValue: { start: "", end: "" }, "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(native("date"), "2026-12-28");
      await fireEvent.update(native("date-end"), "2026-12-31");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith({ start: "2026-12-28", end: "2026-12-31" });
      client.unmount();
    });

    it("date-picker/keeps-early-date: one that's refused stays, with its error", async () => {
      const app = () => form({ unavailable: CLOSED });
      const root = await served(app);
      await fireEvent.update(native("date"), "2026-12-25");
      const client = await hydrate(root, app);
      expect(native("date")).toHaveValue("12/25/2026");
      expect(line()).toHaveTextContent("Closed for Christmas");
      expect(sent()).toEqual([""]);
      client.unmount();
    });

    it("date-picker/keeps-early-date: a cleared field stays empty, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: "2026-12-23", "onUpdate:modelValue": changes });
      const root = await served(app);
      const client = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(native("date")).toHaveValue("12/23/2026");
      client.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(native("date"), "");
      const cleared = await hydrate(again, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      cleared.unmount();
    });
  });

  describe("value and form", () => {
    it("date-picker/iso-dates: every date in and out is YYYY-MM-DD", async () => {
      const { user, changes } = await setup({ locale: "de-DE", min: "2026-12-01" }, "2026-12-24");
      expect(input()).toHaveValue("24.12.2026");
      await enter(user, input(), "31.12.2026");
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-31");
    });

    it("date-picker/controllable: reports each change once, and is empty while the text isn't a date", async () => {
      const { user, changes, value } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      await enter(user, input(), "Dec 31 2026");
      expect(changes.mock.calls).toEqual([["2026-12-31"]]);
      await enter(user, input(), "nope");
      await enter(user, input(), "nope again");
      expect(changes.mock.calls).toEqual([["2026-12-31"], [""]]);

      value.value = "2027-01-02";
      await nextTick();
      expect(input()).toHaveValue("1/2/2027");
      expect(line()).toHaveTextContent("Saturday, January 2, 2027");
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("date-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), input(), "12/31/2026");
      expect(line()).toHaveTextContent("Thursday, December 31, 2026");
      expect(sent()).toEqual(["2026-12-31"]);
    });

    it("date-picker/controllable: a value past a limit stays, with its error at once", async () => {
      const { changes } = await setup({ max: "2026-12-10" }, "2026-12-24");
      expect(input()).toHaveValue("12/24/2026");
      expect(line()).toHaveTextContent("Enter 12/10/2026 or earlier");
      expect(input()).toBeInvalid();
      expect(sent()).toEqual(["2026-12-24"]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/controllable: shows an end the app changes in place, in a range people typed too", async () => {
      const { user, value } = await setup({ range: true });
      await enter(user, start(), "12/24/2026");
      await enter(user, end(), "12/26/2026");
      (value.value as DateRange).start = "2026-12-20";
      await nextTick();
      expect(start()).toHaveValue("12/20/2026");
      expect(sent()).toEqual(["2026-12-20", "2026-12-26"]);
    });

    it("date-picker/controllable: a preset set while the calendar is halfway through a range wins", async () => {
      const { user, value } = await setup({ range: true });
      await openIt(user);
      await user.click(day("2026-12-28"));
      value.value = { start: "2027-01-04", end: "2027-01-08" };
      await nextTick();
      expect([start().value, end().value]).toEqual(["1/4/2027", "1/8/2027"]);
      expect(sent()).toEqual(["2027-01-04", "2027-01-08"]);
    });

    it.each(["en-US", "de-DE", "fa-IR", "ar-EG"])("date-picker/submits-iso: sends YYYY-MM-DD in %s", async (locale) => {
      await setup({ locale }, "2026-12-31");
      expect(sent()).toEqual(["2026-12-31"]);
    });

    it("date-picker/submits-iso: sends the date when Enter follows the last digit at once", async () => {
      let data: Array<FormDataEntryValue> = [];
      await setup({ max: "2026-12-31" }, "2027-05-05");
      formOf().addEventListener("submit", () => (data = sent()));
      // Enter fires `change` and submits in one task, before any render.
      input().value = "12/30/2026";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toEqual(["2026-12-30"]);
    });

    it("date-picker/submits-iso: never sends the old date once the text is another", async () => {
      const { user } = await setup({}, "2026-12-24");
      await user.type(input(), "{Backspace}");
      expect(sent()).not.toEqual(["2026-12-24"]);
    });

    it("date-picker/submits-iso: a range sends both ends under one name, read-only sends, disabled doesn't", async () => {
      const { props } = await setup({ range: true }, { start: "2026-12-28", end: "2026-12-31" });
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
      props.readonly = true;
      await nextTick();
      expect(button()).toBeNull();
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
      props.readonly = false;
      props.disabled = true;
      await nextTick();
      expect(button()).toBeDisabled();
      expect(sent()).toEqual([]);
    });

    it("date-picker/submits-iso: sends its dates to the form it names, from outside it", async () => {
      const values = { modelValue: { start: "2026-12-28", end: "2026-12-31" }, "aria-label": "Stay" };
      render({
        render: () => [h("form", { id: "booking" }), h(DatePicker, { id: "date", name: "date", form: "booking", range: true, ...values })],
      });
      await nextTick();
      expect(sent()).toEqual(["2026-12-28", "2026-12-31"]);
    });

    it("date-picker/same-date: Intl is in the time zone the test asked for", async () => {
      const zone = process.env.TZ;
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    });

    it("date-picker/same-date: the same date is typed, picked and sent", async () => {
      const { user, value } = await setup();
      await enter(user, input(), "12/31/2026");
      expect([value.value, ...sent()]).toEqual(["2026-12-31", "2026-12-31"]);
      await enter(user, input(), "");
      expect(value.value).toBe("");
      await openIt(user);
      await user.click(day("2026-12-31"));
      await closed();
      expect([value.value, ...sent()]).toEqual(["2026-12-31", "2026-12-31"]);
    });

    it("date-picker/form-reset: a reset brings back the first value", async () => {
      const { user, value, changes } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      changes.mockClear();
      formOf().reset();
      await waitFor(() => expect(input()).toHaveValue("12/24/2026"));
      expect(value.value).toBe("2026-12-24");
      expect(sent()).toEqual(["2026-12-24"]);
      expect(changes).toHaveBeenCalledExactlyOnceWith("2026-12-24");
    });

    it("date-picker/form-reset: clears refused text and its error, with a value that never changed", async () => {
      const { user } = await setup();
      await enter(user, input(), "nope");
      formOf().reset();
      await waitFor(() => expect(line()).toHaveTextContent("For example, 12/31/2026"));
      expect(input()).toHaveValue("");
      expect(input()).toBeValid();
    });

    it("date-picker/form-reset: keeps the first value when nothing changed", async () => {
      const { changes } = await setup({}, "2026-12-24");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("12/24/2026");
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/form-reset: brings back a range the app changed in place, each time", async () => {
      const first = { start: "2026-12-24", end: "2026-12-26" };
      const { value } = await setup({ range: true }, { ...first });
      for (const start of ["2026-12-20", "2026-12-21"]) {
        (value.value as DateRange).start = start;
        await nextTick();
        formOf().reset();
        await waitFor(() => expect(value.value).toEqual(first));
      }
    });

    it("date-picker/form-reset: says nothing when a range has its first dates, in another object", async () => {
      const { value, changes } = await setup({ range: true }, { start: "2026-12-24", end: "2026-12-26" });
      value.value = { start: "2026-12-24", end: "2026-12-26" };
      await nextTick();
      formOf().reset();
      await afterReset();
      expect(changes).not.toHaveBeenCalled();
    });

    it("date-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, "2026-12-24");
      await enter(user, input(), "12/31/2026");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("2026-12-31");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("2026-12-31");
      expect(input()).toHaveValue("12/31/2026");
    });

    it("date-picker/native-validity: an error is the input's own, and stops the form", async () => {
      const { user } = await setup({ max: "2026-12-10" });
      await enter(user, input(), "12/24/2026");
      expect(input().validationMessage).toBe("Enter 12/10/2026 or earlier");
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, input(), "12/9/2026");
      expect(formOf().checkValidity()).toBe(true);
    });

    it("date-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { props, value } = await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      props.required = false;
      props.max = "2026-12-10";
      props.readonly = true;
      value.value = "2026-12-24";
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      expect(line()).toHaveTextContent("Thursday, December 24, 2026");
      expect(input()).not.toHaveAttribute("aria-invalid");
    });
  });

  describe("markup", () => {
    it("date-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "date", label: NAME, hint: "We deliver by noon.", error: "Pick another day", required: true, size: "lg" }, () =>
            h(DatePicker, { name: "date", id: "date", today: TODAY }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("textbox", { name: NAME });
      expect(field).toHaveAccessibleDescription("We deliver by noon. Pick another day For example, 12/31/2026");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".date-picker")).toHaveAttribute("data-size", "lg");
    });

    it("date-picker/root-attributes: classes and attributes land on the root, and id on the first input", async () => {
      await setup({ class: "mine", "data-test": "x", style: "color: red", title: "Hi" });
      const root = document.querySelector(".date-picker")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "date");
    });

    it("date-picker/dev-warnings: warns about a missing name, bad dates and the wrong shape", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[DatePicker]"));
      const { unmount } = await setup({ range: false });
      expect(said()).toEqual([]);
      unmount();
      render(DatePicker, { props: { id: "a", modelValue: "12/31/2026", min: "2026-02-30" } });
      render(DatePicker, { props: { id: "b", modelValue: "2026-12-31", range: true, min: "2027-01-01", max: "2026-01-01" } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read min="2026-02-30"'),
        expect.stringContaining('can\'t read its value, "12/31/2026"'),
        expect.stringContaining("has no name for its two dates"),
        expect.stringContaining("has a min, 2027-01-01, after its max, 2026-01-01"),
        expect.stringContaining('can\'t read its value, "2026-12-31": pass { start, end }'),
      ]);
    });

    it("date-picker/text-input: each date is one native text input", async () => {
      await setup({ range: true });
      expect(inputs()).toHaveLength(2);
      for (const el of inputs()) {
        expect(el).toHaveAttribute("type", "text");
        expect(el).not.toHaveAttribute("role");
      }
      expect(screen.queryByRole("combobox")).toBeNull();
      expect(screen.queryByRole("spinbutton")).toBeNull();
    });

    it("date-picker/named: an input takes its label, and a range is a named group", async () => {
      const { unmount } = await setup();
      expect(input()).toHaveAccessibleName(NAME);
      unmount();
      await setup({ range: true });
      const group = screen.getByRole("group", { name: "Stay" });
      expect(within(group).getByRole("textbox", { name: "Start date" })).toBe(start());
    });

    it("date-picker/described: the line comes after the app's own description, on each input", async () => {
      await setup({ range: true, "aria-describedby": "hint" });
      for (const el of inputs()) {
        expect(el).toHaveAttribute("aria-describedby", "hint date-message");
      }
      expect(line()).toHaveAttribute("id", "date-message");
    });

    it("date-picker/invalid-state: is on the end that's wrong, only while its error shows", async () => {
      const { user } = await setup({ range: true });
      await enter(user, start(), "nope");
      expect(start()).toHaveAttribute("aria-invalid", "true");
      expect(end()).not.toHaveAttribute("aria-invalid");
      await enter(user, start(), "12/28/2026");
      expect(start()).not.toHaveAttribute("aria-invalid");
    });

    it("date-picker/not-live: the line isn't a live region", async () => {
      await setup();
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("date-picker/button-name: says what it does, then the date in full", async () => {
      const { value } = await setup();
      expect(button()).toHaveAccessibleName("Choose date");
      value.value = "2026-12-31";
      await nextTick();
      expect(button()).toHaveAccessibleName("Change date, Thursday, December 31, 2026");
    });

    it("date-picker/button-popup: is a native button after the inputs that says it opens a dialog", async () => {
      await setup({ range: true });
      expect(button().tagName).toBe("BUTTON");
      expect(button()).toHaveAttribute("type", "button");
      expect(button()).toHaveAttribute("aria-haspopup", "dialog");
      expect(end().compareDocumentPosition(button())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("date-picker/popup-named: the popup is a dialog with a name", async () => {
      const { user } = await setup();
      await openIt(user);
      expect(screen.getByRole("dialog", { name: "Choose date" })).toBe(popup());
    });

    it("date-picker/deterministic-dom: renders the same markup, and never replaces an input", async () => {
      const { user, app, container } = await setup({}, "2026-12-24");
      const other = render({ render: app });
      await nextTick();
      expect(other.container.innerHTML.replaceAll(/popover-v-[\d-]+/g, "")).toBe(container.innerHTML.replaceAll(/popover-v-[\d-]+/g, ""));
      other.unmount();
      const field = input();
      await enter(user, field, "12/31/2026");
      await openIt(user);
      await user.click(day("2026-12-30"));
      await closed();
      expect(input()).toBe(field);
      expect(field).toHaveValue("12/30/2026");
    });

    it("date-picker/data-attributes: its parts have data-slot, and the root its size and range", async () => {
      await setup({ range: true, size: "lg" });
      const root = document.querySelector(".date-picker")!;
      expect(root).toHaveAttribute("data-size", "lg");
      expect(root).toHaveAttribute("data-range", "");
      const slots = [...root.querySelectorAll(":scope > [data-slot], :scope > [data-slot] > [data-slot]")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["field", "name", "control", "separator", "name", "control", "toggle", "value", "value", "message"]);
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/), for a button that names the picked date, and where focus goes as the calendar opens and closes. Behind `date-picker/button-name`, `date-picker/opens-on-day`, `date-picker/closes-on-pick` and `date-picker/returns-focus`. Its dialog is modal, and our popup isn't
- [WAI-ARIA Authoring Practices: Date Picker Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/) and [Date Picker Spin Buttons](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/examples/datepicker-spinbuttons/), for the two other roles a date field could have. The second is marked as deprecated. Behind `date-picker/text-input`
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `aria-invalid`, `aria-describedby` and `aria-haspopup`. Behind `date-picker/invalid-state`, `date-picker/described` and `date-picker/button-popup`
- [HTML Standard: dates](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html), for the format of a date. Behind `date-picker/iso-dates` and `date-picker/submits-iso`
- [HTML Standard: the date field](https://html.spec.whatwg.org/multipage/input.html) and [MDN: `<input type="date">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date), for what people get before the script. Behind `date-picker/before-script` and `date-picker/keeps-early-date`
- [HTML Standard: forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for an error of the input's own and a form's reset. Behind `date-picker/native-validity` and `date-picker/form-reset`
- [HTML Standard: popover](https://html.spec.whatwg.org/multipage/popover.html), for a popup in the top layer that a press outside closes. Behind `date-picker/outside-press`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html), [3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). The last one is behind `date-picker/not-live`, where we chose otherwise
- [MOJ Design Patterns: Date picker](https://design-patterns.service.justice.gov.uk/components/date-picker/), for a text input with a button beside it, days that can't be picked and dates people already know. Behind `date-picker/right-component` and `date-picker/typing-works`
- [USWDS: Date picker](https://designsystem.digital.gov/components/date-picker/) and [Date range picker](https://designsystem.digital.gov/components/date-range-picker/), for the trouble people have with one fixed format, and for a range as two labeled fields. Behind `date-picker/forgiving-formats` and `date-picker/range-labels`
- [GOV.UK Design System: Date input](https://design-system.service.gov.uk/components/date-input/) and [Dates](https://design-system.service.gov.uk/patterns/dates/), for typing a date people know and for errors that say what to enter. Behind `date-picker/right-component` and `date-picker/error-text`
- [Nielsen Norman Group: Date-Input Form Fields](https://www.nngroup.com/articles/date-input/), for dates less than a year away and for showing the format. Behind `date-picker/right-component` and `date-picker/says-format`
- [React Aria: Date and Time Pickers for All](https://react-aria.adobe.com/blog/date-and-time-pickers-for-all), [DatePicker](https://react-aria.adobe.com/DatePicker) and [DateRangePicker](https://react-aria.adobe.com/DateRangePicker), for the case against typed text, and for ranges and languages. It splits a date into segments, and we answer its point by reading the date back in words. Behind `date-picker/reads-back`, `date-picker/never-guesses` and `date-picker/locale-order`
- [Hassell Inclusion: Is `<input type="date">` ready for use?](https://www.hassellinclusion.com/blog/input-type-date-ready-for-use/) and [Adrian Roselli: Maybe You Don't Need a Date Picker](https://adrianroselli.com/2019/07/maybe-you-dont-need-a-date-picker.html), for when the browser's own field is enough. Behind `date-picker/right-component`
