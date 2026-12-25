<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useId, useTemplateRef, watch, watchEffect } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import { COUNT_PAUSE, usePlacement } from "../select/listbox";
import { earlyTime } from "./early";
import { fieldText, inWords, readTime, timesLike } from "./parse";
import { isTime, listTimes, nextIn, takenBy } from "./times";
import type { UnavailableTimes } from "./times";
import "./time-picker.css";

export type { UnavailableTimes } from "./times";

/** Its words, in the language of `locale`. `{time}`, `{from}`, `{to}` and `{count}` are filled in. */
export interface TimePickerLabels {
  /** The button that shows the times. */
  open: string;
  /** The list. */
  list: string;
  example: string;
  notTime: string;
  tooEarly: string;
  tooLate: string;
  /** A time outside limits that go past midnight. */
  outside: string;
  /** A taken time with no reason of its own. */
  unavailable: string;
  /** How many times are left, as people type. */
  result: string;
  results: string;
}

export interface TimePickerProps {
  /** The input's `id`, which a `<label for>` points at. The other parts' IDs start with it. */
  id: string;
  /** The form sends the time under this name, as `HH:mm`. */
  name?: string;
  /** The `id` of the form it belongs to, when it isn't inside it. */
  form?: string;
  /** The first and the last time people can type or pick. With `min` later than `max`, they go past midnight. */
  min?: string;
  max?: string;
  /** Times people can't type or pick, and why. */
  unavailable?: Array<UnavailableTimes>;
  /** The minutes between the list's times. People can type any minute. */
  interval?: number;
  /** Where the list opens while the field is empty. */
  openAt?: string;
  /** The language, which sets the clock, the words for AM and PM, and the digits. */
  locale?: string;
  required?: boolean;
  disabled?: boolean;
  /** People can read the time and not change it. Its form still sends it. */
  readonly?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  labels?: Partial<TimePickerLabels>;
}

// Attributes go on the root, but for the ones that name and describe the input.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  form,
  min,
  max,
  unavailable = [],
  interval = 30,
  openAt = "09:00",
  locale = "en-US",
  required = false,
  disabled = false,
  readonly = false,
  size = "md",
  labels,
} = defineProps<TimePickerProps>();

/** The time as `HH:mm`. It's `""` for none, and while the text isn't a time people may pick. */
const value = defineModel<string>({ default: "" });

defineSlots<{
  /** The icon in the button that shows the times. */
  icon?: () => unknown;
}>();

const attrs = useAttrs();
// Attrs aren't reactive, so these run on every render.
const ON_INPUT = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !ON_INPUT.has(key)));
const describedBy = () => [attrs["aria-describedby"], `${id}-message`].filter(Boolean).join(" ");
const isInvalid = () =>
  error.value || attrs["aria-invalid"] === true || attrs["aria-invalid"] === "true" ? "true" : undefined;

const root = useTemplateRef<HTMLElement>("root");
const field = useTemplateRef<HTMLElement>("field");
const input = useTemplateRef<HTMLInputElement>("input");
const panel = useTemplateRef<HTMLElement>("panel");
const hidden = useTemplateRef<HTMLInputElement>("hidden");

const words = computed<TimePickerLabels>(() => ({
  open: "Show times",
  list: "Times",
  example: "For example, {time}",
  notTime: "Enter a real time, like {time}",
  tooEarly: "Enter {time} or later",
  tooLate: "Enter {time} or earlier",
  outside: "Enter a time from {from} to {to}",
  unavailable: "Unavailable",
  result: "{count} time",
  results: "{count} times",
  ...labels,
}));
const fill = (sentence: string, values: Record<string, string>) =>
  sentence.replaceAll(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);

const held = computed(() => (isTime(value.value) ? value.value : ""));
const lowest = computed(() => (isTime(min) ? min : undefined));
const highest = computed(() => (isTime(max) ? max : undefined));

// The server can't know what people will type, so it sends the native time field. The script turns
// it into a text field.
const scripted = ref(false);
const early = earlyTime(id);
const firstValue = value.value;

const text = ref(fieldText(held.value, locale));
/** People are still typing, so a new error waits. */
const typing = ref(false);

const reasonFor = (time: string) => {
  const taken = takenBy(time, unavailable);
  return taken ? taken.reason || words.value.unavailable : "";
};

/** What's wrong with a real time, or `""`. A typed time obeys what a picked one does. */
function problemWith(time: string) {
  const from = lowest.value;
  const to = highest.value;
  const isPastMidnight = !!from && !!to && from > to;
  if (isPastMidnight && time < from && time > to) {
    return fill(words.value.outside, { from: fieldText(from, locale), to: fieldText(to, locale) });
  }
  if (!isPastMidnight && from && time < from) {
    return fill(words.value.tooEarly, { time: fieldText(from, locale) });
  }
  if (!isPastMidnight && to && time > to) {
    return fill(words.value.tooLate, { time: fieldText(to, locale) });
  }
  return reasonFor(time);
}
const isFree = (time: string) => !problemWith(time);

const DEFAULT_INTERVAL = 30;
/** Every time of the list, before typing narrows it. */
const allTimes = computed(() =>
  listTimes(lowest.value, highest.value, Number.isInteger(interval) && interval > 0 ? interval : DEFAULT_INTERVAL),
);

/** It's in the evening, so it shows how the language writes one. */
const EXAMPLE = "21:30";
/** A time the field takes, or `""` when they're all taken. People type what an example says. */
const example = computed(() => {
  const free = isFree(EXAMPLE)
    ? EXAMPLE
    : (allTimes.value.toReversed().find(isFree) ?? listTimes(lowest.value, highest.value, 1).find(isFree) ?? "");
  return fieldText(free, locale);
});

/** What the field says now, whether or not people are done typing: the time, a refused one too, and what's wrong. */
const reading = computed(() => {
  if (!text.value.trim()) {
    return { time: "", problem: "" };
  }
  const time = readTime(text.value, locale, isFree);
  if (time) {
    return { time, problem: problemWith(time) };
  }
  return { time: "", problem: example.value ? fill(words.value.notTime, { time: example.value }) : words.value.unavailable };
});
const readValue = computed(() => (reading.value.problem ? "" : reading.value.time));

/** Nothing to fix in a field people can't change, and nothing to read before the script. */
const isLocked = computed(() => disabled || readonly);
const error = computed(() => (scripted.value && !isLocked.value && !typing.value ? reading.value.problem : ""));
/** What stops the form. It's there as people type, and shows only once it's an error. */
const stop = computed(() => (isLocked.value ? "" : reading.value.problem));
/** What the form sends: the value while the field shows it, past a limit too, or else what the field says. */
const sent = computed(() => (held.value && text.value === fieldText(held.value, locale) ? held.value : readValue.value));

/** One thing at a time: what's wrong, or the time in words, or an example. */
const message = computed(() => {
  // Nothing would keep it right before the script, once people change the native field.
  if (!scripted.value) {
    return "";
  }
  const hint = example.value && fill(words.value.example, { time: example.value });
  return error.value || (!typing.value && inWords(sent.value, locale)) || hint;
});

/**
 * Puts the error and the form's time in the page. It runs after each render, and at once after each
 * edit too, since `Enter` submits in the same task as the `change` it causes.
 */
function apply() {
  input.value?.setCustomValidity(stop.value);
  if (hidden.value) {
    hidden.value.value = sent.value;
  }
}
watchEffect(apply, { flush: "post" });

/** The value the app and the field last agreed on. A change that comes back from the app isn't news. */
let settled = value.value;

/** Shows the value, with its error, as the app sets it. */
function showValue() {
  settled = value.value;
  text.value = fieldText(held.value, locale);
  typing.value = false;
}

/** Takes what the field says as the value. Text that's refused stays as people wrote it. */
function settle() {
  typing.value = false;
  // The app's own value, past a limit, is still what the field shows. Only another text ends it.
  const next = sent.value;
  if (readValue.value) {
    text.value = fieldText(readValue.value, locale);
  }
  apply();
  if (next !== value.value) {
    settled = next;
    value.value = next;
  }
}

function onInput(event: Event) {
  const showed = error.value;
  text.value = (event.target as HTMLInputElement).value;
  // An error that's already there stays until the text is right. A new one waits.
  if (!showed || !reading.value.problem) {
    typing.value = true;
  }
  isWhole.value = false;
  active.value = "";
  apply();
  narrow();
}

/** The browser fires no `change` when people type the same text again, and it's still theirs to check. */
function onBlur() {
  closeList();
  if (typing.value) {
    settle();
  }
}

watch([value, () => locale, readValue], ([next, language, right], [last, before]) => {
  if (next !== last && next !== settled) {
    showValue();
    return;
  }
  if (typing.value) {
    return;
  }
  if (language !== before) {
    // The same text can be another time in the new language, or none, so it's written again from its
    // time, a refused one too. Text that never was one stays.
    const time = readTime(text.value, before, isFree);
    text.value = time ? fieldText(time, language) : text.value;
  }
  // A limit moved, and a time it refused is right now.
  if (right && !held.value && right !== settled) {
    settle();
  }
});

let countTimer: ReturnType<typeof setTimeout> | undefined;

// The list. Focus stays in the input, and `aria-activedescendant` names the highlighted time.
const open = ref(false);
/** The highlighted time, or `""`. */
const active = ref("");
/** People asked for the list while nothing in it fits their text, so they get all of it. */
const isWhole = ref(false);

const times = computed(() =>
  typing.value && text.value.trim() && !isWhole.value ? timesLike(text.value, allTimes.value, locale) : allTimes.value,
);
/** Where it opens. A time that's refused counts, so a taken one opens beside the ones that are free. */
const start = computed(() => nextIn(times.value, sent.value || reading.value.time || (isTime(openAt) ? openAt : "")));
const optionId = (time: string) => `${id}-option-${time.replace(":", "")}`;
const optionOf = (time: string) => document.getElementById(optionId(time));

function openList() {
  if (open.value || isLocked.value) {
    return;
  }
  isWhole.value = !times.value.length;
  panel.value?.showPopover?.();
  nextTick(() => {
    place();
    const option = optionOf(start.value);
    if (option && panel.value) {
      panel.value.scrollTop = option.offsetTop;
    }
  });
}
function closeList() {
  clearTimeout(countTimer);
  active.value = "";
  isWhole.value = false;
  if (open.value) {
    panel.value?.hidePopover?.();
  }
}

// An app may lock the field with its list open, as it saves. The list closes before the render that
// takes it away, since a popover that leaves the page says nothing.
watch(isLocked, closeList);

function onBeforetoggle(event: Event) {
  open.value = (event as ToggleEvent).newState === "open";
  listen(open.value);
}

/** Opens the list on what people typed, or closes it when nothing fits, and says how many are left once they pause. */
async function narrow() {
  clearTimeout(countTimer);
  // Autofill types too, without focus, and leaves the list closed.
  if (document.activeElement !== input.value) {
    return;
  }
  await nextTick();
  // `Enter` or leaving the field may have come first.
  if (!text.value.trim() || !times.value.length) {
    closeList();
    return;
  }
  if (document.activeElement !== input.value) {
    return;
  }
  openList();
  countTimer = setTimeout(() => {
    const count = times.value.length;
    announce(fill(count === 1 ? words.value.result : words.value.results, { count: String(count) }));
  }, COUNT_PAUSE);
}

/** Moves the highlight and stops at either end. The first move goes to where the list opens. */
function move(by: number) {
  const at = times.value.indexOf(active.value);
  const last = times.value.length - 1;
  active.value = (at < 0 ? start.value : times.value[Math.min(last, Math.max(0, at + by))]) ?? "";
}
watch(active, (time) => time && optionOf(time)?.scrollIntoView({ block: "nearest" }), { flush: "post" });

/** Takes a time from the list. A taken one keeps the list open, so people can take another. */
function pick(time: string) {
  if (reasonFor(time)) {
    return;
  }
  closeList();
  text.value = fieldText(time, locale);
  settle();
}

const PAGE = 10;
const STEPS = new Map([
  ["ArrowDown", 1],
  ["ArrowUp", -1],
  ["PageDown", PAGE],
  ["PageUp", -PAGE],
]);

// The APG's keys for an editable combobox. Every other key edits the text, as in any text field.
function onKeydown(event: KeyboardEvent) {
  const { key, altKey } = event;
  // Safari ends a composition with an Enter whose keyCode is 229 and isComposing false.
  if (isLocked.value || event.isComposing || event.keyCode === 229) {
    return;
  }
  const step = STEPS.get(key);
  const isArrow = key === "ArrowDown" || key === "ArrowUp";
  if (step && (open.value || isArrow)) {
    event.preventDefault();
    if (altKey && key === "ArrowUp") {
      closeList();
      return;
    }
    const wasOpen = open.value;
    openList();
    if (wasOpen || !altKey) {
      move(step);
    }
  } else if (key === "Enter" && active.value) {
    // People were choosing, so it picks and submits nothing.
    event.preventDefault();
    pick(active.value);
  } else if (key === "Enter") {
    // The browser fires `change` and submits the form next.
    closeList();
  } else if (key === "Tab" && active.value) {
    pick(active.value);
  } else if (key === "Escape" && open.value) {
    // It goes no further, so a Dialog around the field stays open.
    event.preventDefault();
    event.stopPropagation();
    closeList();
  }
}

/** The button keeps focus in the input, which has the keys. */
function onArrow() {
  const wasOpen = open.value;
  input.value?.focus();
  if (wasOpen) {
    closeList();
  } else {
    openList();
  }
}

// The on-screen keyboard covers part of the page while people type, so the list fits what's left.
const { place, listen } = usePlacement({ panel: () => panel.value, anchor: () => field.value, fitKeyboard: true });
const uid = useId();
const anchorName = `--time-picker-${uid}`;

/** A form's reset brings the first value back. It empties the field itself, once this event is over. */
function onReset(event: Event) {
  setTimeout(async () => {
    if (event.defaultPrevented || !input.value || event.target !== input.value.form) {
      return;
    }
    closeList();
    if (value.value !== firstValue) {
      value.value = firstValue;
      await nextTick();
    }
    showValue();
    // The browser emptied the input, and a framework that already has this text draws nothing.
    if (input.value) {
      input.value.value = text.value;
    }
    apply();
  });
}

onMounted(() => {
  scripted.value = true;
  prepareAnnouncer();
  document.addEventListener("reset", onReset);
  // A time people entered before the script is the one they meant, and it goes by the same rules.
  if (early !== undefined && early !== held.value) {
    text.value = fieldText(early, locale);
    settle();
  }

  if (import.meta.env.DEV) {
    const warn = (problem: string) => console.warn(`[TimePicker] ${problem}`, root.value);
    if (!attrs["aria-label"] && !attrs["aria-labelledby"] && !input.value?.labels?.length) {
      warn("has no name: give it a <label for>, or put it in a Field.");
    }
    watchEffect(() => {
      const given = [
        ["value", value.value],
        ["min", min],
        ["max", max],
        ["openAt", openAt],
        ...unavailable.flatMap(({ start: from, end }) => [
          ["unavailable start", from],
          ["unavailable end", end],
        ]),
      ];
      for (const [what, time] of given) {
        if (time && !isTime(time)) {
          warn(`can't read its ${what}, "${time}": write a real time as HH:mm, like 09:30.`);
        }
      }
      if (!Number.isInteger(interval) || interval <= 0) {
        warn(`can't use an interval of ${interval}: pass a whole number of minutes above 0.`);
      }
    });
  }
});
onBeforeUnmount(() => {
  clearTimeout(countTimer);
  listen(false);
  document.removeEventListener("reset", onReset);
});
</script>

<template>
  <div ref="root" class="time-picker" v-bind="rootAttrs()" :data-size="size" @invalid.capture="typing = false">
    <div ref="field" data-slot="field" :data-state="open ? 'open' : 'closed'" :style="scripted && { 'anchor-name': anchorName }">
      <!-- `type` comes before `value`, since a time field drops any text that isn't HH:mm. -->
      <input
        :id="id"
        ref="input"
        data-slot="control"
        :type="scripted ? 'text' : 'time'"
        :value="scripted ? text : held"
        :role="scripted && !readonly ? 'combobox' : undefined"
        :name="scripted ? undefined : name"
        :form="form"
        :min="scripted ? undefined : lowest"
        :max="scripted ? undefined : highest"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        :aria-autocomplete="scripted && !readonly ? 'list' : undefined"
        :aria-expanded="scripted && !readonly ? (open ? 'true' : 'false') : undefined"
        :aria-controls="scripted && !readonly ? `${id}-panel` : undefined"
        :aria-activedescendant="active ? optionId(active) : undefined"
        :aria-label="attrs['aria-label'] as string | undefined"
        :aria-labelledby="attrs['aria-labelledby'] as string | undefined"
        :aria-describedby="describedBy()"
        :aria-invalid="isInvalid()"
        @input="onInput"
        @change="settle"
        @keydown="onKeydown"
        @blur="onBlur"
      />
      <template v-if="scripted && !readonly">
        <!-- Out of the tab order, since the arrow keys do the same from the input. It's for a
             pointer, voice control and a screen reader. -->
        <button
          type="button"
          data-slot="arrow"
          tabindex="-1"
          :aria-label="words.open"
          :aria-expanded="open ? 'true' : 'false'"
          :aria-controls="`${id}-panel`"
          :disabled="disabled"
          @mousedown.prevent
          @click="onArrow"
        >
          <slot name="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" /></svg>
          </slot>
        </button>
        <!-- A popover puts it in the top layer. A press on it leaves focus in the input. -->
        <div
          :id="`${id}-panel`"
          ref="panel"
          data-slot="panel"
          popover="manual"
          role="listbox"
          :aria-label="words.list"
          :lang="locale"
          :style="{ 'position-anchor': anchorName }"
          @beforetoggle="onBeforetoggle"
          @mousedown.prevent
        >
          <div
            v-for="time in times"
            :id="optionId(time)"
            :key="time"
            data-slot="option"
            role="option"
            :data-time="time"
            :data-active="time === active ? 'true' : undefined"
            :aria-selected="time === sent ? 'true' : 'false'"
            :aria-disabled="reasonFor(time) ? 'true' : undefined"
            @click="pick(time)"
          >
            <!-- The space keeps the two apart in the option's name. -->
            <span data-slot="option-label">{{ fieldText(time, locale) }}</span>{{ " " }}
            <span v-if="reasonFor(time)" data-slot="reason">{{ reasonFor(time) }}</span>
            <svg data-slot="check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
          </div>
        </div>
      </template>
      <!-- What the form sends. A disabled field sends nothing, as a native one does. -->
      <input v-if="scripted && name && !disabled" ref="hidden" type="hidden" data-slot="value" :name="name" :form="form" :value="sent" />
    </div>
    <!-- It isn't a live region. People hear it with the field it describes, and it never talks over the next one. -->
    <p :id="`${id}-message`" data-slot="message" :data-error="error ? '' : undefined" :lang="locale">{{ message }}</p>
  </div>
</template>
