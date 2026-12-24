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
