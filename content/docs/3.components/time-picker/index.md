---
title: Time Picker
description: How to build a time picker that reads the times people type, says what it understood and suggests times in a list, with the taken ones explained.
seo:
  title: "Accessible Time Picker - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A time picker is a field for a time of day. People type the time the way they'd write it, or pick one from a list of suggested times.

Most of them make a simple answer hard to give. Think of a field that wants `09:30 AM` and refuses `9.30`, a wrong AM that nobody notices until the meeting, or a list with a hole in it and no word on why.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/time-picker/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a time picker looks, from its parts, sizes and states to its list, its taken times and the tokens that change them.
:::

:::card{to="/docs/components/time-picker/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a time picker behaves for every person, from typed times and clear errors to its list, its limits, its languages and daylight saving.
:::

:::card{to="/docs/components/time-picker/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Time Picker, from one HH:mm string in and out to its form, its limits, its language and the errors it sets.
:::

:::card{to="/docs/components/time-picker/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in, build and check a time picker, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Time Picker from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type times and open the list as you read.

Inkline's Time Picker has the standard's names for its props, its words and its slot, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`. In Vue, you bind its time with `v-model:value`, where the code on these pages has `v-model`. It adds a `color` and a `variant` for the field, and the examples leave both at their defaults. Nobody has checked it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Time Picker with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/time-picker/ax#deterministic).

With Astro picked, the examples show the browser's own time field, with no list and nothing in the line under it, since an Astro component runs no script. The playground shows React there.

The playground is a form. Pressing `Enter` with no time highlighted sends it, and a message takes the example's place. Reload the page to bring it back.

::inkline-example{example="time-picker/TimePickerPlayground" title="Time Picker playground" controls :height="420"}
::

| Aspect | Time Picker |
| ------ | ----------- |
| Element | An `<input type="text">`, a `<button>` that shows the list, and a line of text under them |
| Role | `combobox`, with a `listbox` of times |
| Name | Its `<label>`. The button is "Show times" and the list "Times" |
| Value | A time as `HH:mm` on a 24-hour clock, like `21:30` |
| Keyboard | `Tab` goes to the input. Down and Up open the list and move in it, `Enter` picks, `Escape` closes it. `Enter` with nothing highlighted submits the form |
| Pointer | A press on the button opens the list, and a press on a time picks it |
| States | Hover, focus, invalid, read-only, disabled and open |
| Before the script | `<input type="time">`, with the same name and limits |
| Languages | 12 or 24 hours, the words for AM and PM, and the digits follow `locale` |
| Pattern | The APG's [editable combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a list, where any other value is allowed too |
| WCAG 2.2 | 1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.3, 2.4.7, 2.5.8, 3.1.2, 3.2.1, 3.3.1, 3.3.2, 3.3.3, 4.1.2 and 4.1.3, among others |

It isn't the right field for every time. One time with plain limits is fine in `<input type="time">`, and a few fixed slots are better in a [Radio Group](/docs/components/radio-group) or a [Select](/docs/components/select). [Time Picker or something else?](/docs/components/time-picker/ux#time-picker-or-something-else) says when to pick each one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A time picker meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Time Picker, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like settling the hour that daylight saving skips, and you check them when you review a screen.

**Both** rules need the two to work together, like an error for a taken time: you write the reason, and the Time Picker shows it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about a third of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide.

The rest are our own **Open Components** rules, like saying a time back with its part of the day. Where a rule goes further than its criterion, its basis says **beyond**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/time-picker/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/time-picker/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/time-picker/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/time-picker/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. It does its part of every rule in the checklist, apart from `time-picker/heard-well`, since we haven't checked it with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one component, three helpers and a stylesheet. `times.ts` has the limits and the list, and `parse.ts` reads what people type. Neither has any Vue in it, so both work in any framework. `early.ts` keeps a time people entered before the script started.

It shares two files with our other components, so copy them too. `announce.ts` comes from the [Button](/docs/components/button#reference-implementation) and says how many times are left. `listbox.ts` comes from the [Select](/docs/components/select#reference-implementation) and places the list. The Button's `tokens.css` has the colors.

The tests are in `TimePicker.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [TimePicker.vue]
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
```

```ts [times.ts]
/**
 * What a time is here: `HH:mm` on a 24-hour clock, with no date and no time zone, as in
 * `<input type="time">`. This has the day's limits, its taken times and its list.
 */

/** Times people can't type or pick. */
export interface UnavailableTimes {
  start: string;
  /** The first time that's free again. Without it, `start` alone is taken. */
  end?: string;
  /** Why, in words people read, like "Fully booked". */
  reason?: string;
}

const DAY = 24 * 60;

export const isTime = (time: string | undefined): time is string => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time ?? "");

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const timeOf = (hour: number, minute: number) =>
  `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
/** The minutes from one time to the next one that reads `to`, past midnight when that's tomorrow. */
const minutesUntil = (from: string, to: string) => (minutesOf(to) - minutesOf(from) + DAY) % DAY;

/** The entry that takes a time, if there's one. Its `end` is free, so a meeting until 16:00 leaves 16:00 open. */
export const takenBy = (time: string, unavailable: Array<UnavailableTimes>) =>
  unavailable.find(
    ({ start, end }) =>
      isTime(start) && (time === start || (isTime(end) && minutesUntil(start, time) < minutesUntil(start, end))),
  );

/** The times from `min` to `max`, some minutes apart. With `min` later than `max`, they go past midnight. */
export function listTimes(min = "00:00", max = "23:59", interval = 30) {
  const count = Math.floor(minutesUntil(min, max) / interval) + 1;
  return Array.from({ length: count }, (_, index) => {
    const minutes = (minutesOf(min) + index * interval) % DAY;
    return timeOf(Math.floor(minutes / 60), minutes % 60);
  });
}

/** The time a list opens at: the one asked for, or the next one it has, or its first. */
export function nextIn(times: Array<string>, asked: string) {
  const [first = ""] = times;
  return times.find((time) => minutesUntil(first, time) >= minutesUntil(first, asked)) ?? first;
}
```

```ts [parse.ts]
/**
 * Reads a time people typed, and writes one the way the language does. `Intl` has the clock, the
 * digits and the words for AM and PM, so there's no format to set and no library.
 */
import { isTime, timeOf } from "./times";

const SHORT: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

// Making a formatter is slow, and the text is read on each key. They're all in UTC, so the page's
// own time zone never moves a time.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`;
  const made = formatters.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  formatters.set(key, made);
  return made;
}
const stamp = (time: string) => Date.parse(`2026-01-01T${time}:00Z`);

/** Whether the language writes AM and PM. */
const hasPeriods = (locale: string) =>
  ["h11", "h12"].includes(formatter(locale, SHORT).resolvedOptions().hourCycle ?? "");
/** `h11` writes noon as 0:00 PM and `h24` writes midnight as 24:00, which the field couldn't read back. */
const clockOf = (locale: string): Intl.DateTimeFormatOptions => ({ ...SHORT, hourCycle: hasPeriods(locale) ? "h12" : "h23" });

/** `Intl` puts narrow and no-break spaces in a time, which nobody types. */
const write = (time: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  isTime(time) ? formatter(locale, options).format(stamp(time)).replaceAll(/[\u00A0\u202F]/g, " ") : "";

/** A time as the field shows it, like "9:30 PM", or nothing when it isn't one. */
export const fieldText = (time: string, locale: string) => write(time, locale, clockOf(locale));
/** A time with its part of the day in words, like "9:30 at night", which shows a wrong AM or PM. */
export const inWords = (time: string, locale: string) => write(time, locale, { ...SHORT, dayPeriod: "long", hourCycle: "h12" });

/** A text without what people can't see or tell apart, like full-width digits and direction marks. */
const clean = (text: string) =>
  text
    .normalize("NFKC")
    .replaceAll(/[\u200E\u200F\u061C]/g, "")
    .toLowerCase();

/** Turns the language's own digits into 0 to 9. */
function toAsciiDigits(text: string, locale: string) {
  const { numberingSystem } = formatter(locale, {}).resolvedOptions();
  const digits = new Intl.NumberFormat(`en-u-nu-${numberingSystem}`, { useGrouping: false });
  return Array.from({ length: 10 }, (_, digit) => digit).reduce(
    (read, digit) => read.replaceAll(digits.format(digit), String(digit)),
    text,
  );
}

const WORD = /\p{L}[\p{L}\p{M}.]*/gu;
/** The words in a text, without the periods of "p.m.". */
const wordsIn = (text: string) => (text.match(WORD) ?? []).map((word) => word.replaceAll(".", ""));

interface Words {
  am: Array<string>;
  pm: Array<string>;
  /** Words around a time that say nothing about it, like "Uhr". */
  fillers: Set<string>;
}

// What people put on an hour or a minute, which `Intl` may leave out of its own times.
const ON_NUMBERS = ["h", "min", "uhr", "時", "分", "时", "点", "點", "시", "분"];

const words = new Map<string, Words>();
function wordsOf(locale: string): Words {
  const known = words.get(locale);
  if (known) {
    return known;
  }
  const partsAt = (time: string, options: Intl.DateTimeFormatOptions) => formatter(locale, options).formatToParts(stamp(time));
  const periodAt = (time: string) => {
    const period = partsAt(time, { ...SHORT, hourCycle: "h12" }).find(({ type }) => type === "dayPeriod");
    return wordsIn(clean(period?.value ?? "")).join("");
  };
  const literals = [SHORT, { hour: "numeric" } as const]
    .flatMap((options) => partsAt("21:30", options))
    .filter(({ type }) => type === "literal");
  const found: Words = {
    am: ["am", "a", periodAt("09:30")].filter(Boolean),
    pm: ["pm", "p", periodAt("21:30")].filter(Boolean),
    fillers: new Set([...ON_NUMBERS, ...literals.flatMap(({ value }) => wordsIn(clean(value)))]),
  };
  words.set(locale, found);
  return found;
}

/** The numbers in a text and its word for AM or PM, or nothing when there's anything else in it. */
function split(typed: string, locale: string) {
  const text = toAsciiDigits(clean(typed), locale).trim();
  const { fillers } = wordsOf(locale);
  const rest = text.replaceAll(WORD, " ");
  if (!/^[\s\d:.,]*$/.test(rest)) {
    return undefined;
  }
  return {
    period: wordsIn(text).filter((word) => !fillers.has(word)).join(""),
    numbers: rest.match(/\d+/g) ?? [],
    /** People are done with the hour, as in `9:`. */
    isHourDone: /\d\s*[:.,]\s*$/.test(rest),
  };
}

/** The hour on a 24-hour clock, or nothing for one that doesn't exist, like 13 AM. */
function hourWith(hour: number, isPm: boolean) {
  if (hour > 12) {
    return isPm ? hour : undefined;
  }
  if (hour === 0) {
    return isPm ? undefined : 0;
  }
  return (hour % 12) + (isPm ? 12 : 0);
}

/**
 * The time some text says, as `HH:mm`, or nothing. A time that doesn't exist, like 25:00, is nothing
 * too, and never another time.
 *
 * With AM and PM, a time without either is read as written: `2` is 2 AM and `12` is noon. It's the
 * other half of the day only when `allows` refuses the first and takes the second.
 */
export function readTime(typed: string, locale: string, allows: (time: string) => boolean): string | undefined {
  const { period = "", numbers = [] } = split(typed, locale) ?? {};
  const [first = ""] = numbers;
  const isRun = numbers.length === 1 && first.length > 2;
  // `930` and `2130` have their minutes in the last two digits.
  const [hours = "", minutes = "00", seconds = "00"] = isRun ? [first.slice(0, -2), first.slice(-2)] : numbers;
  const hour = Number(hours);
  const minute = Number(minutes);
  const isReal = /^\d{1,2}$/.test(hours) && /^\d{2}$/.test(minutes) && hour < 24 && minute < 60;
  // HTML may write a time with its seconds, as in `09:30:00`. Any other second would be lost.
  if (!isReal || seconds !== "00" || numbers.length > 3) {
    return undefined;
  }

  if (period) {
    const { am, pm } = wordsOf(locale);
    const isPm = pm.includes(period);
    const read = isPm || am.includes(period) ? hourWith(hour, isPm) : undefined;
    return read === undefined ? undefined : timeOf(read, minute);
  }
  const written = timeOf(hour, minute);
  // A zero in front, as in `02:30`, is how a 24-hour clock writes the morning.
  const hasTwoReadings = hasPeriods(locale) && hour >= 1 && hour <= 12 && !hours.startsWith("0");
  const other = timeOf((hour + 12) % 24, minute);
  return hasTwoReadings && !allows(written) && allows(other) ? other : written;
}

/** The times people could be on their way to typing. `2` is on the way to 2:00, 14:00 and 21:30. */
export function timesLike(typed: string, times: Array<string>, locale: string) {
  const { period = "", numbers = [], isHourDone = false } = split(typed, locale) ?? {};
  const [first, second = ""] = numbers;
  if (!first || numbers.length > 2) {
    return [];
  }
  const { am, pm } = wordsOf(locale);
  // `9p` and `9:` have the whole hour, while `9` may go on, as in `930`.
  const hasHour = numbers.length > 1 || isHourDone || (period !== "" && first.length < 3);
  return times.filter((time) => {
    const hour = Number(time.slice(0, 2));
    const minutes = time.slice(3);
    if (period && !(hour < 12 ? am : pm).some((word) => word.startsWith(period))) {
      return false;
    }
    const hours = [String(hour), time.slice(0, 2)];
    if (period || hasPeriods(locale)) {
      hours.push(String(hour % 12 || 12));
    }
    return hasHour ? hours.includes(first) && minutes.startsWith(second) : hours.some((each) => (each + minutes).startsWith(first));
  });
}
```

```ts [early.ts]
/**
 * What's in the server's native time field as the component starts, before the framework takes the
 * markup over. People may have entered a time while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a
 * component that wasn't in the server's markup.
 */
export function earlyTime(id: string) {
  const fields = globalThis.document?.querySelectorAll<HTMLInputElement>('input[type="time"][data-slot="control"]') ?? [];
  // A browser may add the seconds, which are always 00 here.
  return [...fields].find((field) => field.id === id)?.value.slice(0, 5);
}
```

```css [time-picker.css]
/* What the Time Picker draws. The root sets every variable, so one class on it restyles the field,
   the button, the list and the line under it.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .time-picker {
    /* Set per size. They're the Input's, so the two line up in a form. */
    --time-picker--height: 2.25rem;
    --time-picker--padding: 0.75rem;
    --time-picker--font-size: 0.875rem;
    --time-picker--icon--size: 1rem;
    --time-picker--radius: 0.5rem;
    /* The text color at 55%, which has 3:1 against the page, so people can see where to type. */
    --time-picker--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --time-picker--border-width: 1px;
    /* The text color at 70%, which has 4.5:1 against the page. */
    --time-picker--icon--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --time-picker--arrow--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --time-picker--message--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --time-picker--message--font-size: 0.8125rem;
    --time-picker--message--gap: 0.375rem;

    /* The list looks like the Select's. */
    --time-picker--panel--offset: 0.25rem;
    --time-picker--panel--padding: 0.25rem;
    --time-picker--panel--max-height: 16rem;
    --time-picker--panel--radius: 0.5rem;
    --time-picker--panel--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --time-picker--panel--background: Canvas;
    --time-picker--panel--box-shadow: 0 0.25rem 1rem color-mix(in srgb, #000 15%, transparent);
    --time-picker--option--padding-block: 0.375rem;
    --time-picker--option--padding-inline: 0.5rem;
    --time-picker--option--radius: 0.25rem;
    --time-picker--option--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --time-picker--option--selected--font-weight: 600;
    /* A taken time and its reason. People have to read them, so they aren't faded to half. */
    --time-picker--option--disabled--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);

    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--color--neutral-text);
    font-size: var(--time-picker--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .time-picker[data-size="xs"] {
    --time-picker--height: 1.5rem;
    --time-picker--padding: 0.5rem;
    --time-picker--font-size: 0.75rem;
    --time-picker--icon--size: 0.875rem;
    --time-picker--radius: 0.375rem;
    --time-picker--message--font-size: 0.75rem;
  }
  .time-picker[data-size="sm"] {
    --time-picker--height: 2rem;
    --time-picker--padding: 0.625rem;
    --time-picker--radius: 0.375rem;
  }
  .time-picker[data-size="lg"] {
    --time-picker--height: 2.5rem;
    --time-picker--padding: 0.875rem;
    --time-picker--font-size: 1rem;
    --time-picker--icon--size: 1.25rem;
    --time-picker--message--font-size: 0.875rem;
  }
  .time-picker[data-size="xl"] {
    --time-picker--height: 3rem;
    --time-picker--padding: 1rem;
    --time-picker--font-size: 1rem;
    --time-picker--icon--size: 1.25rem;
    --time-picker--radius: 0.75rem;
    --time-picker--message--font-size: 0.875rem;
  }

  /* The field. `::after` draws the one border around the input and the button. It's drawn over
     them, so it takes no room and each target keeps the full height. */
  .time-picker > [data-slot="field"] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    /* A minimum rather than a height, so the field grows with larger text. */
    grid-template-rows: minmax(var(--time-picker--height), auto);
    border-radius: var(--time-picker--radius);
  }
  .time-picker > [data-slot="field"]::after {
    content: "";
    grid-area: 1 / 1 / -1 / -1;
    border: var(--time-picker--border-width) solid var(--time-picker--border-color);
    border-radius: var(--time-picker--radius);
    pointer-events: none;
  }
  .time-picker > [data-slot="field"] > [data-slot="control"] {
    grid-area: 1 / 1;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    margin: 0;
    padding: 0 var(--time-picker--padding);
    border: 0;
    border-radius: var(--time-picker--radius);
    appearance: none;
    background-color: transparent;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: start;
    /* The field draws the focus ring, since the button isn't a stop of its own. */
    outline: none;
  }
  /* The native time field, before the script, is as tall as the text field that takes its place. */
  .time-picker > [data-slot="field"] > [data-slot="control"]::-webkit-date-and-time-value {
    text-align: start;
  }
  .time-picker > [data-slot="field"] > [data-slot="arrow"] {
    position: relative;
    grid-area: 1 / 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--time-picker--height);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--time-picker--radius);
    background: transparent;
    color: var(--time-picker--icon--color);
    cursor: pointer;
    touch-action: manipulation;
  }
  .time-picker > [data-slot="field"] > [data-slot="arrow"] > svg {
    flex: none;
    inline-size: var(--time-picker--icon--size);
    block-size: var(--time-picker--icon--size);
  }

  /* The list. Under the field, as wide as it, and flipped when there's no room. When neither side
     has room, it shrinks on the bigger one. */
  .time-picker > [data-slot="field"] > [data-slot="panel"] {
    position: fixed;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, --time-picker-fit, flip-block --time-picker-fit;
    inset: auto;
    box-sizing: border-box;
    width: anchor-size(width);
    max-width: calc(100vw - 2rem);
    max-height: min(var(--time-picker--panel--max-height), 100dvh - 2rem);
    margin: var(--time-picker--panel--offset) 0;
    padding: var(--time-picker--panel--padding);
    overflow-y: auto;
    border: 1px solid var(--time-picker--panel--border-color);
    border-radius: var(--time-picker--panel--radius);
    background-color: var(--time-picker--panel--background);
    box-shadow: var(--time-picker--panel--box-shadow);
    color: var(--color--neutral-text);
    font: inherit;
    overflow-wrap: anywhere;
  }
  /* While an on-screen keyboard is up, the script places the list in what's left of the screen,
     since anchor positioning can't see the keyboard. */
  .time-picker > [data-slot="field"] > [data-slot="panel"][data-fit="visual"] {
    position-area: none;
    position-try-fallbacks: none;
  }
  .time-picker [data-slot="option"] {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: var(--time-picker--option--padding-block) var(--time-picker--option--padding-inline);
    border-radius: var(--time-picker--option--radius);
    cursor: pointer;
  }
  .time-picker [data-slot="option-label"] {
    flex: 1 0 auto;
  }
  .time-picker [data-slot="reason"] {
    min-width: 0;
    font-size: 0.9em;
    text-align: end;
  }
  /* It keeps its room while it's hidden, so nothing moves as the pick changes. */
  .time-picker [data-slot="check"] {
    flex: none;
    inline-size: var(--time-picker--icon--size);
    block-size: var(--time-picker--icon--size);
    visibility: hidden;
  }

  /* The line. It keeps its height while it's empty, so nothing moves as the script starts. */
  .time-picker > [data-slot="message"] {
    min-block-size: 1.5em;
    margin: var(--time-picker--message--gap) 0 0;
    color: var(--time-picker--message--color);
    font-size: var(--time-picker--message--font-size);
    line-height: 1.5;
    overflow-wrap: break-word;
  }

  /* A time keeps its own order, also an English one on a right-to-left page, while it stays on the
     side the page's language starts. */
  .time-picker :is([data-slot="control"], [data-slot="option-label"], [data-slot="message"]) {
    unicode-bidi: plaintext;
  }
  .time-picker:dir(rtl) :is([data-slot="control"], [data-slot="option-label"], [data-slot="message"]) {
    text-align: right;
  }

  /* States. Each reads the attribute that exposes it, so what people see and what assistive
     technologies report can't drift apart. */
  @media (hover: hover) {
    .time-picker > [data-slot="field"]:where(:not(:has(> [data-slot="control"]:is(:disabled, [readonly])))):hover {
      --time-picker--border-color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    }
    .time-picker > [data-slot="field"] > [data-slot="arrow"]:enabled:hover {
      background-color: var(--time-picker--arrow--hover--background);
    }
    .time-picker [data-slot="option"]:hover:not([aria-disabled="true"]) {
      background-color: var(--time-picker--option--hover--background);
    }
  }
  .time-picker > [data-slot="field"]:has(> [data-slot="control"]:focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .time-picker > [data-slot="field"]:has(> [data-slot="control"][readonly])::after {
    /* Dashed, so it reads as something you can't change, while the time keeps its contrast. */
    border-style: dashed;
  }
  /* A thicker border, drawn over the input, so the field doesn't grow. */
  .time-picker > [data-slot="field"]:has(> [data-slot="control"][aria-invalid="true"]) {
    --time-picker--border-color: var(--color--error-text);
    --time-picker--border-width: 2px;
  }
  .time-picker > [data-slot="message"][data-error] {
    color: var(--color--error-text);
  }
  .time-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
    opacity: 0.5;
  }
  .time-picker > [data-slot="field"] > :disabled {
    cursor: not-allowed;
  }
  /* The highlight from the keyboard, as an outline, since focus stays in the input. */
  .time-picker [data-slot="option"][data-active="true"] {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  /* A check mark as well as the weight, so the picked time doesn't rest on one cue. */
  .time-picker [data-slot="option"][aria-selected="true"] {
    font-weight: var(--time-picker--option--selected--font-weight);
  }
  .time-picker [data-slot="option"][aria-selected="true"] > [data-slot="check"] {
    visibility: visible;
  }
  .time-picker [data-slot="option"][aria-disabled="true"] {
    color: var(--time-picker--option--disabled--color);
    cursor: not-allowed;
  }

  /* On touch screens, the text is at least 16px, or Safari on iOS zooms in when an input gets
     focus, and the button's hit area and each time reach 44px. */
  @media (any-pointer: coarse) {
    .time-picker > [data-slot="field"] > [data-slot="control"] {
      font-size: max(var(--time-picker--font-size), 1rem);
    }
    .time-picker > [data-slot="field"] > [data-slot="arrow"]::after {
      content: "";
      position: absolute;
      inset: min(0px, (var(--time-picker--height) - 2.75rem) / 2);
    }
    .time-picker [data-slot="option"] {
      min-block-size: 2.75rem;
      box-sizing: border-box;
    }
  }

  /* With more contrast, the borders and the icon are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .time-picker {
      --time-picker--border-color: var(--color--neutral-text);
      --time-picker--icon--color: var(--color--neutral-text);
      --time-picker--message--color: var(--color--neutral-text);
      --time-picker--panel--border-color: var(--color--neutral-text);
      --time-picker--option--disabled--color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .time-picker > [data-slot="field"]:has(> [data-slot="control"]:focus-visible),
    .time-picker [data-slot="option"][data-active="true"] {
      outline-color: Highlight;
    }
    .time-picker > [data-slot="field"] > [data-slot="panel"] {
      border-color: CanvasText;
    }
    .time-picker [data-slot="option"][aria-disabled="true"] {
      color: GrayText;
    }
    .time-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
      opacity: 1;
      color: GrayText;
    }
    .time-picker > [data-slot="field"]:has(> [data-slot="control"]:disabled)::after {
      border-color: GrayText;
    }
  }
}

/* The list's last resort, as tall as the side it opens on allows, less the gap on each side. The
   minimum turns down a side with less than about half the screen, so it shrinks on the bigger one. */
@position-try --time-picker-fit {
  max-height: calc(100% - 2 * var(--time-picker--panel--offset));
  min-height: calc(50dvh - 3rem);
}
```

```ts [TimePicker.test.ts]
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import { COUNT_PAUSE } from "../select/listbox";
import { fieldText, inWords, readTime, timesLike } from "./parse";
import TimePicker from "./TimePicker.vue";
import { listTimes } from "./times";

// jsdom has no Popover API and no layout, so these stand in for what the list needs of them.
function toggle(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState }));
  el.style.display = newState === "open" ? "block" : "";
}
beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    toggle(this, "open");
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    toggle(this, "closed");
  };
  Element.prototype.scrollIntoView = () => {};
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const NAME = "Pickup time";
type Props = Record<string, unknown>;

/** A time with its label, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "time" }, NAME),
    h(TimePicker, { id: "time", name: "time", ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first = "") {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string) => {
        changes(next);
        value.value = next;
      },
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, user: userEvent.setup(), app, ...page };
}

const input = () => document.getElementById("time") as HTMLInputElement;
const line = () => document.getElementById("time-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="arrow"]')!;
const list = () => document.getElementById("time-panel")!;
const isOpen = () => input().getAttribute("aria-expanded") === "true";
const options = () => [...list().querySelectorAll<HTMLElement>('[role="option"]')];
const listed = () => options().map((option) => option.dataset.time);
const option = (time: string) => list().querySelector<HTMLElement>(`[data-time="${time}"]`)!;
const highlighted = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.dataset.time;
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("time");

/** Types a time in place of the one there, and leaves the field. */
async function enter(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text);
  }
  await fireEvent.blur(input());
  await user.click(document.body);
}
/** The first value comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });

const any = () => true;
const MEETINGS = [{ start: "10:00", end: "11:00", reason: "Team meeting" }, { start: "14:00" }];

describe("TimePicker", () => {
  describe("typing", () => {
    it("time-picker/typing-works: takes a typed time, with no need for the list", async () => {
      const { user, value } = await setup();
      await user.tab();
      expect(input()).toHaveFocus();
      await user.keyboard("9:30 PM");
      await user.tab();
      expect(value.value).toBe("21:30");
      expect(input()).toHaveValue("9:30 PM");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/any-minute: takes a time that isn't in the list", async () => {
      const { user, value } = await setup();
      await enter(user, "9:10");
      expect(listed()).not.toContain("09:10");
      expect(value.value).toBe("09:10");
      expect(line()).not.toHaveAttribute("data-error");
    });

    it("time-picker/says-format: shows an example under the field, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, 9:30 PM");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it("time-picker/says-format: the example is a time the field takes", async () => {
      const { user, value } = await setup({ min: "09:00", max: "17:00", unavailable: [{ start: "17:00" }] });
      expect(line()).toHaveTextContent("For example, 4:30 PM");
      await enter(user, "x");
      expect(line()).toHaveTextContent("Enter a real time, like 4:30 PM");
      await enter(user, "4:30 PM");
      expect(value.value).toBe("16:30");
    });

    it("time-picker/says-format: finds a free minute between the list's times, and says nothing with none", async () => {
      const { user, props } = await setup({ min: "09:00", max: "09:30", unavailable: [{ start: "09:00", end: "09:20" }, { start: "09:30" }] });
      expect(line()).toHaveTextContent("For example, 9:20 AM");
      props.unavailable = [{ start: "09:00", end: "09:30" }, { start: "09:30" }];
      await nextTick();
      expect(line()).toBeEmptyDOMElement();
      await enter(user, "x");
      expect(line()).toHaveTextContent("Unavailable");
    });

    it.each([
      ["9", "09:00", "9:00 AM"],
      ["930", "09:30", "9:30 AM"],
      ["9.30", "09:30", "9:30 AM"],
      ["9pm", "21:00", "9:00 PM"],
      ["21:30", "21:30", "9:30 PM"],
    ])("time-picker/forgiving-formats: reads %s as %s, and shows %s", async (text, time, shows) => {
      const { user, value } = await setup();
      await enter(user, text);
      expect(value.value).toBe(time);
      expect(input()).toHaveValue(shows);
    });

    it.each(["en-US", "de-DE", "fr-FR", "ja-JP", "fa-IR"])("time-picker/forgiving-formats: reads them all in %s", (locale) => {
      const read = (text: string) => readTime(text, locale, any);
      expect(["9", "09", "9h", "9 am"].map(read)).toEqual(["09:00", "09:00", "09:00", "09:00"]);
      expect(["930", "0930", "9.30", "9:30", "9 30", "9h30", "９：３０", "09:30:00"].map(read)).toEqual(Array.from({ length: 8 }, () => "09:30"));
      expect(["9pm", "9 PM", "9 p.m.", "9p", "9 p. m."].map(read)).toEqual(Array.from({ length: 5 }, () => "21:00"));
      expect(["21:30", "2130", "21.30 Uhr", "9:30pm"].map(read)).toEqual(Array.from({ length: 4 }, () => "21:30"));
      expect(["12am", "12pm", "0:15", "0015"].map(read)).toEqual(["00:00", "12:00", "00:15", "00:15"]);
    });

    it.each(
      "en-US en-GB de-DE fr-FR fr-CA es-MX pt-BR sv-SE da-DK fi-FI bg-BG el-GR tr-TR he-IL ar-EG fa-IR ur-PK hi-IN bn-BD mr-IN ta-IN th-TH vi-VN ja-JP ko-KR zh-CN zh-TW my-MM am-ET sq-AL en-US-u-hc-h23 de-DE-u-hc-h12 en-US-u-hc-h11 en-US-u-hc-h24".split(
        " ",
      ),
    )("time-picker/forgiving-formats: in %s, reads back every time it writes", (locale) => {
      const wrong = listTimes("00:00", "23:59", 1).filter((time) => readTime(fieldText(time, locale), locale, any) !== time);
      expect(wrong).toEqual([]);
    });

    it.each(["25:00", "24:00", "9:75"])("time-picker/never-guesses: %s is an error, and its text stays", async (text) => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, text);
      expect(value.value).toBe("");
      expect(input()).toHaveValue(text);
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
      expect(sent()).toEqual([""]);
    });

    it("time-picker/never-guesses: refuses text that could mean two things, or none", () => {
      for (const text of ["9:5", "975", "13am", "21:30 am", "0 pm", "noon", "tomorrow", "9-10", "-9", "9:30:15", "9:30:00:00", "9:300", "am", ":", "9 am pm", "½", "9/30"]) {
        expect(readTime(text, "en-US", any), text).toBeUndefined();
      }
    });

    it("time-picker/never-guesses: takes text of any length without hanging", () => {
      const began = performance.now();
      const times = listTimes();
      for (const text of ["1".repeat(1e5), "a".repeat(1e5), "1:".repeat(5e4), ". ".repeat(5e4), "a.".repeat(5e4)]) {
        expect(readTime(text, "en-US", any)).toBeUndefined();
        expect(timesLike(text, times, "en-US")).toEqual([]);
      }
      expect(performance.now() - began).toBeLessThan(2000);
    });

    it("time-picker/bare-hour: with AM and PM, reads a time without either as written, and 12 as noon", () => {
      expect(["2", "12", "2:30", "11"].map((text) => readTime(text, "en-US", any))).toEqual(["02:00", "12:00", "02:30", "11:00"]);
    });

    it("time-picker/bare-hour: takes the other half of the day when only that one is allowed, minutes and all", async () => {
      const { user, value } = await setup({ min: "13:00", max: "17:00" });
      await enter(user, "2");
      expect(value.value).toBe("14:00");
      await enter(user, "2:30");
      expect(value.value).toBe("14:30");
      // Neither half is allowed, so it stays as written.
      await enter(user, "12:30");
      expect(input()).toHaveValue("12:30");
      expect(line()).toHaveTextContent("Enter 1:00 PM or later");
      // AM, a zero in front and a 24-hour clock each leave no doubt.
      const afternoon = (time: string) => time >= "13:00";
      expect(readTime("2am", "en-US", afternoon)).toBe("02:00");
      expect(readTime("02", "en-US", afternoon)).toBe("02:00");
      expect(readTime("2", "de-DE", afternoon)).toBe("02:00");
    });

    it("time-picker/bare-hour: a taken morning counts as not allowed", async () => {
      const { user, value } = await setup({ unavailable: [{ start: "00:00", end: "12:00" }] });
      await enter(user, "9");
      expect(value.value).toBe("21:00");
    });

    it("time-picker/leaves-text-alone: changes nothing while people type, and never moves focus", async () => {
      const { user } = await setup();
      await user.click(input());
      let typed = "";
      for (const key of "9:30 pm") {
        await user.keyboard(key);
        typed += key;
        expect(input()).toHaveValue(typed);
        expect(input()).toHaveFocus();
      }
    });

    it("time-picker/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup();
      await user.type(input(), "9:75");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");

      // It's still wrong on the next key, so it still says so.
      await user.type(input(), "{Backspace}");
      expect(input()).toHaveValue("9:7");
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
      await user.type(input(), "{Backspace}30");
      expect(input()).not.toHaveAttribute("aria-invalid");

      // The same text again fires no change, and it's as wrong as it was.
      await enter(user, "9:75");
      await user.clear(input());
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.type(input(), "9:75");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
    });

    it("time-picker/reads-back: says the time with its part of the day", async () => {
      const { user } = await setup();
      await enter(user, "9:30 PM");
      expect(line()).toHaveTextContent(inWords("21:30", "en-US"));
      expect(line().textContent).toMatch(/^9:30 \D+$/);
      await enter(user, "2");
      expect(line()).toHaveTextContent(inWords("02:00", "en-US"));
      expect(inWords("02:00", "en-US")).not.toBe(inWords("14:00", "en-US"));
    });
  });

  describe("limits", () => {
    it.each([
      ["8:59 am", "Enter 9:00 AM or later"],
      ["5:01 pm", "Enter 5:00 PM or earlier"],
      ["10:15", "Team meeting"],
      ["2 pm", "Unavailable"],
      ["soon", "Enter a real time, like 5:00 PM"],
    ])("time-picker/error-text: for %s, says %s", async (text, error) => {
      const { user, value } = await setup({ min: "09:00", max: "17:00", unavailable: MEETINGS });
      await enter(user, text);
      expect(line()).toHaveTextContent(error);
      expect(value.value).toBe("");
    });

    it("time-picker/error-look: an error is in words, beside its color", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
    });

    it("time-picker/same-limits: refuses exactly the times the list does", async () => {
      const { value } = await setup({ min: "09:00", max: "17:00", unavailable: MEETINGS, interval: 15 });
      const refused = options().filter((each) => each.getAttribute("aria-disabled")).map((each) => each.dataset.time);
      expect(refused).toEqual(["10:00", "10:15", "10:30", "10:45", "14:00"]);
      const all = listed();
      for (const time of listTimes("00:00", "23:59", 15)) {
        await fireEvent.update(input(), fieldText(time, "en-US"));
        await fireEvent.change(input());
        expect(value.value, time).toBe(all.includes(time) && !refused.includes(time) ? time : "");
      }
    });

    it("time-picker/past-midnight: from 22:00 to 06:00, the times go past midnight in that order", async () => {
      const { user, value } = await setup({ min: "22:00", max: "06:00", interval: 60 });
      expect(listed()).toEqual(["22:00", "23:00", "00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00"]);
      for (const [text, time] of [["2", "02:00"], ["10", "22:00"], ["12", "00:00"], ["12:30", "00:30"], ["6", "06:00"]] as const) {
        await enter(user, text);
        expect(value.value, text).toBe(time);
      }
      await enter(user, "12:00 pm");
      expect(value.value).toBe("");
      expect(line()).toHaveTextContent("Enter a time from 10:00 PM to 6:00 AM");
    });

    it("time-picker/past-midnight: times can be taken past midnight too", async () => {
      await setup({ min: "22:00", max: "02:00", unavailable: [{ start: "23:30", end: "00:30", reason: "Break" }] });
      expect(options().filter((each) => each.getAttribute("aria-disabled")).map((each) => each.dataset.time)).toEqual(["23:30", "00:00"]);
    });
  });

  describe("the list", () => {
    it("time-picker/opens-on-request: opens on the arrow keys, the button and typing, and never on focus", async () => {
      const { user } = await setup();
      await user.click(input());
      expect(isOpen()).toBe(false);
      await user.keyboard("{ArrowDown}");
      expect(isOpen()).toBe(true);
      await user.keyboard("{Escape}{ArrowUp}");
      expect(isOpen()).toBe(true);
      await user.keyboard("{Escape}");
      await user.click(button());
      expect(isOpen()).toBe(true);
      await user.click(button());
      expect(isOpen()).toBe(false);
      await user.keyboard("9");
      expect(isOpen()).toBe(true);
    });

    it("time-picker/opens-on-request: stays closed when text comes without focus, as autofill's does", async () => {
      await setup();
      await fireEvent.update(input(), "9");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/opens-on-request: stays closed when people leave as it's about to open", async () => {
      await setup();
      input().focus();
      const isDone = fireEvent.update(input(), "9");
      input().blur();
      await isDone;
      await nextTick();
      expect(isOpen()).toBe(false);
    });

    it.each(["readonly", "disabled"])("time-picker/opens-on-request: %s closes it, and it opens again once that's over", async (lock) => {
      const { user, props } = await setup({ readonly: false, disabled: false });
      await user.click(input());
      const field = document.querySelector('[data-slot="field"]');
      for (const open of [() => user.keyboard("{ArrowDown}"), () => user.click(button()), () => user.keyboard("9")]) {
        await open();
        expect(isOpen()).toBe(true);
        props[lock] = true;
        await nextTick();
        expect(field).toHaveAttribute("data-state", "closed");
        expect(input()).not.toHaveAttribute("aria-activedescendant");
        props[lock] = false;
        await nextTick();
        expect(isOpen()).toBe(false);
        expect(list()).not.toHaveStyle({ display: "block" });
        input().focus();
      }
    });

    it.each([
      [{}, "", "09:00"],
      [{ openAt: "13:10" }, "", "13:30"],
      [{ openAt: "13:00" }, "10:30", "10:30"],
      [{ openAt: "13:00" }, "10:40", "11:00"],
      [{ min: "14:00" }, "", "14:00"],
      [{ min: "22:00", max: "06:00", openAt: "01:00" }, "", "01:00"],
      [{ max: "08:00" }, "", "00:00"],
    ])("time-picker/opens-near: with %o and %o, opens at %s", async (props, first, time) => {
      const { user } = await setup(props, first);
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe(time);
    });

    it.each([
      ["the button", (user: ReturnType<typeof userEvent.setup>) => user.click(button())],
      ["Alt with Down", (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Alt>}{ArrowDown}{/Alt}")],
    ])("time-picker/opens-near: %s scrolls the list to the field's time, with nothing highlighted", async (_, open) => {
      // jsdom has no layout, so each time is 30px below the one before.
      vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
        return 30 * options().indexOf(this);
      });
      const { user } = await setup({}, "10:30");
      await user.click(input());
      await open(user);
      expect(highlighted()).toBeUndefined();
      expect(list().scrollTop).toBe(30 * listed().indexOf("10:30"));
    });

    it("time-picker/opens-near: a refused time opens the list beside the ones that are free", async () => {
      const { user } = await setup({ unavailable: MEETINGS });
      await enter(user, "10:30 am");
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("10:30");
    });

    it("time-picker/narrows: typing leaves the times it could mean, and closes the list with none", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("2");
      expect(listed()).toEqual(["02:00", "02:30", "14:00", "14:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30"]);
      expect(highlighted()).toBeUndefined();
      await user.keyboard("p");
      expect(listed()).toEqual(["14:00", "14:30"]);
      await user.clear(input());
      expect(isOpen()).toBe(false);
      await user.keyboard("9:1");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/narrows: asked for with nothing that fits, it shows every time, until people type again", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("9:10");
      await user.click(button());
      expect(isOpen()).toBe(true);
      expect(listed()).toHaveLength(48);
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("09:30");
      await user.keyboard("{Escape}{ArrowDown}");
      expect(listed()).toHaveLength(48);
      await user.keyboard("{Backspace}{Backspace}");
      expect(listed()).toEqual(["09:00", "09:30", "21:00", "21:30"]);
    });

    it("time-picker/fits-screen: the list fits in what an on-screen keyboard leaves", async () => {
      vi.stubGlobal("CSS", { supports: () => true });
      const visual = Object.assign(new EventTarget(), { height: window.innerHeight, offsetTop: 0, width: 390 });
      vi.stubGlobal("visualViewport", visual);
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(list()).not.toHaveAttribute("data-fit");
      visual.height = window.innerHeight / 2;
      visual.dispatchEvent(new Event("resize"));
      expect(list()).toHaveAttribute("data-fit", "visual");
    });

    it.each([
      ["en-US", "9:", ["09:00", "09:30", "21:00", "21:30"]],
      ["en-US", "9:3", ["09:30", "21:30"]],
      ["en-US", "930p", ["21:30"]],
      ["de-DE", "21", ["21:00", "21:30"]],
      ["de-DE", "9", ["09:00", "09:30"]],
      ["fa-IR", "۲۱", ["21:00", "21:30"]],
      ["en-US", "x", []],
    ])("time-picker/narrows: in %s, %s narrows to %j", (locale, text, left) => {
      expect(timesLike(text, listTimes(), locale)).toEqual(left);
    });

    it("time-picker/keys: Down and Up move and stop at the ends, and pages move ten", async () => {
      const { user } = await setup({ min: "09:00", max: "17:00" });
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe("09:00");
      await user.keyboard("{ArrowUp}");
      expect(highlighted()).toBe("09:00");
      await user.keyboard("{ArrowDown}{PageDown}");
      expect(highlighted()).toBe("14:30");
      await user.keyboard("{PageDown}{ArrowDown}");
      expect(highlighted()).toBe("17:00");
      await user.keyboard("{PageUp}");
      expect(highlighted()).toBe("12:00");
    });

    it("time-picker/keys: Alt with Down opens without a highlight, and Alt with Up closes", async () => {
      const { user } = await setup();
      await user.click(input());
      await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
      expect([isOpen(), highlighted()]).toEqual([true, undefined]);
      await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keys: Tab picks the highlighted time and goes on", async () => {
      const { user, value } = await setup();
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      await user.tab();
      expect(value.value).toBe("09:30");
      expect(input()).not.toHaveFocus();
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keys: Escape closes only the list, and passes on once it's closed", async () => {
      const heard = vi.fn();
      const { user, value } = await setup({ onKeydown: heard }, "10:00");
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      heard.mockClear();
      await user.keyboard("{Escape}");
      expect(isOpen()).toBe(false);
      expect(heard).not.toHaveBeenCalled();
      expect(value.value).toBe("10:00");
      await user.keyboard("{Escape}");
      expect(heard).toHaveBeenCalledOnce();
    });

    it("time-picker/keys: leaves an input method's own keys alone", async () => {
      await setup();
      input().focus();
      await fireEvent.keyDown(input(), { key: "ArrowDown", isComposing: true });
      await fireEvent.keyDown(input(), { key: "ArrowDown", keyCode: 229 });
      expect(isOpen()).toBe(false);
    });

    it("time-picker/keeps-focus: focus stays in the field as it opens, after a pick and after Escape", async () => {
      const { user, value } = await setup();
      await user.click(button());
      expect(input()).toHaveFocus();
      await user.click(option("10:00"));
      expect([isOpen(), value.value]).toEqual([false, "10:00"]);
      expect(input()).toHaveFocus();
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect([isOpen(), value.value]).toEqual([false, "10:30"]);
      expect(input()).toHaveFocus();
      await user.keyboard("{ArrowDown}{Escape}");
      expect(input()).toHaveFocus();
    });

    it("time-picker/keeps-focus: leaving the field closes the list", async () => {
      const { user } = await setup();
      await user.click(button());
      await user.click(document.body);
      expect(isOpen()).toBe(false);
    });

    it("time-picker/enter-submits: Enter with nothing highlighted submits, and with a highlight only picks", async () => {
      const { user, value } = await setup();
      const submits = vi.fn();
      formOf().addEventListener("submit", submits);
      await user.click(input());
      await user.keyboard("{ArrowDown}{Enter}");
      expect(submits).not.toHaveBeenCalled();
      expect(value.value).toBe("09:00");
      await user.clear(input());
      await user.keyboard("9:10{Enter}");
      expect(submits).toHaveBeenCalledOnce();
      expect(input()).toHaveValue("9:10");
      expect(isOpen()).toBe(false);
    });

    it("time-picker/taken-times: a taken time can be reached and not picked, and the list stays", async () => {
      const { user, value } = await setup({ unavailable: MEETINGS }, "09:30");
      await user.click(input());
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(highlighted()).toBe("10:00");
      await user.keyboard("{Enter}");
      expect([isOpen(), value.value]).toEqual([true, "09:30"]);
      await user.click(option("10:30"));
      expect([isOpen(), value.value]).toEqual([true, "09:30"]);
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect([isOpen(), value.value]).toEqual([false, "11:00"]);
    });

    it("time-picker/taken-look: a taken time has its reason in words beside it", async () => {
      await setup({ unavailable: MEETINGS });
      expect(option("10:30").querySelector('[data-slot="reason"]')).toHaveTextContent("Team meeting");
      expect(option("14:00").querySelector('[data-slot="reason"]')).toHaveTextContent("Unavailable");
      expect(option("11:00").querySelector('[data-slot="reason"]')).toBeNull();
    });

    it("time-picker/count-announced: says how many times are left once typing pauses", async () => {
      vi.useFakeTimers();
      await setup();
      input().focus();
      const status = () => document.querySelector('[role="status"]')!.textContent;
      await vi.advanceTimersByTimeAsync(200);
      await fireEvent.update(input(), "9");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE / 2);
      await fireEvent.update(input(), "9:3");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE - 1);
      expect(status()).toBe("");
      await vi.advanceTimersByTimeAsync(1);
      expect(status()).toBe("2 times");
      await fireEvent.update(input(), "9:3p");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(status()).toContain("1 time");
      await vi.advanceTimersByTimeAsync(6000);
      await fireEvent.update(input(), "9:1");
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(status()).toBe("");
    });

    it("time-picker/count-announced: says nothing once the list has closed", async () => {
      vi.useFakeTimers();
      await setup();
      input().focus();
      await vi.advanceTimersByTimeAsync(200);
      await fireEvent.update(input(), "9");
      await nextTick();
      expect(isOpen()).toBe(true);
      await fireEvent.keyDown(input(), { key: "Escape" });
      expect(isOpen()).toBe(false);
      await vi.advanceTimersByTimeAsync(COUNT_PAUSE);
      expect(document.querySelector('[role="status"]')).toHaveTextContent(/^$/);
    });
  });

  describe("language", () => {
    it.each([
      ["en-US", "9:30 PM", "9:30 PM"],
      ["de-DE", "21.30 Uhr", "21:30"],
      ["fa-IR", "۲۱:۳۰", "۲۱:۳۰"],
      ["en-US-u-hc-h23", "9:30pm", "21:30"],
      ["en-US-u-hc-h11", "9:30pm", "9:30 PM"],
    ])("time-picker/locale-clock: in %s, reads %s and shows %s", async (locale, text, shows) => {
      const { user, value } = await setup({ locale });
      await enter(user, text);
      expect(value.value).toBe("21:30");
      expect(input()).toHaveValue(shows);
      expect(option("21:30")).toHaveTextContent(shows);
    });

    it("time-picker/language: the line and the list have their language, and labels are the app's", async () => {
      const { user } = await setup({ locale: "de-DE", labels: { open: "Zeiten zeigen", list: "Zeiten", notTime: "Geben Sie eine Uhrzeit ein, zum Beispiel {time}" } });
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(list()).toHaveAttribute("lang", "de-DE");
      expect(button()).toHaveAccessibleName("Zeiten zeigen");
      expect(list()).toHaveAttribute("aria-label", "Zeiten");
      await enter(user, "x");
      expect(line()).toHaveTextContent("Geben Sie eine Uhrzeit ein, zum Beispiel 21:30");
    });

    it("time-picker/follows-changes: a new locale writes the same time again", async () => {
      const { props, value, changes } = await setup({}, "21:30");
      props.locale = "de-DE";
      await nextTick();
      expect([input().value, value.value, ...sent()]).toEqual(["21:30", "21:30", "21:30"]);
      expect(line()).toHaveTextContent(inWords("21:30", "de-DE"));
      expect(input().validationMessage).toBe("");
      expect(changes).not.toHaveBeenCalled();
    });

    it("time-picker/follows-changes: a new locale keeps a refused time, and text that isn't one", async () => {
      const { user, props } = await setup({ max: "20:00" });
      await enter(user, "9:30 PM");
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("21:30");
      expect(line()).toHaveTextContent("Enter 20:00 or earlier");
      await enter(user, "soon");
      props.locale = "en-US";
      await nextTick();
      expect(input()).toHaveValue("soon");
    });

    it("time-picker/follows-changes: a limit that moves past the time keeps it, with its error", async () => {
      const { user, props, value } = await setup();
      await enter(user, "9:30 PM");
      props.max = "20:00";
      await nextTick();
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(input().validationMessage).toBe("Enter 8:00 PM or earlier");
      expect(formOf().checkValidity()).toBe(false);
      expect([input().value, value.value]).toEqual(["9:30 PM", "21:30"]);
    });

    it("time-picker/follows-changes: a limit that lets a refused time in makes it the value, once", async () => {
      const { user, props, changes } = await setup({ max: "20:00" });
      await enter(user, "9:30 PM");
      expect(changes).not.toHaveBeenCalled();
      props.max = "22:00";
      await nextTick();
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(line()).not.toHaveAttribute("data-error");
      expect(input().validationMessage).toBe("");
    });

    it("time-picker/follows-changes: a taken time that's added or removed counts at once", async () => {
      const { props, value } = await setup({ unavailable: [] }, "10:30");
      props.unavailable = MEETINGS;
      await nextTick();
      expect(line()).toHaveTextContent("Team meeting");
      props.unavailable = [];
      await nextTick();
      expect(line()).not.toHaveAttribute("data-error");
      expect(value.value).toBe("10:30");
    });

    it("time-picker/follows-changes: nothing changes under people's hands while they type", async () => {
      const { user, props, changes } = await setup({ max: "20:00" });
      await user.type(input(), "9:30 PM");
      props.max = "22:00";
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("9:30 PM");
      expect(changes).not.toHaveBeenCalled();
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

    it("time-picker/before-script: is a native time field, with its limits and its name", async () => {
      await served(() => form({ modelValue: "09:30", min: "09:00", max: "17:00", required: true }));
      expect(input()).toHaveAttribute("type", "time");
      expect(input()).toHaveAttribute("min", "09:00");
      expect(input()).toHaveAttribute("max", "17:00");
      expect(input()).not.toHaveAttribute("role");
      expect(input()).toBeRequired();
      expect(button()).toBeNull();
      expect(list()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toEqual(["09:30"]);
      await fireEvent.update(input(), "10:30");
      expect(sent()).toEqual(["10:30"]);
    });

    it.each(["", "09:30"])("time-picker/keeps-early-time: over %j, a time entered before the script becomes the value, once", async (first) => {
      const changes = vi.fn();
      const app = () => form({ modelValue: first, "onUpdate:modelValue": changes });
      const root = await served(app);
      const field = input();
      await fireEvent.update(field, "21:30");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(input()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue("9:30 PM");
      expect(sent()).toEqual(["21:30"]);
      client.unmount();
    });

    it("time-picker/keeps-early-time: takes one the browser gives with its seconds", async () => {
      const changes = vi.fn();
      const app = () => form({ "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(input(), "21:30:00");
      expect(input()).toHaveValue("21:30:00");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
      expect(input()).toHaveValue("9:30 PM");
      client.unmount();
    });

    it("time-picker/keeps-early-time: each field on a page keeps its own", async () => {
      const app = () =>
        h("form", ["start", "end"].map((id) => h("label", [id, h(TimePicker, { id, name: id })])));
      const root = await served(app);
      const [start, end] = screen.getAllByLabelText<HTMLInputElement>(/start|end/);
      await fireEvent.update(start!, "09:30");
      await fireEvent.update(end!, "17:00");
      const client = await hydrate(root, app);
      expect(start).toHaveValue("9:30 AM");
      expect(end).toHaveValue("5:00 PM");
      expect(Object.fromEntries(new FormData(formOf()))).toEqual({ start: "09:30", end: "17:00" });
      client.unmount();
    });

    it("time-picker/keeps-early-time: one that's refused stays, with its error", async () => {
      const app = () => form({ max: "20:00" });
      const root = await served(app);
      await fireEvent.update(input(), "21:30");
      const client = await hydrate(root, app);
      expect(input()).toHaveValue("9:30 PM");
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(sent()).toEqual([""]);
      client.unmount();
    });

    it("time-picker/keeps-early-time: a cleared field stays empty, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: "09:30", "onUpdate:modelValue": changes });
      const root = await served(app);
      const client = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(input()).toHaveValue("9:30 AM");
      client.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(input(), "");
      const cleared = await hydrate(again, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      expect(input()).toHaveValue("");
      cleared.unmount();
    });
  });

  describe("value and form", () => {
    it("time-picker/iso-times: every time in and out is HH:mm", async () => {
      const { user, changes } = await setup({ min: "09:00" }, "09:30");
      expect(input()).toHaveValue("9:30 AM");
      await enter(user, "9:30 PM");
      expect(changes).toHaveBeenCalledExactlyOnceWith("21:30");
    });

    it("time-picker/controllable: reports each change once, and is empty while the text isn't a time", async () => {
      const { user, changes, value } = await setup();
      await enter(user, "9");
      await enter(user, "9:00");
      expect(changes.mock.calls).toEqual([["09:00"]]);
      await enter(user, "nope");
      await enter(user, "nor this");
      expect(changes.mock.calls).toEqual([["09:00"], [""]]);
      value.value = "14:00";
      await nextTick();
      expect(input()).toHaveValue("2:00 PM");
      expect(changes).toHaveBeenCalledTimes(2);
    });

    it("time-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), "9pm");
      expect(input()).toHaveValue("9:00 PM");
      expect(sent()).toEqual(["21:00"]);
    });

    it("time-picker/controllable: one the app sets past a limit stays, with its error at once", async () => {
      const { user, changes, value } = await setup({ max: "20:00" }, "21:30");
      expect(line()).toHaveTextContent("Enter 8:00 PM or earlier");
      expect(sent()).toEqual(["21:30"]);
      await user.click(input());
      await user.tab();
      expect(changes).not.toHaveBeenCalled();
      await enter(user, "9:00 PM");
      expect(value.value).toBe("");
      expect(sent()).toEqual([""]);
    });

    it("time-picker/submits-iso: sends the time when Enter follows the last key at once", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      const got: Array<unknown> = [];
      formOf().addEventListener("submit", () => got.push(...sent()));
      // `change` and `submit` in one task, with no render between them.
      input().value = "9pm";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(got).toEqual(["21:00"]);
    });

    it.each(["en-US", "de-DE", "fa-IR"])("time-picker/submits-iso: in %s, sends HH:mm for a typed time and a picked one", async (locale) => {
      const { user } = await setup({ locale });
      await enter(user, "21:30");
      expect(sent()).toEqual(["21:30"]);
      await user.click(button());
      await user.click(option("22:00"));
      expect(sent()).toEqual(["22:00"]);
    });

    it("time-picker/submits-iso: disabled sends nothing, and a form it names gets it from outside", async () => {
      const { props } = await setup({ disabled: true }, "09:30");
      expect(sent()).toEqual([]);
      const other = document.createElement("form");
      other.id = "other";
      document.body.append(other);
      Object.assign(props, { disabled: false, form: "other" });
      await nextTick();
      expect(new FormData(other).getAll("time")).toEqual(["09:30"]);
    });

    it("time-picker/same-time: Intl is in the time zone the test asked for", () => {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      expect(zone).toBe(process.env.TZ || zone);
    });

    it("time-picker/same-time: the hour daylight saving skips is typed, picked and sent as it is", async () => {
      vi.setSystemTime(new Date("2027-03-14T12:30:00Z"));
      const { user, value } = await setup();
      await enter(user, "2:30");
      expect([value.value, ...sent()]).toEqual(["02:30", "02:30"]);
      await enter(user, "");
      await user.click(button());
      await user.click(option("02:30"));
      expect([value.value, input().value, ...sent()]).toEqual(["02:30", "2:30 AM", "02:30"]);
    });

    it("time-picker/form-reset: a reset brings back the first value, and clears refused text", async () => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, "9:30 PM");
      formOf().reset();
      await afterReset();
      expect([value.value, input().value, ...sent()]).toEqual(["09:30", "9:30 AM", "09:30"]);
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("9:30 AM");
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(input().validationMessage).toBe("");
    });

    it("time-picker/form-reset: clears refused text when there was never a value", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue("");
      expect(line()).toHaveTextContent("For example, 9:30 PM");
    });

    it("time-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, "09:30");
      await enter(user, "9:30 PM");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("21:30");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("21:30");
    });

    it("time-picker/native-validity: an error is the input's own, stops the form, and then shows", async () => {
      const { user } = await setup();
      await user.type(input(), "9:75");
      expect(line()).not.toHaveAttribute("data-error");
      expect(formOf().checkValidity()).toBe(false);
      expect(input().validationMessage).toBe("Enter a real time, like 9:30 PM");
      await nextTick();
      expect(line()).toHaveTextContent("Enter a real time, like 9:30 PM");
    });

    it("time-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { props } = await setup({ required: true });
      expect(input().validity.valueMissing).toBe(true);
      Object.assign(props, { required: false, readonly: true, max: "08:00", modelValue: "09:30" });
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      Object.assign(props, { readonly: false, disabled: true });
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
    });
  });

  describe("markup", () => {
    it("time-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "time", label: NAME, hint: "We open at nine.", error: "Just taken", required: true, size: "lg" }, () =>
            h(TimePicker, { name: "time", id: "time" }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("combobox", { name: NAME });
      expect(field).toHaveAccessibleDescription("We open at nine. Just taken For example, 9:30 PM");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".time-picker")).toHaveAttribute("data-size", "lg");
    });

    it("time-picker/root-attributes: classes and attributes land on the root, and id on the input", async () => {
      await setup({ class: "mine", "data-test": "x", style: "color: red" });
      const root = document.querySelector(".time-picker")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveStyle({ color: "rgb(255, 0, 0)" });
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "time");
    });

    it("time-picker/dev-warnings: warns about a missing name, bad times and a bad interval", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[TimePicker]"));
      const { unmount } = await setup({ min: "22:00", max: "06:00", unavailable: MEETINGS }, "23:00");
      expect(said()).toEqual([]);
      unmount();
      render(TimePicker, { props: { id: "a", modelValue: "9:30", min: "24:00", interval: 0, unavailable: [{ start: "10", end: "11:00" }] } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read its value, "9:30"'),
        expect.stringContaining('can\'t read its min, "24:00"'),
        expect.stringContaining('can\'t read its unavailable start, "10"'),
        expect.stringContaining("can't use an interval of 0"),
      ]);
      // It still works, with what it could read.
      await nextTick();
      expect(document.querySelectorAll('[role="option"]')).toHaveLength(48);
    });

    it("time-picker/combobox: is one native text input with the combobox role", async () => {
      await setup();
      const field = screen.getByRole("combobox", { name: NAME });
      expect(field.tagName).toBe("INPUT");
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveAttribute("aria-autocomplete", "list");
      expect(field).toHaveAttribute("aria-controls", "time-panel");
      expect(list()).toHaveAttribute("role", "listbox");
    });

    it("time-picker/named: the input, the button, the list and each time have a name", async () => {
      const { user } = await setup({ unavailable: MEETINGS });
      await user.click(button());
      expect(screen.getByRole("combobox", { name: NAME })).toBe(input());
      expect(screen.getByRole("button", { name: "Show times" })).toBe(button());
      expect(screen.getByRole("listbox", { name: "Times" })).toBe(list());
      expect(screen.getByRole("option", { name: "9:30 AM" })).toBe(option("09:30"));
      expect(screen.getByRole("option", { name: "10:00 AM Team meeting" })).toBe(option("10:00"));
    });

    it("time-picker/described: the line comes after the app's own description", async () => {
      await setup({ "aria-describedby": "hint" });
      expect(input()).toHaveAttribute("aria-describedby", "hint time-message");
    });

    it("time-picker/invalid-state: is there only while an error shows", async () => {
      const { user } = await setup();
      expect(input()).not.toHaveAttribute("aria-invalid");
      await enter(user, "nope");
      expect(input()).toHaveAttribute("aria-invalid", "true");
      await enter(user, "9");
      expect(input()).not.toHaveAttribute("aria-invalid");
    });

    it("time-picker/not-live: the line isn't a live region", async () => {
      await setup();
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("time-picker/active-option: names the highlighted time, and is gone with the highlight", async () => {
      const { user } = await setup();
      await user.click(input());
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      await user.keyboard("{ArrowDown}");
      expect(input()).toHaveAttribute("aria-activedescendant", "time-option-0900");
      expect(option("09:00")).toHaveAttribute("data-active", "true");
      await user.keyboard("9");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
      await user.keyboard("{ArrowDown}{Escape}");
      expect(input()).not.toHaveAttribute("aria-activedescendant");
    });

    it("time-picker/option-state: the field's time is selected, and each taken one disabled", async () => {
      await setup({ unavailable: MEETINGS }, "09:30");
      const having = (attribute: string) => options().filter((each) => each.getAttribute(attribute) === "true").map((each) => each.dataset.time);
      expect(having("aria-selected")).toEqual(["09:30"]);
      expect(having("aria-disabled")).toEqual(["10:00", "10:30", "14:00"]);
      expect(option("10:00")).toHaveAttribute("aria-selected", "false");
    });

    it("time-picker/option-state: the selected time is the one the text says, as people type", async () => {
      const { user, value } = await setup({}, "09:30");
      await user.click(input());
      await user.clear(input());
      await user.keyboard("10");
      expect(value.value).toBe("09:30");
      expect(options().filter((each) => each.getAttribute("aria-selected") === "true")).toEqual([option("10:00")]);
    });

    it("time-picker/readonly-plain: read-only has no list, no button and no combobox role, and sends its time", async () => {
      const { user } = await setup({ readonly: true }, "09:30");
      expect(screen.getByRole("textbox", { name: NAME })).toBe(input());
      expect(button()).toBeNull();
      expect(list()).toBeNull();
      await user.click(input());
      await user.keyboard("{ArrowDown}");
      expect(sent()).toEqual(["09:30"]);
    });

    it("time-picker/deterministic-dom: renders the same markup whatever the clock says, and never replaces the input", async () => {
      const { user, app, container } = await setup({}, "09:30");
      const plain = (html: string) => html.replaceAll(/--time-picker-v-[\d-]+/g, "");
      vi.setSystemTime(new Date("2030-07-01T23:59:00Z"));
      const other = render({ render: app });
      await nextTick();
      expect(plain(other.container.innerHTML)).toBe(plain(container.innerHTML));
      other.unmount();
      vi.useRealTimers();
      const field = input();
      await enter(user, "9pm");
      await user.click(button());
      await user.click(option("10:00"));
      expect(input()).toBe(field);
      expect(field).toHaveValue("10:00 AM");
    });

    it("time-picker/data-attributes: its parts have data-slot, each option its time, and the root its size", async () => {
      await setup({ size: "lg", max: "00:30" });
      const root = document.querySelector(".time-picker")!;
      expect(root).toHaveAttribute("data-size", "lg");
      const slots = [...root.querySelectorAll(":scope > [data-slot], :scope > [data-slot] > [data-slot]")].map((el) => el.getAttribute("data-slot"));
      expect(slots).toEqual(["field", "control", "arrow", "panel", "value", "message"]);
      expect(listed()).toEqual(["00:00", "00:30"]);
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), for a text field that suggests values and takes any other, its keys and where focus stays. Behind `time-picker/any-minute`, `time-picker/keys`, `time-picker/keeps-focus`, `time-picker/combobox` and `time-picker/active-option`
- [WAI-ARIA Authoring Practices: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), for keeping disabled options within reach. Behind `time-picker/taken-times`
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `aria-activedescendant`, `aria-describedby`, `aria-disabled`, `aria-invalid` and `aria-selected`. Behind `time-picker/described`, `time-picker/invalid-state`, `time-picker/active-option` and `time-picker/option-state`
- [HTML Standard: the time field](https://html.spec.whatwg.org/multipage/input.html) and [MDN: `<input type="time">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/time), for a time with no time zone, limits that go past midnight and what people get before the script. Behind `time-picker/past-midnight`, `time-picker/same-time`, `time-picker/before-script` and `time-picker/keeps-early-time`
- [HTML Standard: times](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html), for the format of a time, which stops at 23:59, and for a duration as something else. Behind `time-picker/iso-times`, `time-picker/submits-iso`, `time-picker/never-guesses` and `time-picker/durations`
- [HTML Standard: forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for an error of the input's own, a form's reset and what `Enter` submits. Behind `time-picker/native-validity`, `time-picker/form-reset` and `time-picker/enter-submits`
- [ECMAScript Internationalization API](https://tc39.es/ecma402/) and [Unicode's dates and times](https://www.unicode.org/reports/tr35/tr35-dates.html), for each language's clock and its words for the part of the day. Behind `time-picker/locale-clock` and `time-picker/reads-back`
- [Temporal: time zones](https://tc39.es/proposal-temporal/docs/timezone.html), for the hour that's skipped and the one that repeats. Behind `time-picker/daylight-saving`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html), [3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). The last one is behind `time-picker/count-announced`, and `time-picker/not-live`, where we chose otherwise
- [USWDS: Time picker](https://designsystem.digital.gov/components/time-picker/) and its [accessibility tests](https://designsystem.digital.gov/components/time-picker/accessibility-tests/), for a combobox of times every 30 minutes, and plain text for a time people know exactly. Behind `time-picker/right-component` and `time-picker/opens-near`
- [React Aria: Date and Time Pickers for All](https://react-aria.adobe.com/blog/date-and-time-pickers-for-all) and [TimeField](https://react-aria.adobe.com/TimeField), for the case against typed text, and for what daylight saving does. It splits a time into segments, and we answer its point by reading many formats and saying the time back. Behind `time-picker/forgiving-formats`, `time-picker/reads-back` and `time-picker/daylight-saving`
- [GOV.UK: style guide](https://www.gov.uk/guidance/style-guide/a-to-z), for how people misread midnight. Behind `time-picker/never-guesses`
- [Adrian Roselli: Maybe You Don't Need a Date Picker](https://adrianroselli.com/2019/07/maybe-you-dont-need-a-date-picker.html), for plain text with a check after it, and [Under-Engineered Comboboxen?](https://adrianroselli.com/2023/06/under-engineered-comboboxen.html), for what's wrong with `<datalist>`. Behind `time-picker/typing-works` and `time-picker/validate-late`
- [Hassell Inclusion: Is `<input type="date">` ready for use?](https://www.hassellinclusion.com/blog/input-type-date-ready-for-use/) and [Can I use: date and time inputs](https://caniuse.com/input-datetime), for when the browser's own field is enough. Behind `time-picker/right-component`
- [MUI](https://mui.com/x/react-date-pickers/time-picker/), [Atlassian](https://atlassian.design/components/datetime-picker/examples), [Ant Design](https://ant.design/components/time-picker) and [Carbon](https://carbondesignsystem.com/components/date-picker/usage/), for the other shapes a time picker takes: a clock face, a menu, a column for each unit and a select for AM and PM
