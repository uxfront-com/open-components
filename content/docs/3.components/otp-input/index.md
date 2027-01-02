---
title: OTP Input
description: How to build a one-time code field that people can type in, paste into and have filled in, and that a screen reader meets as one field.
seo:
  title: "Accessible OTP Input - Guidelines"
navigation:
  title: Overview
  category: Forms
---

OTP inputs let people enter a one-time code, like the six digits a bank sends to their phone. Each character gets a cell, so people see how many to expect. Most of them are built from a separate input for each cell, and that's where they go wrong.

Think of a pasted code that leaves one digit in the first cell, a phone that offers the code and fills in only part of it, or a screen reader that announces six unnamed boxes. People then type the code by hand while it runs out, and some never get past the page that asks for it.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/otp-input/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How an OTP input looks, from its parts, lengths and groups to its sizes, its states and its tokens.
:::

:::card{to="/docs/components/otp-input/ux" icon="i-lucide-user" title="User Experience (UX)"}
How an OTP input behaves for every person, input and setting, from a pasted code to one that's wrong or expired.
:::

:::card{to="/docs/components/otp-input/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the OTP Input, with the Input's API, a clean value and an event for a complete code.
:::

:::card{to="/docs/components/otp-input/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check an OTP input, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the OTP Input from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type in the fields and paste into them as you read.

Inkline's OTP Input has the standard's names for its props and its event, and spells the ARIA ones `ariaLabel`, `ariaDescribedby` and `ariaInvalid`. It adds a `color` and a `variant`, and the examples leave both at their defaults, `neutral` and `default`.

Our [reference implementation](/docs/components/otp-input#reference-implementation) does its part of every rule in the [checklist](/docs/components/otp-input#checklist).

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for an OTP Input with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/otp-input/ax#deterministic).

The playground shows React when you pick Astro. In the other examples, a code stays the way you put it in with Astro picked, spaces and dashes included, since Inkline's Astro preview runs no client code. [A short script](/docs/components/otp-input/dx#without-a-script) cleans it on a page of your own.

::inkline-example{example="otp-input/OtpInputPlayground" title="OTP Input playground" controls :height="420"}
::

| Aspect   | OTP Input |
| -------- | --------- |
| Element  | One `<input type="text">`, over a row of cells that are only drawn |
| Role     | `textbox`, from the browser |
| Name     | Its `<label>` |
| Keyboard | `Tab` to the field, then the browser's own keys for text. `Enter` submits its form |
| States   | Hover, focus, invalid, read-only and disabled |
| Parts    | A cell for each character, and the control |
| Pattern  | The APG has none for a code. HTML has `autocomplete="one-time-code"` for [the field](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html) |
| WCAG 2.2 | 1.1.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 3.2.2, 3.3.1, 3.3.2, 3.3.8 and 4.1.2, among others |

Cells show how many characters to expect, and that's all they add. A plain Input takes a code just as well, and [OTP Input or something else?](/docs/components/otp-input/ux#otp-input-or-something-else) says when to pick each one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. An OTP input meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the OTP Input, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like saying how long a code lasts, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like paste: the OTP Input takes a pasted code, as long as the app doesn't block it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about two in five of the rules rest on it and name the success criteria behind them. A few come from **HTML**. The rest are our own **Open Components** rules, like keeping the code when it's wrong.

Where a rule goes further than its criterion, its basis says **beyond**. WCAG asks that people can paste a code, for example. We also ask that a code pasted with a dash in it works.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/otp-input/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/otp-input/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/otp-input/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/otp-input/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It's one component, with its styles in the same file. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too. The [Field](/docs/components/field) gives it a label, a hint and an error message.

The tests are in `OtpInput.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [OtpInput.vue]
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
```

```ts [OtpInput.test.ts]
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import type { ComponentPublicInstance } from "vue";
import { renderToString } from "vue/server-renderer";
import OtpInput from "./OtpInput.vue";

const NAME = "Security code";
const label = () => h("label", { for: "code" }, NAME);
/** An OTP Input with its label, and any props, attributes and listeners. */
const field = (props: Record<string, unknown> = {}) => [label(), h(OtpInput, { id: "code", name: "code", ...props })];
const renderField = (props: Record<string, unknown> = {}) => render({ render: () => field(props) });

const control = () => screen.getByRole<HTMLInputElement>("textbox", { name: NAME });
const cells = () => [...document.querySelectorAll(".otp-input > [data-slot='cell']")];

/** Puts the caret at a place in the code, or selects a part of it. */
function select(start: number, end = start) {
  control().focus();
  control().setSelectionRange(start, end);
}

// jsdom has no layout, no undo and no autofill, so the checklist checks where the characters
// sit, the browser's own editing keys and a real autofill in a browser instead.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("OtpInput", () => {
  it("otp-input/one-input: holds the whole code in one native input, whatever the number of cells", async () => {
    const { container } = renderField({ length: 8 });

    expect(container.querySelectorAll("input")).toHaveLength(1);
    expect(cells()).toHaveLength(8);
    await userEvent.type(control(), "12345678");
    expect(control()).toHaveValue("12345678");
  });

  it("otp-input/role-and-name: is a textbox, named by its label, and the only field there", () => {
    renderField({ groupSize: 3 });

    expect(control().tagName).toBe("INPUT");
    expect(screen.getAllByRole("textbox")).toEqual([control()]);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("otp-input/cells-hidden: hides every cell from assistive technologies, with the dash that's drawn in it", () => {
    renderField({ groupSize: 3 });

    expect(cells()).toHaveLength(6);
    for (const cell of cells()) {
      expect(cell).toHaveAttribute("aria-hidden", "true");
      expect(cell).toBeEmptyDOMElement();
    }
  });

  it("otp-input/one-time-code: asks for a one-time code, unless the app turns it off", async () => {
    const { rerender } = render(OtpInput, { attrs: { "aria-label": NAME } });
    expect(control()).toHaveAttribute("autocomplete", "one-time-code");

    await rerender({ autocomplete: "off" });
    expect(control()).toHaveAttribute("autocomplete", "off");
  });

  it("otp-input/fitting-keyboard: is a text input that brings up digits, or letters for a code that has them", async () => {
    const { rerender } = render(OtpInput, { attrs: { "aria-label": NAME } });
    expect(control()).toHaveAttribute("type", "text");
    expect(control()).toHaveAttribute("inputmode", "numeric");
    expect(control()).toHaveAttribute("autocapitalize", "off");
    expect(control()).toHaveAttribute("spellcheck", "false");

    await rerender({ characters: "letters-and-digits" });
    expect(control()).toHaveAttribute("type", "text");
    expect(control()).toHaveAttribute("inputmode", "text");
    expect(control()).toHaveAttribute("autocapitalize", "characters");
  });

  it("otp-input/no-maxlength: has no maxlength, which would cut a code before it's cleaned", () => {
    renderField();
    expect(control()).not.toHaveAttribute("maxlength");
  });

  it("otp-input/left-to-right: runs left to right on a right-to-left page", () => {
    render({ render: () => h("div", { dir: "rtl" }, field()) });
    expect(control()).toHaveAttribute("dir", "ltr");
  });

  describe("otp-input/allow-paste", () => {
    it("takes a pasted code, and leaves the paste to the browser", async () => {
      const onPaste = vi.fn();
      renderField({ onPaste });

      await userEvent.click(control());
      await userEvent.paste("123456");
      expect(control()).toHaveValue("123456");
      expect(onPaste.mock.calls[0]![0].defaultPrevented).toBe(false);
    });

    it("takes a code that a browser or a password manager sets all at once", async () => {
      const code = ref("");
      renderField({ "onUpdate:modelValue": (value: string) => (code.value = value) });

      await fireEvent.update(control(), "123 456");
      expect(control()).toHaveValue("123456");
      expect(code.value).toBe("123456");
    });
  });

  describe("otp-input/cleans-code", () => {
    it.each([
      ["a space", "123 456"],
      ["a dash", "123-456"],
      ["a prefix", "G-123456"],
      ["spaces around it, and a digit too many", " 1234567 "],
      ["the message it came in", "Your code is 123456."],
      ["Arabic-Indic digits", "١٢٣٤٥٦"],
      ["Devanagari digits", "१२३४५६"],
      ["full-width digits", "１２３４５６"],
    ])("takes 123456 from a paste with %s", async (_, pasted) => {
      const code = ref("");
      renderField({ "onUpdate:modelValue": (value: string) => (code.value = value) });

      await userEvent.click(control());
      await userEvent.paste(pasted);
      expect(control()).toHaveValue("123456");
      expect(code.value).toBe("123456");
    });

    it("leaves out what a code can't hold as people type, and keeps the caret and the selection", async () => {
      renderField({ value: "1234" });

      select(2);
      await userEvent.keyboard("x");
      expect(control()).toHaveValue("1234");
      expect(control().selectionStart).toBe(2);

      select(1, 3);
      await userEvent.keyboard("-");
      expect(control()).toHaveValue("1234");
      expect([control().selectionStart, control().selectionEnd]).toEqual([1, 3]);
    });

    it("keeps letters as they were typed when a code has them", async () => {
      renderField({ length: 8, characters: "letters-and-digits" });

      await userEvent.click(control());
      await userEvent.paste("wM4k-ｚ7qé!A");
      expect(control()).toHaveValue("wM4kz7qA");
    });

    it("waits for the end of a composition when there's something to clean", async () => {
      renderField();

      select(0);
      await fireEvent.compositionStart(control());
      control().value = "１２";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      expect(control()).toHaveValue("１２");
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("12");
    });
  });

  describe("otp-input/replaces-whole", () => {
    it.each([0, 1, 3])("replaces what's there with a whole pasted code, with the caret at %i", async (caret) => {
      renderField({ value: "999" });

      select(caret);
      await userEvent.paste("123-456");
      expect(control()).toHaveValue("123456");
      expect(control().selectionStart).toBe(6);
    });

    it("replaces what's there with a paste that's too long, and cuts the end", async () => {
      renderField({ value: "999" });

      select(1);
      await userEvent.paste("1234567");
      expect(control()).toHaveValue("123456");
    });

    it("replaces a typed digit with a whole code that a phone's keyboard puts in after it", async () => {
      renderField({ value: "1" });

      select(1);
      await fireEvent(control(), new InputEvent("beforeinput", { inputType: "insertText", data: "123456" }));
      control().value = "1123456";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertText", data: "123456" }));
      expect(control()).toHaveValue("123456");
    });

    it("replaces a typed digit with a whole code that a phone's keyboard composes after it", async () => {
      renderField({ value: "1" });

      select(1);
      await fireEvent.compositionStart(control());
      for (const composed of ["1", "12", "123", "1234", "12345", "123456"]) {
        control().value = `1${composed}`;
        await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      }
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("123456");
    });

    it("puts a part of a code in at the caret, and cuts what doesn't fit", async () => {
      renderField({ value: "1256" });

      select(2);
      await userEvent.paste("3-4");
      expect(control()).toHaveValue("123456");
      expect(control().selectionStart).toBe(4);

      select(0);
      await userEvent.paste("00");
      expect(control()).toHaveValue("001234");
    });
  });

  it("otp-input/cleans-code: cuts a value that's too long as it starts, and one the app sets", async () => {
    const code = ref("1234567");
    render({ render: () => field({ modelValue: code.value }) });
    expect(control()).toHaveValue("123456");

    code.value = "7654321";
    await nextTick();
    expect(control()).toHaveValue("765432");
  });

  describe("otp-input/types-over", () => {
    it("replaces the character after the caret, and moves past it", async () => {
      renderField({ value: "123456" });

      select(2);
      await userEvent.keyboard("9");
      expect(control()).toHaveValue("129456");
      expect(control().selectionStart).toBe(3);
    });

    it("replaces it in a browser that ignores a selection set in beforeinput, like Safari", async () => {
      renderField({ value: "123456" });

      select(2);
      await fireEvent(control(), new InputEvent("beforeinput", { inputType: "insertText", data: "9" }));
      control().value = "1293456";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertText", data: "9" }));
      expect(control()).toHaveValue("129456");
      expect(control().selectionStart).toBe(3);
    });

    it("does nothing past the last cell", async () => {
      renderField({ value: "123456" });

      select(6);
      await userEvent.keyboard("7");
      expect(control()).toHaveValue("123456");
    });

    it("deletes as any text field does, and the rest closes up", async () => {
      renderField({ value: "123456" });

      select(3);
      await userEvent.keyboard("{Backspace}");
      expect(control()).toHaveValue("12456");
      expect(control().selectionStart).toBe(2);
    });
  });

  describe("otp-input/complete-event", () => {
    it("fires once with the clean code as its last character goes in, after the value is updated", async () => {
      const calls: Array<string> = [];
      renderField({
        "onUpdate:modelValue": (value: string) => calls.push(`value ${value}`),
        onComplete: (code: string) => calls.push(`complete ${code}`),
      });

      await userEvent.type(control(), "1234-567");
      expect(calls.slice(-2)).toEqual(["value 123456", "complete 123456"]);
      expect(calls.filter((call) => call.startsWith("complete"))).toHaveLength(1);
    });

    it("fires again for a different code, and not for the same one", async () => {
      const onComplete = vi.fn();
      renderField({ value: "123456", onComplete });

      select(0);
      await userEvent.paste("123 456");
      expect(onComplete).not.toHaveBeenCalled();
      await userEvent.paste("654321");
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("654321");
    });

    it("never fires for a value the app sets", async () => {
      const onComplete = vi.fn();
      const code = ref("");
      render({ render: () => field({ modelValue: code.value, onComplete }) });

      code.value = "123-456";
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onComplete).not.toHaveBeenCalled();
    });

    it("fires while a phone's keyboard is still composing, once there's nothing to clean", async () => {
      const onComplete = vi.fn();
      renderField({ length: 4, characters: "letters-and-digits", onComplete });

      select(0);
      await fireEvent.compositionStart(control());
      control().value = "AB12";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("AB12");
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("AB12");
      expect(onComplete).toHaveBeenCalledOnce();
    });
  });

  const form = (props: Record<string, unknown>, onSubmit: (event: Event) => void) =>
    render({ render: () => h("form", { onSubmit }, [...field(props), h("button", "Continue")]) });

  it("otp-input/never-submits: doesn't submit or move focus as the last character goes in", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form({}, onSubmit);

    await userEvent.type(control(), "123456");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(control()).toHaveFocus();
  });

  it("otp-input/enter-submits: submits its form on Enter", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form({}, onSubmit);

    await userEvent.type(control(), "123456{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("otp-input/form-control: sends the code under its name, bound or not, and leaves it out while disabled", async () => {
    const { container } = render({
      render: () =>
        h("form", [
          h(OtpInput, { "aria-label": "Bound", name: "bound", modelValue: "123456" }),
          h(OtpInput, { "aria-label": "Unbound", name: "unbound" }),
          h(OtpInput, { "aria-label": "Disabled", name: "disabled", value: "123456", disabled: true }),
        ]),
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Unbound" }), "654-321");
    const sent = Object.fromEntries(new FormData(container.querySelector("form")!));
    expect(sent).toEqual({ bound: "123456", unbound: "654321" });
  });

  it("otp-input/invalid-state: is invalid only when the app says so, with its message", async () => {
    const invalid = ref(false);
    render({
      render: () => [
        ...field({ "aria-invalid": invalid.value ? "true" : undefined, "aria-describedby": "code-error" }),
        h("p", { id: "code-error" }, "That code isn't right."),
      ],
    });

    await userEvent.type(control(), "12");
    await userEvent.tab();
    expect(control()).not.toHaveAttribute("aria-invalid");

    invalid.value = true;
    await nextTick();
    expect(control()).toBeInvalid();
    expect(control()).toHaveAccessibleDescription("That code isn't right.");
  });

  it("otp-input/keeps-code: keeps the code when an error shows", async () => {
    const invalid = ref(false);
    render({ render: () => field({ "aria-invalid": invalid.value ? "true" : undefined }) });

    await userEvent.type(control(), "123456");
    invalid.value = true;
    await nextTick();
    expect(control()).toHaveValue("123456");
  });

  it("otp-input/drawn-groups: marks the end of each group but the last, and keeps the dash out of the value", async () => {
    renderField({ length: 8, groupSize: 3 });

    expect(cells().map((cell) => cell.hasAttribute("data-group-end"))).toEqual([
      false, false, true, false, false, true, false, false,
    ]);
    await userEvent.type(control(), "12345678");
    expect(control()).toHaveValue("12345678");
  });

  it("otp-input/drawn-groups: draws no dash after a last group that's full", () => {
    renderField({ groupSize: 3 });
    expect(cells().filter((cell) => cell.hasAttribute("data-group-end"))).toEqual([cells()[2]]);
  });

  it("otp-input/control-attributes: puts attributes, listeners and refs on the input, and classes on the root", async () => {
    const onFocus = vi.fn();
    const instance = ref<ComponentPublicInstance<{ input: HTMLInputElement }>>();
    renderField({ ref: instance, class: "wide", required: true, readonly: true, "aria-describedby": "hint", onFocus });

    await userEvent.tab();
    expect(control()).toHaveFocus();
    expect(onFocus).toHaveBeenCalledOnce();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("readonly");
    expect(control()).toHaveAttribute("name", "code");
    expect(control()).toHaveAttribute("aria-describedby", "hint");
    expect(control()).not.toHaveClass("wide");
    expect(control().parentElement).toHaveClass("otp-input", "wide");
    expect(instance.value?.input).toBe(control());
  });

  describe("otp-input/controllable", () => {
    it("follows a bound value, and tells the app what goes in", async () => {
      const code = ref("12");
      render({
        render: () => field({ modelValue: code.value, "onUpdate:modelValue": (value: string) => (code.value = value) }),
      });

      await userEvent.type(control(), "3 4");
      expect(code.value).toBe("1234");
      code.value = "";
      await nextTick();
      expect(control()).toHaveValue("");
    });

    it("shows what the app makes of a value, or goes back to the one it keeps", async () => {
      const code = ref("");
      render({
        render: () => [
          ...field({
            characters: "letters-and-digits",
            modelValue: code.value,
            "onUpdate:modelValue": (value: string) => (code.value = value.toUpperCase()),
          }),
          h(OtpInput, { "aria-label": "Kept", modelValue: "12", "onUpdate:modelValue": () => {} }),
        ],
      });

      await userEvent.type(control(), "ab1");
      expect(control()).toHaveValue("AB1");
      select(0);
      await userEvent.keyboard("c");
      expect(control()).toHaveValue("CB1");
      expect(control().selectionStart).toBe(1);

      const kept = screen.getByRole("textbox", { name: "Kept" });
      await userEvent.type(kept, "3");
      expect(kept).toHaveValue("12");
    });

    it("hands the app's own input listener the clean code", async () => {
      const heard: Array<string> = [];
      renderField({ onInput: (event: Event) => heard.push((event.target as HTMLInputElement).value) });

      await userEvent.click(control());
      await userEvent.paste("123-456");
      expect(heard).toEqual(["123456"]);
    });

    it("starts from a value and keeps its own without a binding", async () => {
      renderField({ value: "12" });

      await userEvent.type(control(), "34");
      expect(control()).toHaveValue("1234");
    });
  });

  describe("otp-input/works-without-script", () => {
    const app = (props: Record<string, unknown> = {}) => createSSRApp({ render: () => h("form", field(props)) });
    /** The page as the server sent it, before any script. */
    async function served(props: Record<string, unknown> = {}) {
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(app(props));
      return root;
    }
    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("shows, takes and sends a code from the server's markup alone", async () => {
      const root = await served({ value: "12" });
      expect(control()).toHaveValue("12");

      await userEvent.clear(control());
      await userEvent.type(control(), "123 456");
      expect(new FormData(root.querySelector("form")!).get("code")).toBe("123 456");
    });

    it("keeps a code that people put in before the script loaded, cleans it and updates the value", async () => {
      const root = await served();
      await userEvent.type(control(), "123 456");

      const onComplete = vi.fn();
      const onUpdate = vi.fn();
      const client = app({ onComplete, "onUpdate:modelValue": onUpdate });
      client.mount(root);
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("123456");
      // The browser may have put it back as people went back, so it could be a code they've used.
      expect(onComplete).not.toHaveBeenCalled();

      select(0);
      await userEvent.keyboard("6");
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("623456");
      client.unmount();
    });

    it("tells the app nothing when it starts from the app's own value", async () => {
      const root = await served({ modelValue: "123456" });

      const onComplete = vi.fn();
      const onUpdate = vi.fn();
      const client = app({ modelValue: "123456", onComplete, "onUpdate:modelValue": onUpdate });
      client.mount(root);
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onUpdate).not.toHaveBeenCalled();
      expect(onComplete).not.toHaveBeenCalled();
      client.unmount();
    });
  });

  it("otp-input/deterministic-dom: renders the same markup every time, with no generated ids", () => {
    const first = render(OtpInput, { attrs: { "aria-label": NAME }, props: { groupSize: 3 } }).container.innerHTML;
    const second = render(OtpInput, { attrs: { "aria-label": NAME }, props: { groupSize: 3 } }).container.innerHTML;

    expect(second).toBe(first);
    expect(second).not.toMatch(/\s(id|for)=/);
  });

  it("otp-input/data-attributes: mirrors its length and size, and marks its parts", () => {
    const { container } = renderField({ length: 4, size: "lg" });

    const root = container.querySelector(".otp-input")!;
    expect(root).toHaveAttribute("data-length", "4");
    expect(root).toHaveAttribute("data-size", "lg");
    expect([...root.children].map((part) => part.getAttribute("data-slot"))).toEqual(["cell", "cell", "cell", "cell", "control"]);
  });

  it("otp-input/dev-warnings: warns in development about a field with no name, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    renderField();
    expect(warn).not.toHaveBeenCalled();

    const { unmount } = render(OtpInput);
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no accessible name"), expect.any(HTMLInputElement));
    unmount();

    warn.mockClear();
    vi.stubEnv("DEV", false);
    render(OtpInput);
    expect(warn).not.toHaveBeenCalled();
  });
});
```
:::
::

## Sources

We read all of these on December 23, 2026.

- [HTML Standard: Form control infrastructure](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for `one-time-code`, `maxlength` and what `Enter` does in a form
- [HTML Standard: User interaction](https://html.spec.whatwg.org/multipage/interaction.html), for `inputmode` and `autocapitalize`
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 3.3.8: Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html), for why copying out a code by hand is a test people can't be made to take
- [Failure F109](https://www.w3.org/WAI/WCAG22/Techniques/failures/F109), for a separate input for each digit
- [Understanding SC 3.2.2: On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) and [Failure F36](https://www.w3.org/WAI/WCAG22/Techniques/failures/F36), for forms that send themselves
- [Understanding SC 3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [SC 3.3.3: Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), for what an error says
- [Understanding SC 2.2.1: Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html), for codes that expire
- [WAI-ARIA Authoring Practices: Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/), which has none for a code
- [Chrome for Developers: SMS OTP form](https://developer.chrome.com/docs/modern-web-guidance/guides/forms/sms-otp-form), for one input drawn as cells, the keyboard, and text of at least 16px on phones
- [web.dev: SMS OTP form best practices](https://web.dev/articles/sms-otp-form), for the lengths a code can have and for WebOTP
- [Chrome Help, for Android](https://support.google.com/chrome/answer/142893?hl=en&co=GENIE.Platform%3DAndroid), for what Chrome does there today
- [Apple: Enabling AutoFill for domain-bound SMS codes](https://developer.apple.com/documentation/security/enabling-autofill-for-domain-bound-sms-codes), for the message's last line
- [1Password: Compatible website design](https://www.1password.dev/web/compatible-website-design), for what a password manager looks for
- [GOV.UK Design System: Confirm a phone number](https://design-system.service.gov.uk/patterns/confirm-a-phone-number/), for a plain input, the words of each error and codes that expire
- [CoreUI: One-time code field](https://coreui.io/blog/one-time-code-field/), a test of six inputs and of one, from November 2026
- [Expensify issue 74882](https://github.com/Expensify/App/issues/74882), an audit of cells with JAWS and Chrome
- [andresalla.com: The one-time code challenge](https://andresalla.com/en/design-x-accessibility-the-one-time-code-challenge/), for separate cells with VoiceOver on iOS
- [AppleVis: Two-factor authentication needs accessibility improvements](https://www.applevis.com/forum/ios-ipados/2-factor-authentication-needs-accessibility-improvements), for four people's accounts of Apple's own six boxes
- [Frontend Masters: HTML and CSS for a one-time password input](https://frontendmasters.com/blog/html-css-for-a-one-time-password-input), for what cells add, and for dashes in codes
- [Bootstrap 6: OTP input](https://getbootstrap.com/docs/6.0/forms/otp-input/), for typing over a digit
- input-otp on [accessibility](https://input-otp.rodz.dev/docs/accessibility), [edge cases](https://input-otp.rodz.dev/docs/edge-cases) and [mobile](https://input-otp.rodz.dev/docs/mobile), for unlabeled fields, right-to-left pages and the paste menu on iOS
- [Base UI: OTP Field](https://base-ui.com/react/components/otp-field) and [Radix: One-Time Password Field](https://www.radix-ui.com/primitives/docs/components/one-time-password-field.md), which use an input for each character
