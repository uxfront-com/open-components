<script setup lang="ts">
import { nextTick, onMounted, useAttrs, useTemplateRef, watch } from "vue";

export interface OtpInputProps {
  /** How many characters the code has. */
  length?: 4 | 5 | 6 | 7 | 8 | 9 | 10;
  /** What the code is made of. Anything else is taken out as it goes in. */
  characters?: "digits" | "letters-and-digits";
  /** Draws a dash after every so many cells, like 3 for `123-456`. The value never has one. */
  groupSize?: number;
  size?: "sm" | "md" | "lg";
  /** Lets browsers and phones fill the code in. `off` is for a code that nobody sends. */
  autocomplete?: "one-time-code" | "off";
  disabled?: boolean;
}

// Attributes go on the <input> rather than on the root, so they're declared below.
defineOptions({ inheritAttrs: false });

const {
  length = 6,
  characters = "digits",
  groupSize,
  size = "md",
  autocomplete = "one-time-code",
  disabled = false,
} = defineProps<OtpInputProps>();

/** The code, with no spaces or dashes, which `v-model` binds. Without it, the input keeps its own, and its form submits it. */
const model = defineModel<string>();

const emit = defineEmits<{
  /** People put in the code's last character. It fires once for each code, and never for one the app sets or one that's there as the script starts. */
  complete: [code: string];
}>();

const attrs = useAttrs();
// Classes and styles go on the root, which draws the cells, so a class can set its
// variables. Everything else goes on the <input>: `id`, `name`, `readonly`, ARIA and
// listeners. Attrs aren't reactive, so these run on every render.
const onRoot = (key: string) => key === "class" || key === "style";
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => onRoot(key)));
const controlAttrs = () =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => !onRoot(key) && key !== "value"));

const input = useTemplateRef<HTMLInputElement>("input");

const endsGroup = (cell: number) => cell < length && cell % (groupSize ?? length) === 0;

/** `٣` is 3 in Arabic, as `३` is in Hindi. Unicode keeps each script's digits together, from 0 to 9. */
function toAsciiDigit(digit: string) {
  const code = digit.codePointAt(0) ?? 0;
  let zero = code;
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) {
    zero -= 1;
  }
  return String((code - zero) % 10);
}

/** What a code can hold of a text: no spaces or dashes, digits as 0 to 9, and never more than fits. */
function clean(text: string) {
  return text
    .normalize("NFKC") // Full-width letters and digits, from Chinese and Japanese keyboards.
    .replaceAll(/\p{Nd}/gu, toAsciiDigit)
    .replaceAll(characters === "digits" ? /[^0-9]/g : /[^0-9a-z]/gi, "")
    .slice(0, length);
}

// The first render's value is an attribute, so the server's markup has it. It isn't bound as
// a property, since Vue would set that again as it hydrates, and wipe what people had typed.
const initial = clean(String(model.value ?? attrs.value ?? ""));

/** The code as of the last edit, so `complete` fires once for each. */
let settled = initial;

/** What an edit leaves in the field, and where the caret or the selection goes. */
interface Edited {
  code: string;
  start?: number;
  end?: number;
}

/** The field before an edit, since browsers only say what it holds after one. */
let before: { value: string; start: number; end: number } | undefined;

const fieldOf = (event: Event) => event.currentTarget as HTMLInputElement;

function remember(event: Event) {
  const { value, selectionStart, selectionEnd } = fieldOf(event);
  before = { value, start: selectionStart ?? value.length, end: selectionEnd ?? value.length };
  return before;
}

function onBeforeinput(event: Event) {
  const { inputType, data, isComposing } = event as InputEvent;
  if (isComposing) {
    return;
  }
  const edit = remember(event);
  // Typing before a character replaces it. Selecting it first lets the browser do that itself,
  // so people can undo it. WebKit ignores the selection here, so `afterEdit` does it again.
  if (inputType === "insertText" && data && clean(data).length === 1 && edit.start === edit.end && edit.start < edit.value.length) {
    fieldOf(event).setSelectionRange(edit.start, edit.start + 1);
  }
}

/** The code once people have typed, pasted or filled something in, from what the field holds now. */
function afterEdit(value: string): Edited {
  if (!before) {
    return { code: clean(value) };
  }
  const head = before.value.slice(0, before.start);
  const tail = before.value.slice(before.end);
  // Something changed that wasn't at the caret, like a password manager setting it all.
  if (!value.startsWith(head) || !value.endsWith(tail) || value.length < head.length + tail.length) {
    return { code: clean(value) };
  }
  const added = clean(value.slice(head.length, value.length - tail.length));
  if (!added) {
    return { code: before.value, start: before.start, end: before.end };
  }
  // A whole code replaces what's there, wherever the caret is.
  if (added.length === length) {
    return { code: added, start: length };
  }
  const typedOver = added.length === 1 && before.start === before.end;
  return {
    code: (head + added + (typedOver ? tail.slice(1) : tail)).slice(0, length),
    start: Math.min(head.length + added.length, length),
  };
}

/** Writes a code to the field, only when it differs, since a value set from a script empties the browser's undo history. */
function write(el: HTMLInputElement, code: string, start = el.selectionStart, end = start) {
  if (el.value !== code) {
    el.value = code;
    if (el === document.activeElement) {
      el.setSelectionRange(start, end);
    }
  }
}

/** Shows a code the app set. The caret stays where it was. */
function show(value: string | undefined) {
  settled = clean(value ?? "");
  if (input.value) {
    write(input.value, settled);
  }
}

async function settle(el: HTMLInputElement, { code, start, end }: Edited, atStart = false) {
  before = undefined;
  write(el, code, start, end);
  if (code === settled) {
    return;
  }
  settled = code;
  model.value = code;
  if (code.length === length && !atStart) {
    emit("complete", code);
  }
  // An app that binds the value can change it, or keep it as it was, and the field follows.
  await nextTick();
  show(model.value);
}

function onInput(event: Event) {
  const { inputType, isComposing } = event as InputEvent;
  const el = fieldOf(event);
  if (!isComposing) {
    settle(el, inputType?.startsWith("insert") ? afterEdit(el.value) : { code: clean(el.value) });
    return;
  }
  // Some phone keyboards compose every word, so a code can be complete before that ends.
  // Changing the text halfway would break it, so anything to clean waits for the end.
  if (el.value === clean(el.value)) {
    const edit = before;
    settle(el, { code: el.value });
    before = edit;
  }
}

function onCompositionend(event: Event) {
  const el = fieldOf(event);
  settle(el, afterEdit(el.value));
}

watch(model, show);

// A ref to the OTP Input gets you the <input>, through `input`.
defineExpose({ input });

onMounted(() => {
  const el = input.value;
  if (!el) {
    return;
  }
  // The field works before this script loads, so people may have put a code in already. The
  // browser may also have put back one they've used, as they went back to the page. The two
  // look the same, so the value is updated and `complete` doesn't fire.
  if (el.value !== initial) {
    settle(el, { code: clean(el.value) }, true);
  }

  if (import.meta.env.DEV) {
    const named = el.labels?.length || el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby");
    if (!named) {
      console.warn("[OtpInput] has no accessible name: give it a <label for>.", el);
    }
  }
});
</script>

<template>
  <div class="otp-input" v-bind="rootAttrs()" :data-length="length" :data-size="size">
    <!-- One <input> holds the whole code, and its own text is spaced out over the cells. They're
         only drawn, so paste, undo, autofill and screen readers meet one ordinary text field. -->
    <span
      v-for="cell in length"
      :key="cell"
      data-slot="cell"
      :data-group-end="endsGroup(cell) ? '' : undefined"
      aria-hidden="true"
    />
    <!-- There's no `maxlength`, since the browser would cut `123 456` before the space comes out. -->
    <input
      ref="input"
      data-slot="control"
      :inputmode="characters === 'digits' ? 'numeric' : 'text'"
      :autocapitalize="characters === 'digits' ? 'off' : 'characters'"
      spellcheck="false"
      :value.attr="initial || undefined"
      @beforeinput="onBeforeinput"
      @compositionstart="remember"
      @input="onInput"
      @compositionend="onCompositionend"
      v-bind="controlAttrs()"
      type="text"
      :autocomplete="autocomplete"
      :disabled="disabled"
      dir="ltr"
    />
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The OTP Input's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .otp-input {
    /* Set per size. The heights are the Button's, so a code and a button line up in a row. */
    --otp-input--cell--width: 2.25rem;
    --otp-input--cell--height: 2.25rem;
    --otp-input--cell--radius: 0.5rem;
    --otp-input--font-size: 1rem;
    --otp-input--gap: 0.5rem;
    /* Every character has to be as wide as the next, or they drift out of their cells. */
    --otp-input--font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    /* The text color at 55%, which has 3:1 against the page, so people can see where to type. */
    --otp-input--cell--border-color: color-mix(in srgb, currentColor 55%, transparent);
    --otp-input--dash--width: 0.375rem;
    --otp-input--dash--color: var(--otp-input--cell--border-color);

    /* The text is spaced by the width the cells really have, which `cqi` measures. */
    container-type: inline-size;
    position: relative;
    display: flex;
    gap: var(--otp-input--gap);
    box-sizing: border-box;
    width: calc(
      var(--otp-input--length) * (var(--otp-input--cell--width) + var(--otp-input--gap)) - var(--otp-input--gap)
    );
    /* Where there's less room, like on a phone, the cells shrink to fit. */
    min-width: 0;
    max-width: 100%;
    /* The <input> is wider than the row, and this hides the rest. */
    overflow-x: clip;
    border-radius: var(--otp-input--cell--radius);
    color: var(--color--neutral-text);
    /* A code runs left to right on every page, and so do its cells. */
    direction: ltr;
  }

  /* Lengths, since CSS can't read a number from an attribute in every browser yet. */
  .otp-input[data-length="4"] {
    --otp-input--length: 4;
  }
  .otp-input[data-length="5"] {
    --otp-input--length: 5;
  }
  .otp-input[data-length="6"] {
    --otp-input--length: 6;
  }
  .otp-input[data-length="7"] {
    --otp-input--length: 7;
  }
  .otp-input[data-length="8"] {
    --otp-input--length: 8;
  }
  .otp-input[data-length="9"] {
    --otp-input--length: 9;
  }
  .otp-input[data-length="10"] {
    --otp-input--length: 10;
  }

  /* Sizes */
  .otp-input[data-size="sm"] {
    --otp-input--cell--width: 2rem;
    --otp-input--cell--height: 2rem;
    --otp-input--cell--radius: 0.375rem;
    --otp-input--font-size: 0.875rem;
  }
  .otp-input[data-size="lg"] {
    --otp-input--cell--width: 2.5rem;
    --otp-input--cell--height: 2.5rem;
    --otp-input--font-size: 1.125rem;
  }
  /* Room for the dash, in every gap, since the characters are all the same distance apart. */
  .otp-input:has(> [data-group-end]) {
    --otp-input--gap: 0.75rem;
  }

  /* Parts */
  .otp-input > [data-slot="cell"] {
    position: relative;
    flex: 1;
    min-width: 0;
    box-sizing: border-box;
    height: var(--otp-input--cell--height);
    border: 1px solid var(--otp-input--cell--border-color);
    border-radius: var(--otp-input--cell--radius);
  }
  /* The dash between two groups, in the middle of the gap. It's a border, since forced
     colors mode keeps borders and drops backgrounds. */
  .otp-input > [data-group-end]::after {
    content: "";
    position: absolute;
    top: 50%;
    /* From the cell's padding box, past its border. */
    left: calc(100% + 1px + (var(--otp-input--gap) - var(--otp-input--dash--width)) / 2);
    width: var(--otp-input--dash--width);
    border-block-start: 2px solid var(--otp-input--dash--color);
    translate: 0 -50%;
  }
  .otp-input > [data-slot="control"] {
    /* From the start of one cell to the start of the next. */
    --otp-input--step: calc((100cqi + var(--otp-input--gap)) / var(--otp-input--length));

    position: absolute;
    inset-block: 0;
    left: 0;
    box-sizing: border-box;
    /* The last character has space after it too. In a field as wide as the row, a full code
       would scroll, and every character would leave its cell. */
    width: calc(100% + var(--otp-input--step));
    margin: 0;
    padding: 0;
    /* Half of what's left of a cell around one character. */
    padding-inline-start: calc((var(--otp-input--step) - var(--otp-input--gap) - 1ch) / 2);
    border: 0;
    border-radius: 0;
    background-color: transparent;
    color: inherit;
    font-family: var(--otp-input--font-family);
    font-size: var(--otp-input--font-size);
    font-variant-ligatures: none;
    /* Important, so that people's own text spacing doesn't pull the code out of its cells. */
    letter-spacing: calc(var(--otp-input--step) - 1ch) !important;
    /* A space takes up no room, so a pasted `123 456` sits right even before it's cleaned. */
    word-spacing: calc(-1 * var(--otp-input--step)) !important;
    text-align: start;
    text-indent: 0;
    text-transform: none;
    /* The root draws the focus ring, around the whole row. */
    outline: none;
  }
  /* The browser paints its autofill color over the cells, so keep it to the characters. */
  .otp-input > [data-slot="control"]:autofill {
    background-clip: text;
    -webkit-text-fill-color: var(--color--neutral-text);
  }

  /* States. Each one reads the attribute on the <input> that exposes it, so what people
     see and what assistive technologies report can't drift apart. */
  @media (hover: hover) {
    .otp-input:hover:where(:not(:has(> [data-slot="control"]:is(:disabled, [readonly])))) {
      --otp-input--cell--border-color: color-mix(in srgb, currentColor 80%, transparent);
    }
  }
  .otp-input:has(> [data-slot="control"]:focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .otp-input:has(> [data-slot="control"][readonly]) > [data-slot="cell"] {
    /* Dashed, so it reads as something you can't change, while the code keeps its contrast. */
    border-style: dashed;
  }
  .otp-input > [data-slot="control"][readonly] {
    cursor: default;
  }
  .otp-input:has(> [data-slot="control"][aria-invalid="true"]) {
    --otp-input--cell--border-color: var(--color--error-text);
  }
  .otp-input:has(> [data-slot="control"][aria-invalid="true"]) > [data-slot="cell"] {
    /* Drawn inside the cell, so the field doesn't grow. */
    border-width: 2px;
  }
  .otp-input:has(> [data-slot="control"]:disabled) {
    opacity: 0.5;
  }
  .otp-input > [data-slot="control"]:disabled {
    cursor: not-allowed;
  }

  /* On touch screens, the text is at least 16px, or Safari on iOS zooms in when the field
     gets focus, and the <input> reaches past the cells to a hit area at least 44px tall. */
  @media (any-pointer: coarse) {
    .otp-input > [data-slot="control"] {
      inset-block: min(0px, (var(--otp-input--cell--height) - 2.75rem) / 2);
      font-size: max(var(--otp-input--font-size), 1rem, 16px);
    }
  }

  /* With more contrast, the borders are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .otp-input,
    .otp-input:hover {
      --otp-input--cell--border-color: currentColor;
    }
  }

  /* Forced colors mode puts a plate behind text, and here it would cut the cells' borders.
     So the <input> opts out, and takes the system's colors by name. */
  @media (forced-colors: active) {
    .otp-input > [data-slot="control"] {
      color: CanvasText;
      forced-color-adjust: none;
    }
    .otp-input > [data-slot="control"]:autofill {
      -webkit-text-fill-color: CanvasText;
    }
    .otp-input:has(> [data-slot="control"]:focus-visible) {
      outline-color: Highlight;
    }
    .otp-input:has(> [data-slot="control"]:disabled) {
      opacity: 1;
    }
    .otp-input:has(> [data-slot="control"]:disabled) > [data-slot="cell"],
    .otp-input:has(> [data-slot="control"]:disabled) > [data-slot="cell"]::after {
      border-color: GrayText;
    }
    .otp-input > [data-slot="control"]:disabled {
      color: GrayText;
    }
  }
}
</style>
