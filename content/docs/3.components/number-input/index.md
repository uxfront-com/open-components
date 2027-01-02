---
title: Number Input
description: How to build a number input that reads the numbers people type, steps to the next one and says what's wrong without changing a digit.
seo:
  title: "Accessible Number Input - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A number input is a field for an exact amount, like a quantity, a price or a weight. People type the number the way they'd write it, or change it a step at a time with a key or a button.

Most of them get in the way of the number. Think of a quantity that turns from 12 into 8 without a word, an order that changes as people scroll past it, or a German price that arrives a hundred times too high.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/number-input/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a number input looks, from its parts, sizes and buttons to its borders, its errors and the tokens that change them.
:::

:::card{to="/docs/components/number-input/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a number input behaves for every person, from typed numbers and clear errors to steps, units, languages and what works before a script.
:::

:::card{to="/docs/components/number-input/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Number Input, from a number in and out to its form, its limits, its events and the errors it sets.
:::

:::card{to="/docs/components/number-input/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in, build and check a number input, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Number Input from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type and step as you read.

Inkline's Number Input has the standard's names for its props, its slots and `commit`, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`. In Vue, you bind its number with `v-model:value`, where the code on these pages has `v-model`. It adds a `color` and a `variant` for the field, and the examples leave both at their defaults. Nobody has checked it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Number Input with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/number-input/ax#deterministic).

With Astro picked, the examples show the browser's own number field, with no buttons of ours and nothing in the line under it, since an Astro component runs no script. The playground shows React there.

::inkline-example{example="number-input/NumberInputPlayground" title="Number Input playground" controls :height="420"}
::

| Aspect | Number Input |
| ------ | ------------ |
| Element | One `<input type="text">`, a `<button>` on each side of it and a line for the error |
| Role | `textbox`, from the browser, and never `spinbutton` |
| Name | Its `<label>`. The buttons have "Decrease" and "Increase", then the same label |
| Value | A number, or `null` for an empty field |
| Keyboard | Up and Down go one step, `Page Up` and `Page Down` go ten. `Home`, `End`, Left and Right move the caret. `Enter` checks the number and submits the form |
| Pointer | A press on a button goes one step, and holding it repeats. The scroll wheel does nothing |
| States | Hover, focus, invalid, read-only, disabled, and a button that can't go further |
| Before the script | `<input type="number">`, with the same name and limits |
| Languages | The separators and the digits follow `locale`. The form sends `1234.5` in all of them |
| Pattern | The arrow and Page keys of the APG's [Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), without its role and its `Home` and `End` |
| WCAG 2.2 | 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.2, 2.5.8, 3.1.2, 3.3.1, 3.3.2, 3.3.3, 4.1.2 and 4.1.3, among others |

It isn't the right field for everything made of digits. A code, a card or a phone number is text, and it goes in an [Input](/docs/components/input). [Number Input or something else?](/docs/components/number-input/ux#number-input-or-something-else) says when to pick each one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A number input meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Number Input, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like checking each number again on the server, and you check them when you review a screen.

**Both** rules need the two to work together, like a unit: you say it in the label, and the Number Input shows it beside the number.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and more than one in three of the rules name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide.

The rest are our own **Open Components** rules, like never turning a typed number into another one. Where a rule goes further than its criterion, its basis says **beyond**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/number-input/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/number-input/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/number-input/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/number-input/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. It does its part of every rule in the checklist, apart from `number-input/heard-well`, since we haven't checked it with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one component, two helpers and a stylesheet. `parse.ts` reads what people type and works out where a step lands. It has no Vue in it, so it works in any framework. `early.ts` keeps a number people entered before the script started.

The [Button](/docs/components/button#reference-implementation)'s `tokens.css` has the colors, and its `announce.ts` says the new number after a step. Copy both beside it.

The tests are in `NumberInput.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [NumberInput.vue]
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
```

```ts [parse.ts]
// Text to a number and back, in a language's own digits and separators, and where a step lands.
// It's plain JavaScript with no framework in it, and `Intl` is all it needs.

export interface NumberRules {
  min?: number;
  max?: number;
  /** The gap between two allowed numbers, counted from `min`, or else from 0. */
  step: number;
}

export interface Reading {
  value?: number;
  /** `number` for text that isn't one, and `long` for more digits than a number can hold. */
  problem?: "number" | "long";
}

/** The digits a JavaScript number keeps, whatever they are. */
const MAX_DIGITS = 15;
/** Longer text than any number needs, with its separators. Reading stops there, so a pasted book can't hang the page. */
const MAX_LENGTH = 100;
/** The most decimals every browser's `Intl` can write. */
export const MAX_DECIMALS = 20;
/** The most decimals `toFixed` can write. */
const MAX_PLACES = 100;

/** The zeros of the Arabic, Persian, Devanagari and full-width digits. The other nine follow each one. */
const OTHER_ZEROS = ["٠", "۰", "०", "０"].map((zero) => zero.codePointAt(0) ?? 0);

/** Undoes the error an app's own sum brings in, like 0.1 + 0.2. A whole number has none. */
export const exact = (value: number) => (Number.isInteger(value) ? value : Number(value.toPrecision(MAX_DIGITS)));

function marksOf(locale: string) {
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(-12_345_678.9);
  const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9_876_543_210);
  return {
    group: plainMark(parts.find(({ type }) => type === "group")?.value ?? ","),
    decimal: parts.find(({ type }) => type === "decimal")?.value ?? ".",
    digits: [...digits].reverse(),
  };
}

/** One kind of space and one kind of apostrophe, whichever the language or the keyboard has. */
const plainMark = (text: string) => text.replaceAll(/\s/g, " ").replaceAll("’", "'");

/** `text` as "1234.5", given what separates its groups and its decimals, or `undefined` when it isn't a number. */
function plain(text: string, group: string, decimal: string) {
  const [whole = "", fraction = "", ...more] = text.split(decimal);
  if (more.length > 0 || !/^\d*$/.test(fraction)) {
    return undefined;
  }
  const separator = [group, " ", "'"].find((mark) => whole.includes(mark));
  const groups = separator ? whole.split(separator) : [whole];
  // Groups are whole, so "1,23,4" isn't a number. Those in the middle can have two digits, as in India.
  const isWhole = separator
    ? /^\d{1,3}$/.test(groups[0] ?? "") && groups.slice(1, -1).every((part) => /^\d{2,3}$/.test(part)) && /^\d{3}$/.test(groups.at(-1) ?? "")
    : /^\d*$/.test(whole);
  const digits = groups.join("");
  return isWhole && digits + fraction ? `${digits || "0"}.${fraction || "0"}` : undefined;
}

/** Reads what people type or paste. It never guesses: text that isn't a number has a `problem` and no value. */
export function readNumber(text: string, locale: string): Reading {
  const { group, decimal, digits } = marksOf(locale);
  const latin = text
    // The marks that set a number's direction.
    .replaceAll(/[\u200E\u200F\u061C\u2066-\u2069]/g, "")
    .replaceAll(/\p{Nd}/gu, (digit) => {
      const own = digits.indexOf(digit);
      if (own >= 0) {
        return String(own);
      }
      const code = digit.codePointAt(0) ?? 0;
      const zero = OTHER_ZEROS.find((first) => code >= first && code < first + 10);
      return zero === undefined ? digit : String(code - zero);
    })
    .replaceAll("．", ".")
    .replaceAll("，", ",");
  // A currency or percent sign around the number goes. One inside it isn't skipped, since "1$2" could be anything.
  const [first, last] = [latin.search(/\d/), latin.search(/\d\D*$/)];
  const bare = latin.replaceAll(/[\p{Sc}%٪]/gu, (sign, at: number) => (at > first && at < last ? sign : ""));
  const signed = plainMark(bare).trim();
  const isNegative = /^[-−–﹣－]/.test(signed);
  const unsigned = signed.replace(/^[-−–﹣－+] */, "");
  if (unsigned.length > MAX_LENGTH) {
    return { problem: /^[\d.,٬٫' ]*$/.test(unsigned) ? "long" : "number" };
  }
  const found =
    plain(unsigned, group, decimal) ??
    // The other way round, only for text the language itself can't read.
    (decimal === "." ? plain(unsigned, ".", ",") : plain(unsigned, ",", "."));
  if (found === undefined) {
    return { problem: "number" };
  }
  const significant = found.replace(/\.?0*$/, "").replace(".", "").replace(/^0+/, "");
  if (significant.length > MAX_DIGITS) {
    return { problem: "long" };
  }
  // `|| 0` turns -0 into 0.
  return { value: Number(isNegative ? `-${found}` : found) || 0 };
}

/** How many decimals a number has, also one JavaScript writes with an exponent, like 1e-7. */
export function decimalsOf(value: number) {
  const [digits = "", power = "0"] = String(value).split("e");
  return Math.min(MAX_PLACES, Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(power)));
}

/** Writes a number the language's way, with at least `decimals` decimals and all of its own. */
export function writeNumber(value: number | null, locale: string, grouping: boolean, decimals: number) {
  if (value === null) {
    return "";
  }
  const number = exact(value) || 0;
  return new Intl.NumberFormat(locale, {
    useGrouping: grouping,
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(decimals, Math.min(MAX_DECIMALS, decimalsOf(number))),
  }).format(number);
}

const stepOf = (step: number) => (step > 0 && step < Infinity ? step : 1);

/** Division that rounds down below zero too. BigInt's own rounds toward it. */
function floorDivide(count: bigint, by: bigint) {
  const whole = count / by;
  return count % by < BigInt(0) ? whole - BigInt(1) : whole;
}

/**
 * The allowed numbers around `value`, counted in whole numbers. Subtracting `min` from a fraction
 * leaves an error no rounding catches, since 35.6 - 35.5 isn't 0.1. So each number first becomes a
 * count of the smallest decimal any of them has.
 */
function gridOf(value: number, { min: least, step }: NumberRules) {
  const min = least !== undefined && Number.isFinite(least) ? least : 0;
  const places = Math.max(...[value, min, stepOf(step)].map((number) => decimalsOf(exact(number))));
  // `toFixed` writes a number from 1e21 up with an exponent, which BigInt can't read.
  const count = (number: number) =>
    Number.isInteger(number)
      ? BigInt(number) * BigInt(`1${"0".repeat(places)}`)
      : BigInt(exact(number).toFixed(places).replace(".", ""));
  const base = count(min);
  const unit = count(stepOf(step));
  return {
    below: floorDivide(count(value) - base, unit),
    isOn: (count(value) - base) % unit === BigInt(0),
    at: (index: bigint) => Number(`${base + index * unit}e-${places}`),
  };
}

/** The two allowed numbers around `value`, which are the same when it's allowed. Limits are up to you. */
export function around(value: number, rules: NumberRules): [number, number] {
  if (!Number.isFinite(value)) {
    return [value, value];
  }
  const { below, isOn, at } = gridOf(value, rules);
  return [at(below), at(isOn ? below : below + BigInt(1))];
}

/**
 * Where a press goes from `value`: to the next allowed number, or `amount` further from one that's
 * allowed, and never past a limit. An empty field starts at 0.
 */
export function stepped(value: number | null, direction: 1 | -1, amount: number, rules: NumberRules) {
  const { min = -Infinity, max = Infinity } = rules;
  const from = exact(value ?? 0);
  // The highest allowed number, which a step can put under `max`.
  const top = around(max, rules)[0];
  if (value !== null && (direction > 0 ? from >= top : from <= min)) {
    return value;
  }
  const { below, isOn, at } = gridOf(from, rules);
  const presses = Math.round(exact(amount / stepOf(rules.step)));
  const steps = BigInt(Number.isFinite(presses) ? Math.max(1, presses) : 1);
  const next = isOn ? below + BigInt(direction) * steps : below + BigInt(direction > 0 ? 1 : 0);
  return Math.max(min, Math.min(top, at(next)));
}
```

```ts [early.ts]
/**
 * What's in the server's native number field as the component starts, before the framework takes the
 * markup over. People may have typed a number while the script loaded, or the browser may have put
 * one back as they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a
 * component that wasn't in the server's markup. Text that isn't a number reads as "", as the
 * browser keeps it to itself.
 */
export function earlyNumber(id: string) {
  const fields = globalThis.document?.querySelectorAll<HTMLInputElement>('input[type="number"][data-slot="control"]') ?? [];
  return [...fields].find((field) => field.id === id)?.value;
}
```

```css [number-input.css]
/* What the Number Input draws. The root sets every variable, so one class on it restyles the field,
   the buttons and the error.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .number-input {
    /* Set per size. They're the Input's, so the two line up in a form. */
    --number-input--height: 2.25rem;
    --number-input--padding: 0.75rem;
    --number-input--gap: 0.5rem;
    --number-input--font-size: 0.875rem;
    --number-input--icon--size: 1rem;
    --number-input--radius: 0.5rem;
    /* The text color at 55%, which has 3:1 against the page, so people can see where to type. */
    --number-input--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --number-input--border-width: 1px;
    /* The text color at 70%, which has 4.5:1 against the page. */
    --number-input--unit--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --number-input--icon--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --number-input--stepper--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --number-input--message--color: var(--color--error-text);
    --number-input--message--font-size: 0.8125rem;
    --number-input--message--gap: 0.375rem;

    box-sizing: border-box;
    inline-size: 100%;
    /* In a flex row, it can get narrower than an <input> is on its own, rather than overflow. */
    min-inline-size: 0;
    color: var(--color--neutral-text);
    font-size: var(--number-input--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .number-input[data-size="xs"] {
    --number-input--height: 1.5rem;
    --number-input--padding: 0.5rem;
    --number-input--gap: 0.25rem;
    --number-input--font-size: 0.75rem;
    --number-input--icon--size: 0.875rem;
    --number-input--radius: 0.375rem;
    --number-input--message--font-size: 0.75rem;
  }
  .number-input[data-size="sm"] {
    --number-input--height: 2rem;
    --number-input--padding: 0.625rem;
    --number-input--radius: 0.375rem;
  }
  .number-input[data-size="lg"] {
    --number-input--height: 2.5rem;
    --number-input--padding: 0.875rem;
    --number-input--font-size: 1rem;
    --number-input--icon--size: 1.25rem;
    --number-input--message--font-size: 0.875rem;
  }
  .number-input[data-size="xl"] {
    --number-input--height: 3rem;
    --number-input--padding: 1rem;
    --number-input--font-size: 1rem;
    --number-input--icon--size: 1.25rem;
    --number-input--radius: 0.75rem;
    --number-input--message--font-size: 0.875rem;
  }

  /* The field. `::after` draws the one border around the number, its unit and the buttons. It's
     drawn over them, so it takes no room and each target keeps the full height. */
  .number-input > [data-slot="field"] {
    position: relative;
    display: flex;
    align-items: stretch;
    box-sizing: border-box;
    /* A minimum rather than a height, so the field grows with larger text. */
    min-block-size: var(--number-input--height);
    border-radius: var(--number-input--radius);
    cursor: text;
  }
  .number-input > [data-slot="field"]::after {
    content: "";
    position: absolute;
    inset: 0;
    border: var(--number-input--border-width) solid var(--number-input--border-color);
    border-radius: var(--number-input--radius);
    pointer-events: none;
  }
  .number-input > [data-slot="field"] > [data-slot="control"] {
    flex: 1;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    margin: 0;
    padding: 0 var(--number-input--padding);
    border: 0;
    border-radius: var(--number-input--radius);
    background-color: transparent;
    color: inherit;
    font: inherit;
    /* Every digit is as wide as the next, so a number doesn't jump as it's stepped. */
    font-variant-numeric: tabular-nums;
    letter-spacing: inherit;
    /* A number runs left to right in every language, so the minus of -5 stays before it. */
    direction: ltr;
    text-align: left;
    /* The field draws the focus ring, around the whole of it. */
    outline: none;
  }
  .number-input:dir(rtl) > [data-slot="field"] > [data-slot="control"] {
    text-align: right;
  }
  .number-input > [data-slot="field"] > [data-slot="control"]::placeholder {
    /* 4.5:1 against the page. Firefox lowers its opacity on its own. */
    color: color-mix(in srgb, currentColor 70%, transparent);
    opacity: 1;
  }

  /* The unit, beside the number, down to the gap. */
  .number-input > [data-slot="field"] > :is([data-slot="leading"], [data-slot="trailing"]) {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--number-input--unit--color);
    white-space: nowrap;
  }
  .number-input > [data-slot="field"] > [data-slot="leading"] {
    margin-inline-end: calc(var(--number-input--gap) - var(--number-input--padding));
    padding-inline-start: var(--number-input--padding);
  }
  .number-input > [data-slot="field"] > [data-slot="trailing"] {
    margin-inline-start: calc(var(--number-input--gap) - var(--number-input--padding));
    padding-inline-end: var(--number-input--padding);
  }

  /* The buttons, as wide as the field is tall. */
  .number-input > [data-slot="field"] > button {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--number-input--height);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--number-input--radius);
    background: transparent;
    color: var(--number-input--icon--color);
    cursor: pointer;
    /* A quick second press never zooms the page, and holding one selects no text and opens no menu. */
    touch-action: manipulation;
    user-select: none;
    -webkit-touch-callout: none;
  }
  .number-input > [data-slot="field"] > button svg {
    flex: none;
    inline-size: var(--number-input--icon--size);
    block-size: var(--number-input--icon--size);
  }

  /* The error. It takes no room while there's none, like the Field's. */
  .number-input > [data-slot="message"] {
    margin: var(--number-input--message--gap) 0 0;
    color: var(--number-input--message--color);
    font-size: var(--number-input--message--font-size);
    line-height: 1.5;
    overflow-wrap: break-word;
  }
  .number-input > [data-slot="message"]:empty {
    display: none;
  }

  /* States. Each reads the attribute that exposes it, so what people see and what assistive
     technologies report can't drift apart. */
  @media (hover: hover) {
    .number-input > [data-slot="field"]:where(:not(:has(> [data-slot="control"]:is(:disabled, [readonly])))):hover {
      --number-input--border-color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    }
    .number-input > [data-slot="field"] > button:enabled:not([aria-disabled="true"]):hover {
      background-color: var(--number-input--stepper--hover--background);
    }
  }
  .number-input > [data-slot="field"]:has(> [data-slot="control"]:focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .number-input > [data-slot="field"]:has(> [data-slot="control"][readonly]) {
    cursor: default;
  }
  .number-input > [data-slot="field"]:has(> [data-slot="control"][readonly])::after {
    /* Dashed, so it reads as something you can't change, while the number keeps its contrast. */
    border-style: dashed;
  }
  /* A thicker border, drawn over the field, so it doesn't grow. */
  .number-input > [data-slot="field"]:has(> [data-slot="control"][aria-invalid="true"]) {
    --number-input--border-color: var(--color--error-text);
    --number-input--border-width: 2px;
  }
  /* A button that can't go further. */
  .number-input > [data-slot="field"] > button[aria-disabled="true"] {
    opacity: 0.5;
    cursor: default;
  }
  .number-input > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .number-input > [data-slot="field"] > :disabled {
    opacity: 1;
    cursor: not-allowed;
  }

  /* On touch screens, the text is at least 16px, or Safari on iOS zooms in when an input gets
     focus, and each button's hit area reaches past it to 44px. */
  @media (any-pointer: coarse) {
    .number-input > [data-slot="field"] {
      font-size: max(var(--number-input--font-size), 1rem);
    }
    .number-input > [data-slot="field"] > button::after {
      content: "";
      position: absolute;
      inset: min(0px, (var(--number-input--height) - 2.75rem) / 2);
    }
  }

  /* With more contrast, the border, the unit and the icons are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .number-input {
      --number-input--border-color: var(--color--neutral-text);
      --number-input--unit--color: var(--color--neutral-text);
      --number-input--icon--color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .number-input > [data-slot="field"]:has(> [data-slot="control"]:focus-visible) {
      outline-color: Highlight;
    }
    .number-input > [data-slot="field"] > button[aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
    .number-input > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
      opacity: 1;
      color: GrayText;
    }
    .number-input > [data-slot="field"]:has(> [data-slot="control"]:disabled)::after {
      border-color: GrayText;
    }
  }
}
```

```ts [NumberInput.test.ts]
import { createEvent, fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import NumberInput from "./NumberInput.vue";
import { around, readNumber, stepped, writeNumber } from "./parse";

// jsdom captures no pointers, so no button ever holds one.
beforeAll(() => {
  HTMLElement.prototype.hasPointerCapture = () => false;
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const NAME = "Quantity";
type Props = Record<string, unknown>;
type User = ReturnType<typeof userEvent.setup>;

/** A number with its label, in a form. */
const form = (props: Props = {}, slots = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "qty" }, NAME),
    h(NumberInput, { id: "qty", name: "qty", ...props }, slots),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the number, and whose props a test can change. */
async function setup(given: Props = {}, first: number | null = null, accept: (next: number | null) => number | null = (next) => next) {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const commits = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: number | null) => {
        changes(next);
        value.value = accept(next);
      },
      onCommit: commits,
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, commits, user: userEvent.setup(), app, ...page };
}

const input = () => screen.getByRole<HTMLInputElement>("textbox");
const line = () => document.getElementById("qty-message")!;
const plus = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Increase/ });
const minus = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Decrease/ });
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).get("qty");
/** The first number comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
/** Types a number in place of the one there, and leaves the field. */
async function enter(user: User, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text);
  }
  await user.tab();
}
/** Presses a button with a mouse or a finger, without letting go. */
const hold = (button: HTMLElement) => fireEvent.pointerDown(button, { button: 0, pointerId: 1 });
async function release(button: HTMLElement) {
  await fireEvent.pointerUp(button, { pointerId: 1 });
  // A finger leaves the button as it lifts, before the click.
  await fireEvent.pointerLeave(button, { pointerId: 1 });
  await fireEvent.click(button);
}

describe("NumberInput", () => {
  describe("typing", () => {
    it("number-input/typing-works: takes a typed and a pasted number, with no need for the buttons", async () => {
      const { user, value } = await setup({ steppers: false });
      await enter(user, "12");
      expect(value.value).toBe(12);
      await user.clear(input());
      await user.click(input());
      await user.paste("1,300");
      await user.tab();
      expect(value.value).toBe(1300);
    });

    it.each([
      ["en-US", "1,234.5"],
      ["de-DE", "1.234,5"],
      ["fa-IR", "۱٬۲۳۴٫۵"],
      ["ar-EG", "١٬٢٣٤٫٥"],
    ])("number-input/locale-format: reads and writes 1234.5 in %s, typed and pasted", async (locale, text) => {
      const { user, value } = await setup({ locale, step: 0.1 });
      await enter(user, text);
      expect([value.value, input().value, sent()]).toEqual([1234.5, text, "1234.5"]);
      await enter(user, "");
      await user.click(input());
      await user.paste(text);
      await user.tab();
      expect([value.value, input().value, sent()]).toEqual([1234.5, text, "1234.5"]);
    });

    it("number-input/locale-format: reads back what it writes, in 20 languages", () => {
      const locales = "en-US en-IN de-DE de-CH de-AT fr-FR es-ES pl-PL pt-PT sv-SE ar-EG fa-IR hi-IN bn-BD my-MM he-IL ja-JP ru-RU lt-LT sl-SI".split(" ");
      for (const locale of locales) {
        for (const number of [0, 0.1, -0.5, 1234, 1234.5, -1_234_567.89, 999_999_999_999.25, 1e-7]) {
          const texts = [true, false].map((grouping) => writeNumber(number, locale, grouping, 0));
          expect(texts.map((text) => readNumber(text, locale).value)).toEqual([number, number]);
        }
      }
    });

    it("number-input/locale-format: shows the decimals and the groups it's asked for", async () => {
      const { props } = await setup({ decimals: 2, step: 0.01 }, 1234.5);
      expect(input()).toHaveValue("1,234.50");
      Object.assign(props, { decimals: 0, step: 1, grouping: false });
      await nextTick();
      expect(input()).toHaveValue("1234.5");
    });

    it.each([
      ["en-US", "1234.5", 1234.5],
      ["en-US", " 1 234.5 ", 1234.5],
      ["en-US", "$1,234.50", 1234.5],
      ["en-US", "-$5", -5],
      ["en-US", "45%", 45],
      ["en-US", ".5", 0.5],
      ["en-US", "5.", 5],
      ["en-US", "007", 7],
      ["en-US", "+5", 5],
      ["en-US", "−5", -5],
      ["en-US", "–5", -5],
      ["en-US", "-0", 0],
      ["de-DE", "1.234,50 €", 1234.5],
      ["fr-FR", "1\u202F234,5", 1234.5],
      ["de-CH", "1'234.5", 1234.5],
      ["en-IN", "12,34,567", 1_234_567],
      ["fa-IR", "1234.5", 1234.5],
      ["ja-JP", "１２３", 123],
      ["ja-JP", "１，２３４．５", 1234.5],
      ["en-US", "$ -5", -5],
      // The other convention, only where the language can't read the text.
      ["en-US", "1.234,5", 1234.5],
      ["en-US", "1,5", 1.5],
      ["de-DE", "1.5", 1.5],
      ["en-US", "1,234", 1234],
      ["de-DE", "1.234", 1234],
    ])("number-input/forgiving-formats: in %s, reads %s as %d", (locale, text, number) => {
      expect(readNumber(text, locale)).toEqual({ value: number });
    });

    it.each(["two", "12 kg", "1e3", "(5)", "1/2", "--5", "-", ".", "1.2.3", "1,23,4", "1 2", "1$2"])(
      "number-input/never-guesses: %s is an error, and stays as it is",
      async (text) => {
        const { user, value } = await setup({ step: 0.1 });
        await enter(user, text);
        expect([value.value, input().value, line().textContent, sent()]).toEqual([null, text, "Enter a number, like 1", ""]);
      },
    );

    it("number-input/never-guesses: more than 15 digits is an error of its own", async () => {
      const { user, value } = await setup();
      await enter(user, "9007199254740993");
      expect([value.value, input().value, line().textContent]).toEqual([null, "9007199254740993", "Enter at most 15 digits"]);
    });

    it("number-input/never-guesses: takes text of any length without hanging", () => {
      const start = performance.now();
      expect(readNumber(`1${"0".repeat(200_000)}1`, "en-US")).toEqual({ problem: "long" });
      expect(readNumber("x".repeat(200_000), "en-US")).toEqual({ problem: "number" });
      expect(performance.now() - start).toBeLessThan(2000);
    });

    it("number-input/leaves-text-alone: changes nothing while people type", async () => {
      const { user, value } = await setup({ step: 0.01, decimals: 2 });
      await user.type(input(), "1234.5");
      expect(input()).toHaveValue("1234.5");
      expect(value.value).toBe(1234.5);
      expect(input()).toHaveFocus();
      await user.tab();
      expect(input()).toHaveValue("1,234.50");
    });

    it("number-input/leaves-text-alone: an app that turns a number down waits until people are done", async () => {
      const { user, value } = await setup({}, 5, (next) => (next !== null && next > 10 ? 10 : next));
      await user.clear(input());
      await user.type(input(), "200");
      expect(input()).toHaveValue("200");
      await user.tab();
      await nextTick();
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it.each([
      [{ min: 0 }, "numeric"],
      [{ min: 0, step: 0.5 }, "decimal"],
      [{ min: 0.5 }, "decimal"],
      [{ min: -5 }, null],
      [{}, null],
    ])("number-input/fitting-keypad: with %o, it's %s", async (props, inputmode) => {
      await setup(props);
      expect(input().getAttribute("inputmode")).toBe(inputmode);
    });
  });

  describe("limits and errors", () => {
    it.each([
      [{ min: 1, max: 8 }, "12", "Enter 8 or less"],
      [{ min: 1, max: 8 }, "0", "Enter 1 or more"],
      [{ min: 1, max: 8 }, "1.5", "Enter a whole number"],
      [{ step: 5 }, "7", "Enter 5 or 10"],
      [{ min: 1000 }, "7", "Enter 1,000 or more"],
      // Never a number that's refused, where the step puts the highest one under `max`.
      [{ min: 1, max: 8, step: 5 }, "7", "Enter 6 or less"],
      [{ min: 1, max: 8, step: 5 }, "12", "Enter 6 or less"],
      [{ min: 1, max: 8, step: 5 }, "3", "Enter 1 or 6"],
      [{ step: 5 }, "x", "Enter a number, like 5"],
      [{ max: -3 }, "x", "Enter a number, like -3"],
    ])("number-input/never-clamps number-input/error-text: with %o, %s stays, with its error", async (props, text, error) => {
      const { user, value } = await setup(props);
      await enter(user, text);
      expect([value.value, input().value, line().textContent, sent()]).toEqual([null, text, error, ""]);
    });

    it("number-input/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup({ max: 80 });
      await user.type(input(), "812");
      expect(line()).toBeEmptyDOMElement();
      await user.tab();
      expect(line()).toHaveTextContent("Enter 80 or less");
      await user.type(input(), "3");
      expect(line()).toHaveTextContent("Enter 80 or less");
      await user.type(input(), "{Backspace}{Backspace}{Backspace}");
      expect(line()).toBeEmptyDOMElement();
      await user.type(input(), "99");
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/validate-late: Enter that ends a word being composed checks nothing", async () => {
      const { user } = await setup({ max: 8 });
      await user.type(input(), "12");
      await fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/validate-late: Enter shows it, and so does a form's check", async () => {
      const { user } = await setup({ max: 8 });
      await user.type(input(), "12{Enter}");
      expect(line()).toHaveTextContent("Enter 8 or less");
      await user.type(input(), "{Backspace}{Backspace}13");
      expect(line()).toBeEmptyDOMElement();
      formOf().requestSubmit();
      await nextTick();
      expect(line()).toHaveTextContent("Enter 8 or less");
    });

    it("number-input/error-look: an error is in words, beside its color", async () => {
      await setup({ max: 8 }, 12);
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter 8 or less");
    });
  });

  describe("steps", () => {
    it.each<[number | null, string, Props, number | null]>([
      [null, "{ArrowUp}", {}, 1],
      [null, "{ArrowDown}", { min: 0 }, 0],
      [null, "{ArrowUp}", { min: 5 }, 5],
      [7, "{ArrowUp}", { step: 5 }, 10],
      [7, "{ArrowDown}", { step: 5 }, 5],
      [8, "{ArrowUp}", { max: 8 }, 8],
      [5, "{ArrowUp}", { min: 0, max: 8, step: 5 }, 5],
      [95, "{PageUp}", { max: 100 }, 100],
      [12, "{ArrowDown}", { min: 1, max: 8 }, 8],
      // Past the limit the app set it to, Up changes nothing, for the app too.
      [12, "{ArrowUp}", { min: 1, max: 8 }, 12],
    ])("number-input/steps-to-allowed: from %s, %s with %o goes to %s", async (first, key, props, next) => {
      const { user, value } = await setup(props, first);
      await user.type(input(), key);
      expect(value.value).toBe(next);
    });

    it("number-input/steps-to-allowed: a step never throws away text that isn't a number", async () => {
      const { user, value } = await setup();
      await user.type(input(), "abc{ArrowUp}");
      expect([value.value, input().value, line().textContent]).toEqual([null, "abc", "Enter a number, like 1"]);
    });

    it("number-input/exact-steps: three steps of 0.1 make 0.3", async () => {
      const { user, value } = await setup({ step: 0.1 }, 0);
      await user.type(input(), "{ArrowUp}{ArrowUp}{ArrowUp}");
      expect([value.value, input().value, sent()]).toEqual([0.3, "0.3", "0.3"]);
    });

    it.each([
      [35.5, 0.1, "35.6", 35.7],
      [0.5, 0.01, "0.57", 0.58],
      [-7, 0.01, "-6.99", -6.98],
      [0.1, 0.3, "0.7", 1],
    ])("number-input/exact-steps: from %d in steps of %d, %s is allowed, and Up goes to %d", async (min, step, text, up) => {
      const { user, value } = await setup({ min, step });
      await enter(user, text);
      expect([value.value, line().textContent, sent()]).toEqual([Number(text), "", text]);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(up);
      await user.type(input(), "{ArrowDown}");
      expect(value.value).toBe(Number(text));
    });

    it("number-input/exact-steps: accepts every allowed number, and nothing between two", () => {
      // Counted in whole numbers and written as text, so what's expected never touches a fraction.
      const asText = (count: number, places: number) => `${count}e-${places}`;
      for (const [min, step, places] of [[355, 1, 1], [50, 1, 2], [-700, 1, 2], [-15, 25, 1], [1, 5, 0], [999_999_999, 1, 3]] as const) {
        const rules = { min: Number(asText(min, places)), step: Number(asText(step, places)) };
        for (let index = 0; index < 500; index += 1) {
          const number = Number(asText(min + index * step, places));
          const next = Number(asText(min + (index + 1) * step, places));
          expect(around(number, rules)).toEqual([number, number]);
          expect(stepped(number, 1, rules.step, rules)).toBe(next);
          expect(stepped(next, -1, rules.step, rules)).toBe(number);
          expect(around(Number(asText((min + index * step) * 10 + 1, places + 1)), rules)).toEqual([number, next]);
        }
      }
    });

    it("number-input/exact-steps: counts an app's own 0.1 + 0.2 as 0.3", async () => {
      const { user, value } = await setup({ step: 0.1 }, 0.1 + 0.2);
      expect([input().value, line().textContent, sent()]).toEqual(["0.3", "", "0.3"]);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(0.4);
    });

    it("number-input/step-keys: Up, Down, Page Up and Page Down step", async () => {
      const { user, value, props } = await setup({}, 50);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(51);
      await user.type(input(), "{ArrowDown}{ArrowDown}");
      expect(value.value).toBe(49);
      await user.type(input(), "{PageUp}");
      expect(value.value).toBe(59);
      props.largeStep = 25;
      await nextTick();
      await user.type(input(), "{PageDown}");
      expect(value.value).toBe(34);
    });

    it("number-input/caret-keys: every other key, and any with a modifier, stays the browser's", async () => {
      const { value } = await setup({ min: 0, max: 100 }, 50);
      for (const init of [{ key: "Home" }, { key: "End" }, { key: "ArrowLeft" }, { key: "ArrowRight" }, { key: "ArrowUp", shiftKey: true }, { key: "ArrowDown", altKey: true }, { key: "Enter" }]) {
        const event = createEvent.keyDown(input(), init);
        await fireEvent(input(), event);
        expect(event.defaultPrevented).toBe(false);
      }
      expect(value.value).toBe(50);
    });

    it("number-input/ignores-wheel: the wheel is left to the page, and changes nothing", async () => {
      const { value, user } = await setup({}, 5);
      await user.click(input());
      const event = createEvent.wheel(input(), { deltaY: 100 });
      await fireEvent(input(), event);
      expect(event.defaultPrevented).toBe(false);
      expect([value.value, input().value]).toEqual([5, "5"]);
    });

    it("number-input/says-steps: says the new number once stepping pauses, and never what people type", async () => {
      const { user } = await setup({}, 1);
      // The region is new, so it waits a moment before its first message.
      const status = () => [...screen.getByRole("status").children].map((child) => child.textContent);
      vi.useFakeTimers();
      for (let press = 0; press < 3; press += 1) {
        await fireEvent.keyDown(input(), { key: "ArrowDown" });
        vi.advanceTimersByTime(100);
      }
      expect(status()).toEqual([]);
      vi.advanceTimersByTime(400);
      expect(status()).toEqual(["−2"]);
      vi.useRealTimers();
      await enter(user, "9");
      await new Promise((resolve) => {
        setTimeout(resolve, 450);
      });
      expect(status()).toEqual(["−2"]);
    });

    it("number-input/says-steps: says it again at a limit", async () => {
      await setup({ max: 8 }, 8);
      vi.useFakeTimers();
      await fireEvent.keyDown(input(), { key: "ArrowUp" });
      vi.advanceTimersByTime(500);
      expect(screen.getByRole("status")).toHaveTextContent("8");
    });
  });

  describe("buttons", () => {
    it("number-input/acts-on-release: a press counts once it's let go on the button", async () => {
      const { value } = await setup({}, 5);
      await hold(plus());
      expect(value.value).toBe(5);
      await release(plus());
      expect(value.value).toBe(6);
    });

    it("number-input/acts-on-release: a scroll, or leaving the button, calls it off", async () => {
      const { value } = await setup({}, 5);
      await hold(plus());
      await fireEvent.pointerCancel(plus());
      await hold(plus());
      await fireEvent.pointerLeave(plus());
      // Back on the button before letting go, so the browser still sends a click.
      await release(plus());
      expect(value.value).toBe(5);
    });

    it.each([
      ["at once", 0],
      ["after a while", 5000],
    ])("number-input/acts-on-release: coming back %s to a button people left still steps no more", async (_when, wait) => {
      const { value, commits } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(wait);
      await release(plus());
      expect(value.value).toBe(5);
      // The next press is one of its own.
      await hold(plus());
      await release(plus());
      expect(value.value).toBe(6);
      // The same after a hold, which commits once.
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(wait);
      await release(plus());
      expect(value.value).toBe(7);
      expect(commits.mock.calls).toEqual([[6], [7]]);
    });

    it("number-input/acts-on-release: another finger lifting doesn't end a press that left the button", async () => {
      vi.useFakeTimers();
      const { value } = await setup({}, 5);
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await fireEvent.pointerUp(document.body, { pointerId: 2 });
      await vi.advanceTimersByTimeAsync(1000);
      await release(plus());
      expect(value.value).toBe(5);
    });

    it("number-input/acts-on-release: a press let go elsewhere leaves the next click alone", async () => {
      const { value } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await fireEvent.pointerUp(document.body, { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(300);
      await fireEvent.click(plus());
      expect(value.value).toBe(6);
    });

    it("number-input/acts-on-release: leaving the window stops a held button", async () => {
      const { value } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      await fireEvent.blur(window);
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(6);
    });

    it("number-input/hold-repeats: a long press opens no menu over the button", async () => {
      await setup({}, 5);
      vi.useFakeTimers();
      const menu = async () => {
        const event = createEvent.contextMenu(plus());
        await fireEvent(plus(), event);
        return event.defaultPrevented;
      };
      expect(await menu()).toBe(false);
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      expect(await menu()).toBe(true);
    });

    it("number-input/acts-on-release: works with a click that has no press, as from a screen reader", async () => {
      const { value } = await setup({}, 5);
      await fireEvent.click(minus());
      await fireEvent.click(minus());
      expect(value.value).toBe(3);
    });

    it("number-input/hold-repeats: repeats while it's held, and stops the moment it's let go", async () => {
      const { value } = await setup({}, 0);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(499);
      expect(value.value).toBe(0);
      await vi.advanceTimersByTimeAsync(1 + 75 * 3);
      expect(value.value).toBe(4);
      await release(plus());
      await vi.advanceTimersByTimeAsync(2000);
      // The click that ends the hold is no press of its own.
      expect(value.value).toBe(4);
      await hold(plus());
      await release(plus());
      expect(value.value).toBe(5);
    });

    it("number-input/hold-repeats: stops at a limit, and when the field is disabled", async () => {
      const { value, props } = await setup({ max: 2 }, 0);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(2);
      await release(plus());
      await hold(minus());
      await vi.advanceTimersByTimeAsync(500);
      props.disabled = true;
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(1);
    });

    it("number-input/keeps-focus: a press leaves focus where it was", async () => {
      const { user, value } = await setup({}, 5);
      await user.click(plus());
      expect(value.value).toBe(6);
      expect(document.body).toHaveFocus();
      await user.click(input());
      await user.click(plus());
      expect(input()).toHaveFocus();
    });

    it("number-input/button-names: they follow a label that changes", async () => {
      const { props } = await setup();
      screen.getByText(NAME).textContent = "Boxes";
      props.size = "lg";
      await nextTick();
      await nextTick();
      expect(plus()).toHaveAccessibleName("Increase Boxes");
    });

    it("number-input/button-names: each says what it does, and to which field", async () => {
      await setup();
      expect(plus()).toHaveAccessibleName("Increase Quantity");
      expect(minus()).toHaveAccessibleName("Decrease Quantity");
      render(NumberInput, { props: { id: "b" }, attrs: { "aria-label": "Weight" } });
      await nextTick();
      expect(screen.getByRole("button", { name: "Increase Weight" })).toBeInTheDocument();
    });

    it("number-input/buttons-not-stops: they're native, out of the Tab order, and gone when steppers is off", async () => {
      const { user, props } = await setup();
      for (const button of [plus(), minus()]) {
        expect(button.tagName).toBe("BUTTON");
        expect(button).toHaveAttribute("type", "button");
        expect(button).toHaveAttribute("aria-controls", "qty");
      }
      await user.tab();
      expect(input()).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
      props.steppers = false;
      await nextTick();
      expect(screen.getAllByRole("button")).toHaveLength(1);
    });

    it("number-input/button-at-limit: one that can't go further has aria-disabled, and still isn't disabled", async () => {
      const { value } = await setup({ min: 0, max: 8, step: 5 }, 5);
      expect(plus()).toHaveAttribute("aria-disabled", "true");
      expect(plus()).toBeEnabled();
      expect(minus()).not.toHaveAttribute("aria-disabled");
      value.value = 0;
      await nextTick();
      expect(plus()).not.toHaveAttribute("aria-disabled");
      expect(minus()).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("language", () => {
    it("number-input/language: the error has its language, and labels are the app's", async () => {
      const { user } = await setup({ locale: "de-DE", max: 1000, labels: { increase: "{name} erhöhen", tooHigh: "Höchstens {max}" } });
      await enter(user, "2000");
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(line()).toHaveTextContent("Höchstens 1.000");
      expect(screen.getByRole("button", { name: "Quantity erhöhen" })).toBeInTheDocument();
    });

    it("number-input/language: a new locale writes the same number again, a refused one too", async () => {
      const { user, props, value, changes } = await setup({ max: 2000, step: 0.1 }, 1234.5);
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("1.234,5");
      expect(changes).not.toHaveBeenCalled();
      await enter(user, "9.999,5");
      props.locale = "en-US";
      await nextTick();
      expect([input().value, value.value, line().textContent]).toEqual(["9,999.5", null, "Enter 2,000 or less"]);
    });

    it("number-input/says-unit: the unit beside the number is hidden, so the label has to say it", async () => {
      render({ render: () => form({}, { leading: () => "$", trailing: () => "USD" }) });
      await nextTick();
      for (const unit of ["$", "USD"]) {
        expect(screen.getByText(unit).closest("[data-slot]")).toHaveAttribute("aria-hidden", "true");
      }
      expect(input()).toHaveAccessibleName(NAME);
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
    const native = () => document.getElementById("qty") as HTMLInputElement;

    it("number-input/before-script: is a native number field, with its limits and its name", async () => {
      await served(() => form({ modelValue: 1234.5, min: 0, max: 2000, step: 0.5, locale: "de-DE", required: true }));
      for (const [name, value] of Object.entries({ type: "number", min: "0", max: "2000", step: "0.5", value: "1234.5" })) {
        expect(native()).toHaveAttribute(name, value);
      }
      expect(native()).toBeRequired();
      expect(screen.getAllByRole("button")).toHaveLength(1);
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toBe("1234.5");
      await fireEvent.update(native(), "7");
      expect(sent()).toBe("7");
    });

    it("number-input/before-script number-input/empty-not-zero: empty is empty, and 0 is 0", async () => {
      const root = await served(() => form({ modelValue: null }));
      expect(sent()).toBe("");
      root.remove();
      await served(() => form({ modelValue: 0 }));
      expect(sent()).toBe("0");
    });

    it.each([
      [null, "1234.5", 1234.5, "1.234,5", ""],
      [3, "4", 4, "4", ""],
      [3, "", null, "", ""],
      [null, "5000", null, "5.000", "Enter 2.000 or less"],
    ])("number-input/keeps-early-number: over %s, one typed as %s becomes %s, once", async (first, typed, next, shown, problem) => {
      const changes = vi.fn();
      const commits = vi.fn();
      const value = ref(first);
      const onChange = (number: number | null) => {
        changes(number);
        value.value = number;
      };
      const app = () => form({ modelValue: value.value, max: 2000, step: 0.5, locale: "de-DE", "onUpdate:modelValue": onChange, onCommit: commits });
      const root = await served(app);
      const field = native();
      await fireEvent.update(field, typed);
      const client = await hydrate(root, app);
      expect(changes.mock.calls).toEqual(next === first ? [] : [[next]]);
      expect(commits.mock.calls).toEqual(changes.mock.calls);
      expect(native()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect([field.value, line().textContent, sent()]).toEqual([shown, problem, next === null ? "" : String(next)]);
      client.unmount();
    });

    it("number-input/keeps-early-number: focus stays, and people who are still typing see no error yet", async () => {
      const app = () => form({ max: 8 });
      const root = await served(app);
      native().focus();
      await fireEvent.update(native(), "12");
      const client = await hydrate(root, app);
      expect(input()).toHaveFocus();
      expect(line()).toBeEmptyDOMElement();
      await fireEvent.blur(input());
      expect(line()).toHaveTextContent("Enter 8 or less");
      client.unmount();
    });

    it("number-input/keeps-early-number: an untouched field says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: 3, "onUpdate:modelValue": changes });
      const client = await hydrate(await served(app), app);
      expect(changes).not.toHaveBeenCalled();
      expect(input()).toHaveValue("3");
      client.unmount();
    });
  });

  describe("value", () => {
    it("number-input/empty-not-zero: empty is null, and 0 is a number, in the value and in the form", async () => {
      const { user, value } = await setup({ min: 0 });
      expect([value.value, sent()]).toEqual([null, ""]);
      await enter(user, "0");
      expect([value.value, input().value, sent()]).toEqual([0, "0", "0"]);
      await enter(user, "");
      expect([value.value, input().value, sent()]).toEqual([null, "", ""]);
    });

    it("number-input/empty-not-zero: clearing a field with a min leaves it empty, with no error", async () => {
      const { user, value } = await setup({ min: 2 }, 5);
      await enter(user, "");
      expect([value.value, input().value, line().textContent]).toEqual([null, "", ""]);
    });

    it("number-input/controllable: works unbound", async () => {
      const user = userEvent.setup();
      render({ render: () => form() });
      await nextTick();
      await enter(user, "1234");
      expect([input().value, sent()]).toEqual(["1,234", "1234"]);
    });

    it("number-input/controllable: follows the page, and one past a limit stays, with its error at once", async () => {
      const { value, props, changes } = await setup({ max: 8 }, 3);
      value.value = 12;
      await nextTick();
      expect([input().value, line().textContent, sent()]).toEqual(["12", "Enter 8 or less", "12"]);
      props.max = 20;
      await nextTick();
      expect(line()).toBeEmptyDOMElement();
      props.max = 10;
      await nextTick();
      expect([input().value, line().textContent]).toEqual(["12", "Enter 10 or less"]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("number-input/controllable: a number and its limits can change together", async () => {
      const { value, props, changes } = await setup({ max: 8, step: 0.5 }, 2.5);
      Object.assign(props, { max: 100, step: 10, locale: "de-DE", decimals: 1 });
      value.value = 40;
      await nextTick();
      expect([input().value, line().textContent]).toEqual(["40,0", ""]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("number-input/controllable: a limit that lets a typed number in makes it the value", async () => {
      const { user, value, props } = await setup({ max: 8 });
      await enter(user, "12");
      expect(value.value).toBeNull();
      props.max = 20;
      await nextTick();
      expect([value.value, line().textContent]).toEqual([12, ""]);
    });

    it("number-input/controllable: a step the app turns down goes back", async () => {
      const { user, value } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      await user.type(input(), "{ArrowUp}{ArrowUp}{ArrowUp}");
      await nextTick();
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it("number-input/controllable: a held button shows what the app holds, on each step", async () => {
      const { value } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500 + 75 * 4);
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it("number-input/controllable: NaN and Infinity are an empty field", async () => {
      const { value } = await setup({}, Number.NaN);
      expect([input().value, sent()]).toEqual(["", ""]);
      value.value = Infinity;
      await nextTick();
      expect([input().value, sent()]).toEqual(["", ""]);
    });

    it("number-input/commits-once: the value follows the typing, and commit waits until people are done", async () => {
      const { user, changes, commits } = await setup();
      await user.type(input(), "12");
      expect(changes.mock.calls).toEqual([[1], [12]]);
      expect(commits).not.toHaveBeenCalled();
      await user.keyboard("{Enter}");
      await user.tab();
      expect(commits.mock.calls).toEqual([[12]]);
    });

    it("number-input/commits-once: once for a held key and for a held button", async () => {
      const { commits, value } = await setup({}, 0);
      for (let press = 0; press < 5; press += 1) {
        await fireEvent.keyDown(input(), { key: "ArrowUp", repeat: press > 0 });
      }
      expect(commits).not.toHaveBeenCalled();
      await fireEvent.keyUp(input(), { key: "ArrowUp" });
      expect(commits.mock.calls).toEqual([[5]]);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500 + 75 * 4);
      expect(commits).toHaveBeenCalledTimes(1);
      await release(plus());
      expect(value.value).toBe(10);
      expect(commits.mock.calls).toEqual([[5], [10]]);
    });

    it("number-input/commits-once: commits the number the app holds, when it makes another one of what people typed", async () => {
      const { user, value, commits } = await setup({}, 5, (next) => (next === null ? null : Math.min(10, next)));
      await enter(user, "200");
      expect([value.value, input().value]).toEqual([10, "10"]);
      expect(commits.mock.calls).toEqual([[10]]);
    });

    it("number-input/commits-once: commits the app's own number, when it sets one while people type", async () => {
      const { user, value, commits } = await setup({}, 5);
      await user.clear(input());
      await user.type(input(), "12");
      value.value = 20;
      await user.tab();
      expect([value.value, input().value, commits.mock.calls]).toEqual([20, "20", [[20]]]);
    });

    it("number-input/commits-once: not for a change the app turned down", async () => {
      const { user, value, commits } = await setup({}, 5, (next) => Math.min(5, next ?? 0));
      await user.click(plus());
      await user.type(input(), "{ArrowUp}");
      expect([value.value, input().value]).toEqual([5, "5"]);
      expect(commits).not.toHaveBeenCalled();
    });

    it("number-input/commits-once: commits the app's limit after a step past it", async () => {
      const { user, value, commits } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      await user.type(input(), "{PageUp}");
      expect([value.value, input().value, commits.mock.calls]).toEqual([10, "10", [[10]]]);
      // One the app sets on its own isn't a change people made.
      value.value = 3;
      await user.tab();
      expect(commits).toHaveBeenCalledTimes(1);
    });

    it("number-input/commits-once: not for a number the app sets, or one that ends where it started", async () => {
      const { user, value, commits } = await setup({}, 5);
      value.value = 8;
      await nextTick();
      await enter(user, "8");
      expect(commits).not.toHaveBeenCalled();
    });
  });

  describe("forms", () => {
    it.each(["en-US", "de-DE", "fa-IR", "ar-EG", "hi-IN"])("number-input/submits-plain: sends 1234.5 in %s", async (locale) => {
      await setup({ locale, step: 0.1 }, 1234.5);
      expect(sent()).toBe("1234.5");
    });

    it("number-input/submits-plain: sends the number when Enter follows the last digit at once", async () => {
      await setup({}, 1);
      let data: unknown;
      formOf().addEventListener("submit", () => (data = sent()));
      input().value = "42";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toBe("42");
    });

    it("number-input/submits-plain: never sends an exponent, read-only sends, and disabled doesn't", async () => {
      const { props, value } = await setup({ step: 1e-7 }, 1e-7);
      expect(sent()).toBe("0.0000001");
      Object.assign(props, { readonly: true, step: 1 });
      value.value = 1e21;
      await nextTick();
      expect(sent()).toBe("1000000000000000000000");
      props.disabled = true;
      await nextTick();
      expect(sent()).toBeNull();
    });

    it("number-input/form-reset: brings back the first number, and clears refused text and its error", async () => {
      const { user, value, commits } = await setup({ max: 8 }, 3);
      await enter(user, "5");
      await enter(user, "12");
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect([value.value, input().value, line().textContent, sent()]).toEqual([3, "3", "", "3"]);
      expect(commits).not.toHaveBeenCalled();
      // Nor does going through the field afterwards, since nothing changed.
      await user.click(input());
      await user.tab();
      expect(commits).not.toHaveBeenCalled();
      await enter(user, "abc");
      value.value = 3;
      await nextTick();
      formOf().reset();
      await afterReset();
      expect([input().value, line().textContent, sent()]).toEqual(["3", "", "3"]);
    });

    it("number-input/form-reset: clears text that never was a number", async () => {
      const { user } = await setup();
      await enter(user, "abc");
      formOf().reset();
      await afterReset();
      expect([input().value, line().textContent]).toEqual(["", ""]);
    });

    it("number-input/form-reset: a reset the app stops changes nothing", async () => {
      const { user, value } = await setup({}, 3);
      await enter(user, "5");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect([value.value, input().value]).toEqual([5, "5"]);
    });

    it("number-input/native-validity: an error is the input's own, on each key, and stops the form", async () => {
      const { user, props } = await setup({ max: 8 });
      await user.type(input(), "12");
      expect(input().validationMessage).toBe("Enter 8 or less");
      expect(formOf().checkValidity()).toBe(false);
      props.readonly = true;
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      props.readonly = false;
      await nextTick();
      await enter(user, "8");
      expect(formOf().checkValidity()).toBe(true);
    });

    it("number-input/native-validity: an empty required field stops the form with no words of ours", async () => {
      await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      await nextTick();
      expect(input().validity.valueMissing).toBe(true);
      expect(line()).toBeEmptyDOMElement();
    });
  });

  describe("markup", () => {
    it("number-input/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "qty", label: NAME, hint: "From 1 to 8.", error: "Sold out", required: true, size: "lg" }, () =>
            h(NumberInput, { id: "qty", name: "qty", max: 8, modelValue: 12 }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("textbox", { name: NAME });
      expect(field).toHaveAccessibleDescription("From 1 to 8. Sold out Enter 8 or less");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".number-input")).toHaveAttribute("data-size", "lg");
      expect(screen.getByRole("button", { name: "Increase Quantity" })).toBeInTheDocument();
    });

    it("number-input/root-attributes: classes and attributes land on the root, and id on the input", async () => {
      await setup({ class: "mine", "data-test": "x", title: "Hi" });
      const root = document.querySelector(".number-input")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "qty");
    });

    it("number-input/dev-warnings: warns about a missing name, limits, steps, decimals and values that can't work", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[NumberInput]"));
      const { unmount } = await setup({ min: 0, max: 5, step: 0.01, decimals: 2 }, 1);
      expect(said()).toEqual([]);
      unmount();
      render(NumberInput, { props: { id: "a", min: 5, max: 1, step: 0 } });
      render(NumberInput, { props: { id: "b", decimals: 2, modelValue: Number.NaN }, attrs: { "aria-label": "Price" } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining("has a min, 5, after its max, 1"),
        expect.stringContaining("can't step by 0"),
        expect.stringContaining("shows 2 decimals"),
        expect.stringContaining("can't read its value"),
      ]);
    });

    it("number-input/text-input: is a native text input with no spinbutton role", async () => {
      await setup({ min: 1, max: 8 }, 3);
      expect(input()).toHaveAttribute("type", "text");
      expect(input()).not.toHaveAttribute("role");
      expect(screen.queryByRole("spinbutton")).toBeNull();
      expect(input()).not.toHaveAttribute("aria-valuenow");
    });

    it("number-input/named: takes its label", async () => {
      await setup();
      expect(input()).toHaveAccessibleName(NAME);
    });

    it("number-input/described: the error comes after the app's own description", async () => {
      await setup({ "aria-describedby": "hint", max: 8 }, 12);
      expect(input()).toHaveAttribute("aria-describedby", "hint qty-message");
      expect(input()).toHaveAccessibleDescription("Enter 8 or less");
    });

    it("number-input/invalid-state: is there only while an error shows", async () => {
      const { user, props } = await setup({ max: 8 });
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.type(input(), "12");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      props.disabled = true;
      await nextTick();
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/not-live: the error isn't a live region", async () => {
      await setup({ max: 8 }, 12);
      expect(line()).not.toHaveAttribute("role");
      expect(line()).not.toHaveAttribute("aria-live");
    });

    it("number-input/deterministic-dom: renders the same markup, and never replaces the input", async () => {
      const { user, container, unmount } = await setup({ min: 0 }, 3);
      const first = container.innerHTML;
      const field = input();
      await user.type(field, "4{ArrowUp}");
      await user.click(plus());
      expect(input()).toBe(field);
      unmount();
      const again = await setup({ min: 0 }, 3);
      expect(again.container.innerHTML).toBe(first);
    });

    it("number-input/data-attributes: its parts have data-slot, and the root its size", async () => {
      render({ render: () => form({ size: "sm" }, { leading: () => "$", trailing: () => "USD" }) });
      await nextTick();
      const root = document.querySelector(".number-input")!;
      expect(root).toHaveAttribute("data-size", "sm");
      expect([...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"))).toEqual([
        "field",
        "decrease",
        "leading",
        "control",
        "trailing",
        "increase",
        "value",
        "message",
      ]);
    });

    it("read-only has no buttons, takes no steps and still sends its number", async () => {
      const { user, value } = await setup({ readonly: true }, 3);
      expect(screen.getAllByRole("button")).toHaveLength(1);
      await user.type(input(), "{ArrowUp}");
      expect([value.value, sent()]).toEqual([3, "3"]);
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), for the arrow and Page keys, and for leaving the browser's text editing keys alone. Behind `number-input/step-keys` and `number-input/caret-keys`. It gives `Home` and `End` to the limits, and we leave them to the caret
- [WAI-ARIA Authoring Practices: Quantity Spin Button](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/examples/quantity-spinbutton/), for a button on each side that names what it changes, and for saying the new number after a press. Behind `number-input/button-names` and `number-input/says-steps`. It has the `spinbutton` role, and ours doesn't
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `aria-invalid`, `aria-describedby` and `aria-disabled`, and for buttons outside the Tab order. Behind `number-input/invalid-state`, `number-input/described`, `number-input/button-at-limit` and `number-input/buttons-not-stops`
- [HTML Standard: the number field](https://html.spec.whatwg.org/multipage/input.html), for what a number is, how a step is counted from `min` and what people get before the script. Behind `number-input/right-component`, `number-input/steps-to-allowed`, `number-input/submits-plain`, `number-input/empty-not-zero` and `number-input/before-script`
- [HTML Standard: `inputmode`](https://html.spec.whatwg.org/multipage/interaction.html), for the keypads a phone can show. Behind `number-input/fitting-keypad`
- [HTML Standard: forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for an error of the input's own and a form's reset. Behind `number-input/native-validity` and `number-input/form-reset`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.2](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). The last one is behind `number-input/says-steps`, and behind `number-input/not-live`, where we chose otherwise
- [GOV.UK: Why the GOV.UK Design System team changed the input type for numbers](https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/), for what goes wrong with the browser's own field: dictation, dropped letters and the scroll wheel. Behind `number-input/text-input`, `number-input/leaves-text-alone` and `number-input/ignores-wheel`
- [GOV.UK Design System: Text input](https://design-system.service.gov.uk/components/text-input/) and [Carbon's issue 21379](https://github.com/carbon-design-system/carbon/issues/21379), for phone keypads with no minus sign. Behind `number-input/fitting-keypad`
- [Accessibility Support: `<input type="number">`](https://a11ysupport.io/tech/html/input(type-number)_element) and [ARIA-AT's report on the quantity spin button](https://aria-at.w3.org/report/163676), for how both roles do with screen readers and voice input. The report isn't approved yet. Behind `number-input/text-input`
- [React Aria: How we internationalized our NumberField](https://react-aria.adobe.com/blog/how-we-internationalized-our-numberfield), its [number field](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/numberfield/useNumberField.ts) and its [spin button](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/spinbutton/useSpinButton.ts), for a text field with no `spinbutton` role, for reading numbers with `Intl` and for how long a button waits before it repeats. Behind `number-input/text-input`, `number-input/locale-format`, `number-input/hold-repeats` and `number-input/says-steps`
- [Chakra UI's issue 9603](https://github.com/chakra-ui/chakra-ui/issues/9603), for an iPhone keypad that didn't open on a `spinbutton`. Behind `number-input/text-input`
- [React Spectrum's issue 8472](https://github.com/adobe/react-spectrum/issues/8472), for a number that changed as people scrolled from a button. Behind `number-input/acts-on-release`
- [Firefox's bug 1741469](https://bugzilla.mozilla.org/show_bug.cgi?id=1741469) and [WebKit's change 39382](https://github.com/WebKit/WebKit/pull/39382), which took the scroll wheel away from number fields. Behind `number-input/ignores-wheel`
- [WHATWG's issue 7497](https://github.com/whatwg/html/issues/7497) and [Input Type: Currency](https://inputtype.dev/currency), for a keypad with the other decimal separator. Behind `number-input/forgiving-formats`
- [Nielsen Norman Group: Input Steppers](https://www.nngroup.com/articles/input-steppers/), for when the buttons help and where they sit. Behind `number-input/steppers-fit` and `number-input/buttons-apart`
- [Baymard Institute: Quantity fields in a cart](https://baymard.com/research-articles/auto-update-users-quantity-changes), for buttons together with a text field. Behind `number-input/typing-works`
- [Base UI: Number Field](https://base-ui.com/react/components/number-field.md), for `null` as an empty field. Behind `number-input/empty-not-zero`
