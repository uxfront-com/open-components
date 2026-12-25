<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import { earlyNumber } from "./early";
import { MAX_DECIMALS, around, decimalsOf, readNumber, stepped, writeNumber } from "./parse";
import "./number-input.css";

/** The Number Input's words, in the language of `locale`. Each `{…}` is where a name or a number goes. */
export interface NumberInputLabels {
  /** Names the button that steps up. */
  increase: string;
  /** Names the button that steps down. */
  decrease: string;
  /** The error for text that isn't a number. */
  notNumber: string;
  /** The error for a fraction where only whole numbers go. */
  notWhole: string;
  /** The error for a number between two steps. */
  between: string;
  tooLow: string;
  tooHigh: string;
  /** The error for more digits than a number can hold. */
  tooLong: string;
}

export interface NumberInputProps {
  /** The input's `id`, which a `<label for>` points at. The error's starts with it. */
  id: string;
  /** The form sends the number under this name, like `1234.5`, in every language. */
  name?: string;
  /** The `id` of the form it belongs to, when it isn't inside it. */
  form?: string;
  /** The lowest and the highest number people can enter. */
  min?: number;
  max?: number;
  /** The gap between the numbers people can enter, and how far one press goes. A price has 0.01. */
  step?: number;
  /** How far Page Up and Page Down go. Without it, ten steps. */
  largeStep?: number;
  /** The decimals it always shows, like 2 for a price. `step` says which ones people can enter. */
  decimals?: number;
  /** Groups the thousands, like 1,234. Turn it off for a year. */
  grouping?: boolean;
  /** Shows the two buttons that step. */
  steppers?: boolean;
  /** The language numbers are read and written in. */
  locale?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** People can read the number and not change it. Its form still sends it. */
  readonly?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  labels?: Partial<NumberInputLabels>;
}

// Attributes go on the root, but for the ones that name and describe the input.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  form,
  min,
  max,
  step = 1,
  largeStep,
  decimals = 0,
  grouping = true,
  steppers = true,
  locale = "en-US",
  placeholder,
  required = false,
  disabled = false,
  readonly = false,
  size = "md",
  labels,
} = defineProps<NumberInputProps>();

/** The number. It's `null` for an empty field, and while the text isn't a number people may enter. */
const value = defineModel<number | null>({ default: null });

const emit = defineEmits<{
  /** Fires once a change ends: people left the field, pressed Enter or let go of a key or a button. */
  commit: [value: number | null];
}>();

defineSlots<{
  /** A unit before the number, like a currency. It's decorative, so the label or the hint says it too. */
  leading?: () => unknown;
  /** A unit after the number, like kg or %. */
  trailing?: () => unknown;
  decreaseIcon?: () => unknown;
  increaseIcon?: () => unknown;
}>();

const attrs = useAttrs();
// Attrs aren't reactive, so these run on every render.
const ON_INPUT = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !ON_INPUT.has(key)));
const nameAttrs = () => ({
  "aria-label": attrs["aria-label"] as string | undefined,
  "aria-labelledby": attrs["aria-labelledby"] as string | undefined,
});
const describedBy = () => [attrs["aria-describedby"], `${id}-message`].filter(Boolean).join(" ");
const isInvalid = () => (error.value || attrs["aria-invalid"] === true || attrs["aria-invalid"] === "true" ? "true" : undefined);

const root = useTemplateRef<HTMLElement>("root");
const input = useTemplateRef<HTMLInputElement>("input");
const sentInput = useTemplateRef<HTMLInputElement>("sent-input");

const words = computed<NumberInputLabels>(() => ({
  increase: "Increase {name}",
  decrease: "Decrease {name}",
  notNumber: "Enter a number, like {example}",
  notWhole: "Enter a whole number",
  between: "Enter {low} or {high}",
  tooLow: "Enter {min} or more",
  tooHigh: "Enter {max} or less",
  tooLong: "Enter at most 15 digits",
  ...labels,
}));
const fill = (sentence: string, values: Record<string, string>) => sentence.replaceAll(/\{(\w+)\}/g, (hole, key: string) => values[key] ?? hole);

// A limit or a step that isn't one falls back to its default, with a warning during development.
const finite = (number: number | undefined) => (Number.isFinite(number) ? number : undefined);
const isStep = (number: number | undefined): number is number => number !== undefined && number > 0 && number < Infinity;
const isPlaces = (number: number) => Number.isInteger(number) && number >= 0 && number <= MAX_DECIMALS;
const rules = computed(() => ({
  min: finite(min),
  max: finite(max),
  step: isStep(step) ? step : 1,
  decimals: isPlaces(decimals) ? decimals : 0,
  grouping,
  locale,
}));
type Rules = typeof rules.value;

/** An app can hand over `NaN`, like from `Number("abc")`. That's no number, so the field is empty. */
const held = computed(() => (Number.isFinite(value.value) ? value.value : null));
const textOf = (number: number | null, { locale: language, grouping: groups, decimals: places }: Rules = rules.value) =>
  writeNumber(number, language, groups, places);
/** The number as HTML writes it, which is what the form sends. */
const plainText = (number: number | null) => writeNumber(number, "en-US", false, 0);

// The server can't read what people type, so it sends a native number field. The script turns it
// into a text field.
const scripted = ref(false);
const early = earlyNumber(id);
const firstValue = held.value;

const text = ref(textOf(held.value));
/** Whether people are still typing, so an error doesn't show yet. */
const typing = ref(false);

/** What a number breaks, in words, or `""`. It only ever names numbers people can enter. */
function problemOf(number: number) {
  const { min: least, max: most, step: gap } = rules.value;
  if (least !== undefined && number < least) {
    return fill(words.value.tooLow, { min: textOf(least) });
  }
  // The highest number people can enter, which a step can put under `max`.
  const top = most === undefined ? Infinity : around(most, rules.value)[0];
  if (number > top) {
    return fill(words.value.tooHigh, { max: textOf(top) });
  }
  const [low, high] = around(number, rules.value);
  if (low === high) {
    return "";
  }
  return gap === 1 && Number.isInteger(least ?? 0) ? words.value.notWhole : fill(words.value.between, { low: textOf(low), high: textOf(high) });
}

/** What the field says now, whether or not people are done typing. */
const reading = computed<{ number: number | null; problem: string }>(() => {
  // The value's own text needs no reading, so one the app set with more digits than people can type stays.
  if (text.value === textOf(held.value)) {
    return { number: held.value, problem: held.value === null ? "" : problemOf(held.value) };
  }
  if (!text.value.trim()) {
    return { number: null, problem: "" };
  }
  const { value: number, problem } = readNumber(text.value, locale);
  if (number !== undefined) {
    return { number, problem: problemOf(number) };
  }
  if (problem === "long") {
    return { number: null, problem: words.value.tooLong };
  }
  const example = problemOf(1) ? stepped(null, 1, rules.value.step, rules.value) : 1;
  return { number: null, problem: fill(words.value.notNumber, { example: textOf(example) }) };
});
/** The number the field stands for: the value while its own text shows, past a limit too, or else what people typed. */
const meant = computed(() => {
  const { number, problem } = reading.value;
  return problem && text.value !== textOf(held.value) ? null : number;
});

/** Nothing to fix in a field people can't change, and nothing to read before the script. */
const isLocked = computed(() => disabled || readonly);
const error = computed(() => (scripted.value && !isLocked.value && !typing.value ? reading.value.problem : ""));

const isAtEnd = (direction: 1 | -1) => {
  const { number } = reading.value;
  return number !== null && stepped(number, direction, rules.value.step, rules.value) === number;
};

/** The keypad a phone shows. Some have no minus sign, so a number that can be negative gets the full keyboard. */
const keypad = computed(() => {
  const { min: least, step: gap, decimals: places } = rules.value;
  if (least === undefined || least < 0) {
    return undefined;
  }
  return Number.isInteger(least) && Number.isInteger(gap) && places === 0 ? "numeric" : "decimal";
});

/**
 * Puts the error and the form's number in the page. It runs after each render, and at once after
 * each edit too, since `Enter` submits right after the last digit.
 */
function apply() {
  input.value?.setCustomValidity(isLocked.value ? "" : reading.value.problem);
  if (sentInput.value) {
    sentInput.value.value = plainText(meant.value);
  }
}
watchEffect(apply, { flush: "post" });

/** The number the app and the field last agreed on. A change that comes back from the app isn't news. */
let settled = held.value;
/** The number the app last heard of in a `commit`, or set. While it isn't `settled`, a change of people's own is still open. */
let committed = held.value;

/** Shows the app's number, with its error, as the app sets it. */
function show() {
  // Another number for a change that's still open is what that change ends with, so a `commit` follows.
  if (committed === settled) {
    committed = held.value;
  }
  settled = held.value;
  text.value = textOf(held.value);
  typing.value = false;
}
/** Takes what the field says as the value, live, so a total beside it can follow. */
function take() {
  if (meant.value !== settled) {
    settled = meant.value;
    value.value = settled;
  }
  apply();
}

/** An app can turn a change down, or make another number of it, and the field then shows what the app holds. */
async function follow() {
  await nextTick();
  if (held.value !== settled) {
    show();
  }
}

/** A change is over. The app hears of the number it holds by now, which can be another than people typed. */
async function commit() {
  await follow();
  if (committed !== settled) {
    committed = settled;
    emit("commit", settled);
  }
}

function onInput(event: Event) {
  const showed = error.value;
  text.value = (event.target as HTMLInputElement).value;
  // An error that's already there stays until the text is right. A new one waits.
  if (!showed || !reading.value.problem) {
    typing.value = true;
  }
  clearTimeout(saying);
  take();
}

/** People left the field or pressed `Enter`. Text that's wrong stays as they wrote it. */
function onLeave() {
  typing.value = false;
  if (!reading.value.problem) {
    text.value = textOf(reading.value.number);
  }
  take();
  void commit();
}

// What the app changes while the page is open: the number, a limit, the language or the format.
watch([held, rules], ([number, next], [, before]) => {
  if (number !== settled) {
    // Nothing changes what people are typing. Once they're done, the field shows what the app holds.
    if (!typing.value) {
      show();
    }
    return;
  }
  if (next === before) {
    return;
  }
  if (text.value === textOf(held.value, before)) {
    text.value = textOf(held.value, next);
    return;
  }
  // The same text can be another number in the new language, so it's written again. Text that never was one stays.
  const { value: typed } = readNumber(text.value, before.locale);
  if (typed !== undefined && next.locale !== before.locale) {
    text.value = textOf(typed, next);
  }
  take();
});

// Steps. Once they pause, the new number is announced, since screen readers don't notice text a script changes.
const PAUSE = 300;
let saying: ReturnType<typeof setTimeout> | undefined;
function saySoon() {
  clearTimeout(saying);
  // With a real minus sign, since a screen reader can skip a hyphen as punctuation.
  saying = setTimeout(() => announce(text.value.replace("-", "−")), PAUSE);
}

/** Goes to the next allowed number, and says whether it moved. */
function move(direction: 1 | -1, isLarge = false) {
  if (isLocked.value) {
    return false;
  }
  typing.value = false;
  const { number } = reading.value;
  // Text that isn't a number is still people's own, so a step shows its error and never throws it away.
  if (number === null && text.value.trim()) {
    return false;
  }
  const gap = rules.value.step;
  const far = isStep(largeStep) ? largeStep : gap * 10;
  const next = stepped(number, direction, isLarge ? far : gap, rules.value);
  // Also at a limit, so people know the press was heard.
  saySoon();
  if (next === number) {
    return false;
  }
  text.value = textOf(next);
  take();
  void follow();
  return true;
}

const KEYS = new Map<string, [direction: 1 | -1, isLarge: boolean]>([
  ["ArrowUp", [1, false]],
  ["ArrowDown", [-1, false]],
  ["PageUp", [1, true]],
  ["PageDown", [-1, true]],
]);
function onKeydown(event: KeyboardEvent) {
  // The browser fires no `change` when people typed the same text again, and it's still theirs to check.
  if (event.key === "Enter" && !event.isComposing) {
    onLeave();
  }
  const target = KEYS.get(event.key);
  // With a modifier, the browser's own shortcut runs, like selecting to the start.
  if (!target || isLocked.value || event.isComposing || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  event.preventDefault();
  move(...target);
}
function onKeyup(event: KeyboardEvent) {
  if (KEYS.has(event.key)) {
    void commit();
  }
}

// The buttons act on release, as a click does, and repeat while they're held.
const HOLD = 500;
const REPEAT = 75;
/** The click that ends a press can come a moment after it, on a touch screen. */
const AFTERMATH = 300;
let repeating: ReturnType<typeof setTimeout> | undefined;
let resting: ReturnType<typeof setTimeout> | undefined;
/** What the press on a button has come to. The click after a hold, or after the pointer left, steps no more. */
let press: "none" | "down" | "held" | "up" | "off" = "none";
/** The pointer that pressed. */
let pointer = -1;

function onPointerdown(direction: 1 | -1, event: PointerEvent) {
  if (event.button !== 0) {
    return;
  }
  // A touch belongs to the button until it ends, unless it's let go. Then leaving the button is heard.
  const button = event.currentTarget as HTMLElement;
  if (button.hasPointerCapture(event.pointerId)) {
    button.releasePointerCapture(event.pointerId);
  }
  clearTimeout(resting);
  clearTimeout(repeating);
  press = "down";
  pointer = event.pointerId;
  const again = () => {
    press = "held";
    if (move(direction)) {
      repeating = setTimeout(again, REPEAT);
    }
  };
  repeating = setTimeout(again, HOLD);
}
/** The press ended. `isOff` when it ended anywhere but on the button. */
function endPress(isOff: boolean) {
  if (press !== "down" && press !== "held") {
    return;
  }
  clearTimeout(repeating);
  if (press === "held") {
    void commit();
  }
  if (press === "down" && !isOff) {
    press = "up";
    return;
  }
  press = "off";
}
/** The pointer is up, wherever it is. Until then, people can come back to a button they left, and it still steps no more. */
function onPointerGone(event: PointerEvent) {
  if (press === "off" && event.pointerId === pointer) {
    resting = setTimeout(() => (press = "none"), AFTERMATH);
  }
}
const onBlurWindow = () => endPress(true);
function onContextmenu(event: Event) {
  // A long press on a touch screen would open a menu over the button.
  if (press === "held") {
    event.preventDefault();
  }
}
function onClick(direction: 1 | -1) {
  const isSpent = press === "off";
  press = "none";
  if (!isSpent) {
    move(direction);
    void commit();
  }
}

/** Focus stays where it was as people press a button, so no phone opens its keyboard. A press on the unit goes to the input. */
function onMousedown(event: MouseEvent) {
  const target = event.target as Element;
  if (target.closest("input")) {
    return;
  }
  event.preventDefault();
  if (!target.closest("button")) {
    input.value?.focus();
  }
}

/** The field's own name, for the buttons' names. */
const label = ref("");
function readName() {
  const el = input.value;
  const labelledBy = el?.getAttribute("aria-labelledby")?.split(/\s+/).map((part) => document.getElementById(part));
  const texts = labelledBy
    ? labelledBy.map((part) => part?.textContent)
    : [el?.getAttribute("aria-label") ?? [...(el?.labels ?? [])].map((part) => part.textContent).join(" ")];
  label.value = texts.join(" ").replaceAll(/\s+/g, " ").trim();
}
const nameOf = (sentence: string) => fill(sentence, { name: label.value }).trim();
onUpdated(readName);

/** A form's reset brings the first number back. It empties the field itself, once this event is over. */
function onReset(event: Event) {
  setTimeout(async () => {
    if (event.defaultPrevented || !input.value || event.target !== input.value.form) {
      return;
    }
    if (settled !== firstValue || held.value !== firstValue) {
      settled = firstValue;
      value.value = firstValue;
      await nextTick();
    }
    show();
    committed = settled;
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
  readName();
  document.addEventListener("reset", onReset);
  window.addEventListener("blur", onBlurWindow);
  window.addEventListener("pointerup", onPointerGone);
  window.addEventListener("pointercancel", onPointerGone);
  // A number people typed before the script is the one they meant, and it goes by the same rules.
  if (early !== undefined && early !== plainText(firstValue)) {
    text.value = early ? textOf(Number(early)) : "";
    typing.value = document.activeElement === input.value;
    take();
    // Someone who's still in the field commits it as they leave.
    if (!typing.value) {
      void commit();
    }
  }

  if (import.meta.env.DEV) {
    const warn = (sentence: string) => console.warn(`[NumberInput] ${sentence}`, root.value);
    if (!label.value) {
      warn("has no name: give it a <label for>, or put it in a Field.");
    }
    watchEffect(() => {
      if (min !== undefined && max !== undefined && min > max) {
        warn(`has a min, ${min}, after its max, ${max}, so no number is right.`);
      }
      if (!isStep(step)) {
        warn(`can't step by ${step}: pass a step above 0, like 0.01 for a price.`);
      }
      // Zeros people see and can't change, since a number with those decimals is refused.
      if (decimals > Math.max(decimalsOf(rules.value.step), decimalsOf(rules.value.min ?? 0))) {
        warn(`shows ${decimals} decimals, and a step of ${step} refuses most numbers with them: pass a smaller step, like 0.01 for a price.`);
      }
    });
    watchEffect(() => {
      if (value.value !== null && !Number.isFinite(value.value)) {
        warn(`can't read its value, ${JSON.stringify(value.value) ?? "undefined"}: pass a number, or null for an empty field.`);
      }
    });
  }
});
onBeforeUnmount(() => {
  document.removeEventListener("reset", onReset);
  window.removeEventListener("blur", onBlurWindow);
  window.removeEventListener("pointerup", onPointerGone);
  window.removeEventListener("pointercancel", onPointerGone);
  for (const timer of [saying, repeating, resting]) {
    clearTimeout(timer);
  }
});
</script>

<template>
  <div ref="root" class="number-input" v-bind="rootAttrs()" :data-size="size" @invalid.capture="typing = false">
    <div data-slot="field" @mousedown="onMousedown">
      <button
        v-if="scripted && steppers && !readonly"
        type="button"
        data-slot="decrease"
        tabindex="-1"
        :aria-controls="id"
        :aria-label="nameOf(words.decrease)"
        :aria-disabled="isAtEnd(-1) ? 'true' : undefined"
        :disabled="disabled"
        @pointerdown="onPointerdown(-1, $event)"
        @pointerup="endPress(false)"
        @pointercancel="endPress(true)"
        @pointerleave="endPress(true)"
        @contextmenu="onContextmenu"
        @click="onClick(-1)"
      >
        <slot name="decreaseIcon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
        </slot>
      </button>
      <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
        <slot name="leading" />
      </span>
      <!-- `type` comes before `value`, since a number field drops any text that isn't a plain number. -->
      <input
        :id="id"
        ref="input"
        data-slot="control"
        :type="scripted ? 'text' : 'number'"
        :value="scripted ? text : plainText(held)"
        :name="scripted ? undefined : name"
        :form="form"
        :min="scripted ? undefined : rules.min"
        :max="scripted ? undefined : rules.max"
        :step="scripted ? undefined : rules.step"
        :inputmode="scripted ? keypad : undefined"
        autocomplete="off"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        v-bind="nameAttrs()"
        :aria-describedby="describedBy()"
        :aria-invalid="isInvalid()"
        @input="onInput"
        @change="onLeave"
        @blur="onLeave"
        @keydown="onKeydown"
        @keyup="onKeyup"
      />
      <span v-if="$slots.trailing" data-slot="trailing" aria-hidden="true">
        <slot name="trailing" />
      </span>
      <button
        v-if="scripted && steppers && !readonly"
        type="button"
        data-slot="increase"
        tabindex="-1"
        :aria-controls="id"
        :aria-label="nameOf(words.increase)"
        :aria-disabled="isAtEnd(1) ? 'true' : undefined"
        :disabled="disabled"
        @pointerdown="onPointerdown(1, $event)"
        @pointerup="endPress(false)"
        @pointercancel="endPress(true)"
        @pointerleave="endPress(true)"
        @contextmenu="onContextmenu"
        @click="onClick(1)"
      >
        <slot name="increaseIcon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </slot>
      </button>
      <!-- What the form sends. A disabled field sends nothing, as a native one does. -->
      <input
        v-if="scripted && name && !disabled"
        ref="sent-input"
        type="hidden"
        data-slot="value"
        :name="name"
        :form="form"
        :value="plainText(meant)"
      />
    </div>
    <!-- It isn't a live region. People hear it with the field it describes, and it never talks over the next one. -->
    <p :id="`${id}-message`" data-slot="message" :lang="locale">{{ error }}</p>
  </div>
</template>
