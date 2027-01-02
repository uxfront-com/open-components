---
title: Color Picker
description: How to build a color picker that reads the colors people paste, says each one in words and works with a press, a key or a drag.
seo:
  title: "Accessible Color Picker - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A color picker is a field for one color. People type or paste it, or open a panel beside the field and pick it by eye.

Most of them only work for people who can see the color and drag a thumb. Think of a square that no key can reach, a white thumb that's lost on white, or a swatch that never says which color it is.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/color-picker/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a color picker looks, from its parts and sizes to its opacity track, its thumbs on any color and the tokens that change them.
:::

:::card{to="/docs/components/color-picker/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a color picker behaves for every person, from pasted colors and clear errors to the square's keys, names in words and what works before a script.
:::

:::card{to="/docs/components/color-picker/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Color Picker, from one hex string in and out to its two events, its swatches, its form and the errors it sets.
:::

:::card{to="/docs/components/color-picker/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in, build and check a color picker, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Color Picker from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type colors and open the panel as you read.

Inkline's Color Picker has the standard's names for its props, its slot and `commit`, and spells the four ARIA ones `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` and `ariaInvalid`. In Vue, you bind its color with `v-model:value`, where the code on these pages has `v-model`. It adds a `color` and a `variant` for the look of the field, and the examples leave both at their defaults. Nobody has checked it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Color Picker with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, and it writes out the markup from the [DOM contract](/docs/components/color-picker/ax#deterministic).

With Astro picked, the examples show the browser's own color field, with no panel of ours, since an Astro component runs no script. An empty one, a read-only one and one with `alpha` are a text field there. The playground shows React.

::inkline-example{example="color-picker/ColorPickerPlayground" title="Color Picker playground" controls :height="517"}
::

| Aspect | Color Picker |
| ------ | ----------- |
| Element | One `<input type="text">`, a `<button>` that opens the panel, and a line of text under them. The panel has a range input for each part of the color |
| Role | `textbox` and `slider`, from the browser. The square is a `group` of two sliders, and the popup a `dialog` |
| Name | Its `<label>`. The button has "Change color" and the color in words |
| Value | A color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque |
| Keyboard | `Tab` goes to each control. In the square, the arrow keys move the thumb the way they point. `Escape` closes the popup |
| Pointer | One press on the square or a track moves the thumb there, and dragging works too |
| States | Hover, focus, empty, invalid, read-only, disabled and open |
| Before the script | `<input type="color">` when it has a color people can change, or else a text field that checks hex |
| Languages | The words, the percentages and the degrees follow `locale` and `labels`. The square never mirrors |
| Pattern | The panel's sliders follow the APG's [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/), and the popup is a [Popover](/docs/components/popover) |
| WCAG 2.2 | 1.3.1, 1.4.1, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.1.1, 2.4.3, 2.4.7, 2.5.7, 2.5.8, 3.1.2, 3.2.1, 3.3.1, 3.3.2, 3.3.3, 4.1.2 and 4.1.3 |

It isn't the right field for every color. One that always has a value and no opacity can be `<input type="color">`, and a short set of approved colors is a [Radio Group](/docs/components/radio-group) of swatches. [Color Picker or something else?](/docs/components/color-picker/ux#color-picker-or-something-else) says when to pick each one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A color picker meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Color Picker, so they're the ones to check when you build or review one. **Usage** rules are met by the apps that use it, like checking each color again on the server, and you check them when you review a screen.

**Both** rules need the two to work together, like the words in another language: you write them, and the Color Picker puts them in order.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about a third of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**, the ARIA Authoring Practices Guide.

The rest are our own **Open Components** rules, like keeping the hue while people pass through gray. Where a rule goes further than its criterion, its basis says **beyond**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/color-picker/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/color-picker/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/color-picker/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/color-picker/ax#ax-checklist)

## Reference implementation

Here's our Vue 3 reference implementation. It does its part of every rule in the checklist, apart from `color-picker/heard-well`, since we haven't checked it with a screen reader yet. You can copy it into your design system and change how it looks. Keep how it behaves.

It's two components, two helpers and a stylesheet. `ColorPicker.vue` holds the field, the value and the form, and `ColorPickerPanel.vue` draws the square, the tracks and the swatches.

`color.ts` reads what people type and names a color. It has no Vue in it, so it works in any framework. `early.ts` keeps a color people entered before the script started.

The popup and the tracks are our own, so copy the reference implementations of the [Popover](/docs/components/popover#reference-implementation) and the [Slider](/docs/components/slider#reference-implementation) beside it, with what each of them asks for. The [Button](/docs/components/button#reference-implementation)'s `tokens.css` has the colors.

The tests are in `ColorPicker.test.ts`, and each one that checks a rule names it. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [ColorPicker.vue]
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import Popover from "../popover/Popover.vue";
import { START, nameOf, readColor, toHex } from "./color";
import type { ColorParts, ColorWords } from "./color";
import ColorPickerPanel from "./ColorPickerPanel.vue";
import type { ColorPickerPanelWords } from "./ColorPickerPanel.vue";
import { earlyColor } from "./early";
import "./color-picker.css";

export interface ColorSwatch {
  /** The color, as `#rrggbb`, or `#rrggbbaa` with `alpha`. */
  value: string;
  /** Its name, like "Leaf", which screen readers read in place of the hex. */
  label: string;
}

/** The words, in the language of `locale`. `{color}` is where a color goes. */
export interface ColorPickerLabels extends Omit<ColorPickerPanelWords, "words"> {
  /** The button before there's a color, and the popup's title. */
  open: string;
  /** The button once there's a color, like "Change color, {color}". */
  change: string;
  close: string;
  example: string;
  notColor: string;
  /** A color with opacity, when `alpha` is off. */
  noOpacity: string;
  /** A color outside sRGB, which became the closest one inside. */
  closest: string;
  /** The words of a color's name. One you leave out is in English. */
  words: Partial<ColorWords>;
}

export interface ColorPickerProps {
  /** The text field's `id`, which a `<label for>` points at. The other parts' IDs start with it. */
  id: string;
  /** The form sends the color under this name, as the same hex. */
  name?: string;
  /** The `id` of the form it belongs to, when it isn't inside it. */
  form?: string;
  /** People can set the opacity too, on a track of its own. */
  alpha?: boolean;
  /** The panel is in the page, with no button and no popup. */
  inline?: boolean;
  /** A short set of colors to pick with one press, under the panel. */
  swatches?: Array<ColorSwatch>;
  /** A button that picks a color from the screen, where the browser has one. */
  eyedropper?: boolean;
  /** The language of the numbers, and the one the line under the field says it's in. */
  locale?: string;
  labels?: Partial<ColorPickerLabels>;
  required?: boolean;
  disabled?: boolean;
  /** People can read the color and not change it. Its form still sends it. */
  readonly?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

// Attributes go on the root, but for the ones that name and describe the text field.
defineOptions({ inheritAttrs: false });

const {
  id,
  name,
  form,
  alpha = false,
  inline = false,
  swatches = [],
  eyedropper = true,
  locale = "en-US",
  labels,
  required = false,
  disabled = false,
  readonly = false,
  size = "md",
} = defineProps<ColorPickerProps>();

/** The color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque. It's `""` for none. */
const value = defineModel<string>({ default: "" });

const emit = defineEmits<{
  /** Once at the end of a change: a drag, a key, a typed color, a swatch or a pick from the screen. Save on this one. */
  commit: [value: string];
}>();

defineSlots<{
  /** The icon in the eyedropper's button. */
  icon?: () => unknown;
}>();

const attrs = useAttrs();
// Attrs aren't reactive, so these run on every render.
const ON_FIELD = new Set(["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]);
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !ON_FIELD.has(key)));
const describedBy = () => [attrs["aria-describedby"], `${id}-message`].filter(Boolean).join(" ");
const isInvalid = () => (error.value || String(attrs["aria-invalid"]) === "true" ? "true" : undefined);

const root = useTemplateRef<HTMLElement>("root");
const control = useTemplateRef<HTMLInputElement>("control");
const sentInput = useTemplateRef<HTMLInputElement>("sent-input");

const WORDS: ColorWords = {
  veryDark: "very dark",
  dark: "dark",
  light: "light",
  veryLight: "very light",
  grayish: "grayish",
  pale: "pale",
  vibrant: "vibrant",
  white: "white",
  gray: "gray",
  black: "black",
  brown: "brown",
  pink: "pink",
  red: "red",
  orange: "orange",
  yellow: "yellow",
  green: "green",
  cyan: "cyan",
  blue: "blue",
  purple: "purple",
  magenta: "magenta",
};
const text = computed(() => ({
  open: "Choose color",
  change: "Change color, {color}",
  close: "Close",
  area: "Saturation and brightness",
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  opacity: "Opacity",
  swatches: "Swatches",
  eyedropper: "Pick a color from the screen",
  example: "For example, {color}",
  notColor: "Enter a color like {color}",
  noOpacity: "Enter a color with no opacity, like {color}",
  closest: "The closest color a screen can show everywhere: {color}",
  name: "{lightness} {chroma} {hue}",
  translucent: "{color}, {opacity} opacity",
  ...labels,
  words: { ...WORDS, ...labels?.words },
}));
const EXAMPLE = "#3b82f6";
const fill = (sentence: string, color: string) => sentence.replace("{color}", () => color);
const inWords = (parts: ColorParts) => nameOf(parts, text.value, locale);

/** Whether the value can be this color: a hex, and one with opacity only with `alpha`. */
const canHold = (color: unknown): color is string =>
  typeof color === "string" && (alpha ? /^#[\da-f]{6}([\da-f]{2})?$/i : /^#[\da-f]{6}$/i).test(color);
/** The app's color. One it can't be counts as none, with a warning during development. */
const held = computed(() => (canHold(value.value) ? value.value : ""));
const partsOf = (color: string, last?: ColorParts) => (color && readColor(color, last)?.parts) || START;

// The server can't read what people type, so it sends the browser's own color field, or a text field
// that checks hex where that one won't do. The script turns either into a text field that reads more.
const scripted = ref(false);
const early = earlyColor(id);
const firstValue = held.value;

const typed = ref(held.value);
/** People are still typing, so there's no error yet. */
const typing = ref(false);
/** What people typed was outside sRGB, and the value is the closest color. */
const isClosest = ref(false);
/** The exact color, since hex can't say the hue of a gray or the saturation of black. */
const parts = shallowRef<ColorParts>(partsOf(held.value));

/** What the field says now, whether or not people are done typing. */
const reading = computed(() => {
  if (typed.value === held.value || !typed.value.trim()) {
    return { color: typed.value.trim(), parts: parts.value, problem: "", isWide: false };
  }
  const read = readColor(typed.value, parts.value);
  const color = read ? toHex(read.parts) : "";
  if (!read || !canHold(color)) {
    const problem = fill(read ? text.value.noOpacity : text.value.notColor, EXAMPLE);
    return { color: "", parts: parts.value, problem, isWide: false };
  }
  return { color, parts: read.parts, problem: "", isWide: read.isWide };
});

/** Nothing to fix in a field people can't change. */
const isLocked = computed(() => disabled || readonly);
const error = computed(() => (scripted.value && !isLocked.value && !typing.value ? reading.value.problem : ""));
const spoken = computed(() => (held.value ? inWords(parts.value) : ""));
/** The browser's own field can't be empty, read-only or see-through in every browser. */
const isNative = computed(() => !scripted.value && !!held.value && !alpha && !readonly);
/** One thing at a time: what's wrong, or the color in words, or an example. */
const message = computed(() => {
  // Nothing would keep a name right before the script, once people change the color.
  if (!scripted.value && !isLocked.value) {
    return isNative.value ? "" : fill(text.value.example, EXAMPLE);
  }
  if (error.value) {
    return error.value;
  }
  if (!held.value) {
    return fill(text.value.example, EXAMPLE);
  }
  return isClosest.value ? fill(text.value.closest, spoken.value) : spoken.value;
});

/** What the form sends: what the field says, or the value while that isn't a color. */
const sent = computed(() => (isLocked.value || reading.value.problem ? held.value : reading.value.color));

/**
 * Puts the error and the form's color in the page. It runs after each render, and at once after each
 * edit too, since `Enter` submits in the same task as the `change` it causes.
 */
function apply() {
  control.value?.setCustomValidity(isLocked.value ? "" : reading.value.problem);
  if (sentInput.value) {
    sentInput.value.value = sent.value;
  }
}
watchEffect(apply, { flush: "post" });

/** The color the app and the picker last agreed on. A change that comes back from the app isn't news. */
let settled = held.value.toLowerCase();

/** Shows a color the app set. What its hex can't say, like a gray's hue, stays as `last` has it. */
function show(color: string, last = parts.value) {
  settled = color.toLowerCase();
  parts.value = partsOf(color, last);
  typed.value = color;
  typing.value = false;
  isClosest.value = false;
}
watch(held, (next) => {
  if (next.toLowerCase() !== settled) {
    show(next);
  }
});

/** Takes a color people picked or typed, and says whether it's a new one. */
function take(next: ColorParts | undefined, isWide = false) {
  const color = next ? toHex(next) : "";
  const isNew = color !== held.value.toLowerCase();
  parts.value = next ?? START;
  typing.value = false;
  isClosest.value = isWide;
  settled = color;
  if (isNew) {
    value.value = color;
  }
  typed.value = isNew ? color : held.value;
  apply();
  // When the app doesn't take a change, the picker goes back to the color the app holds.
  nextTick(() => {
    if (held.value.toLowerCase() !== settled) {
      show(held.value);
    }
  });
  return isNew;
}

// The text field.

function onInput(event: Event) {
  const showed = !!error.value;
  typed.value = (event.target as HTMLInputElement).value;
  // An error that's already there stays until the text is right. A new one waits.
  typing.value = !(showed && reading.value.problem);
  apply();
}

/** People left the field or pressed `Enter`. Text that's refused stays as they wrote it. */
function onChange() {
  typing.value = false;
  const { color, parts: next, problem, isWide } = reading.value;
  if (problem) {
    apply();
    return;
  }
  // The same text again has nothing new to say, and its color may be the closest to what people typed.
  if (typed.value !== held.value && take(color ? next : undefined, isWide)) {
    emit("commit", color);
  }
}

/** The browser fires no `change` when people type the same text again, and it's still theirs to check. */
function onBlur() {
  if (typing.value) {
    onChange();
  }
}

/** A form was checked, so what stopped it shows. */
const onInvalid = () => (typing.value = false);

// The panel.

/** The color from before people started the change they're making. */
let before: { parts: ColorParts; color: string } | undefined;

function onMove(some: Partial<ColorParts>) {
  // A form's reset, below, moves the tracks, and nobody did.
  if (isResetting) {
    return;
  }
  before ??= { parts: parts.value, color: settled };
  take({ ...parts.value, ...some });
}

/** The end of a press, a drag or a key. One that ends where it started has nothing to save. */
function onEnd() {
  if (!before) {
    return;
  }
  const { parts: from, color } = before;
  before = undefined;
  const hasMoved = (Object.keys(from) as Array<keyof ColorParts>).some((part) => from[part] !== parts.value[part]);
  if (hasMoved || color !== settled) {
    emit("commit", settled);
  }
}

function onPick(color: string) {
  const read = readColor(color, parts.value);
  if (read) {
    onMove(read.parts);
    onEnd();
  }
}

/** A swatch the value can't be is left out, like one with opacity when `alpha` is off. */
const picks = computed(() => swatches.filter((swatch) => canHold(swatch.value)));
const panel = computed(() => ({
  id,
  parts: parts.value,
  color: held.value,
  alpha,
  swatches: picks.value,
  eyedropper,
  locale,
  words: text.value,
  disabled,
}));

/** Safari doesn't focus a button on a press, so focus would go back to something else, like a Dialog around it. */
const onToggleClick = (event: MouseEvent) => (event.currentTarget as HTMLElement).focus();

// A form's reset brings the first color back. It empties the field itself, once this event is over.
// Each Slider also puts its own first value back, rounded, in a timeout of its own, so what the tracks
// say doesn't count until the second timeout has passed, whichever of them listened first.
let isResetting = false;
function onReset(event: Event) {
  const isOurs = event.target === control.value?.form;
  if (!isOurs && !(event.target as Element).contains(root.value)) {
    return;
  }
  isResetting = true;
  before = undefined;
  setTimeout(() => {
    if (isOurs && !event.defaultPrevented) {
      show(firstValue, START);
      if (held.value !== firstValue) {
        value.value = firstValue;
      }
      // The browser emptied the input, and a framework that already has this text draws nothing.
      if (control.value) {
        control.value.value = firstValue;
      }
      nextTick(apply);
    }
    setTimeout(() => (isResetting = false));
  });
}

onMounted(() => {
  scripted.value = true;
  document.addEventListener("reset", onReset, true);
  // A color people entered before the script is the one they meant, and it goes by the same rules.
  // The browser writes its own color field in lower case, which isn't a change.
  if (early !== undefined && early.toLowerCase() !== firstValue.toLowerCase()) {
    typed.value = early;
    onChange();
  }

  if (import.meta.env.DEV) {
    const warn = (problem: string) => console.warn(`[ColorPicker] ${problem}`, root.value);
    if (!attrs["aria-label"] && !attrs["aria-labelledby"] && !control.value?.labels?.length) {
      warn("has no name: give it a <label for>, or put it in a Field.");
    }
    const shape = () => (alpha ? "#rrggbb or #rrggbbaa" : "#rrggbb, or turn on alpha for one with opacity");
    watchEffect(() => {
      if (value.value && !held.value) {
        warn(`can't read its value, ${JSON.stringify(value.value)}: pass a color as ${shape()}.`);
      }
    });
    watchEffect(() => {
      for (const swatch of swatches) {
        if (!canHold(swatch.value)) {
          warn(`leaves out the swatch ${JSON.stringify(swatch.value)}: pass a color as ${shape()}.`);
        } else if (!swatch.label?.trim()) {
          warn(`has a swatch with no label, ${swatch.value}: give it a name people know, like "Leaf".`);
        }
      }
    });
  }
});
onBeforeUnmount(() => document.removeEventListener("reset", onReset, true));
</script>

<template>
  <div ref="root" class="color-picker-field" v-bind="rootAttrs()" :data-size="size" :data-inline="inline ? '' : undefined">
    <div data-slot="field">
      <button
        v-if="scripted && !readonly && !inline"
        type="button"
        data-slot="toggle"
        :popovertarget="`${id}-popup`"
        aria-haspopup="dialog"
        :aria-label="spoken ? fill(text.change, spoken) : text.open"
        :disabled="disabled"
        :style="{ '--color-picker--swatch': held || 'transparent' }"
        @click="onToggleClick"
      />
      <span
        v-else-if="scripted"
        data-slot="preview"
        aria-hidden="true"
        :style="{ '--color-picker--swatch': held || 'transparent' }"
      />
      <!-- `type` comes before `value`, since a color field turns any other text into black. -->
      <input
        :id="id"
        ref="control"
        data-slot="control"
        :type="isNative ? 'color' : 'text'"
        :value="typed"
        :name="scripted ? undefined : name"
        :form="form"
        :pattern="scripted || isNative ? undefined : alpha ? '#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?' : '#[0-9a-fA-F]{6}'"
        autocomplete="off"
        spellcheck="false"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        :aria-label="attrs['aria-label'] as string | undefined"
        :aria-labelledby="attrs['aria-labelledby'] as string | undefined"
        :aria-describedby="describedBy()"
        :aria-invalid="isInvalid()"
        @input="onInput"
        @change="onChange"
        @blur="onBlur"
        @invalid="onInvalid"
      />
      <Popover v-if="scripted && !readonly && !inline" :id="`${id}-popup`" :title="text.open" :close-label="text.close">
        <ColorPickerPanel v-bind="panel" @move="onMove" @end="onEnd" @pick="onPick">
          <template v-if="$slots.icon" #icon><slot name="icon" /></template>
        </ColorPickerPanel>
      </Popover>
      <!-- What the form sends. A disabled field sends nothing, as a native one does. -->
      <input v-if="scripted && name && !disabled" ref="sent-input" type="hidden" data-slot="value" :name="name" :form="form" :value="sent" />
    </div>
    <!-- It isn't a live region. People hear it with the field it describes, and it never talks over the next one. -->
    <p :id="`${id}-message`" data-slot="message" :data-error="error ? '' : undefined" :lang="locale">{{ message }}</p>
    <ColorPickerPanel v-if="scripted && !readonly && inline" v-bind="panel" @move="onMove" @end="onEnd" @pick="onPick">
      <template v-if="$slots.icon" #icon><slot name="icon" /></template>
    </ColorPickerPanel>
  </div>
</template>
```

```vue [ColorPickerPanel.vue]
<script lang="ts">
import type { ColorNaming, ColorParts } from "./color";

/** The panel's words, all of them there. The Color Picker's `labels` has the rest. */
export interface ColorPickerPanelWords extends ColorNaming {
  area: string;
  saturation: string;
  brightness: string;
  hue: string;
  opacity: string;
  swatches: string;
  eyedropper: string;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import Slider from "../slider/Slider.vue";
import { degrees, nameOf, percent, pureHue, toHex } from "./color";

// The square, the tracks, the eyedropper and the swatches. It's a part of the Color Picker, which
// holds the color. The panel draws it, and says what people did to it.
const { id, parts, color, words, locale } = defineProps<{
  id: string;
  parts: ColorParts;
  /** The hex, or `""` while there's no color. */
  color: string;
  alpha: boolean;
  swatches: Array<{ value: string; label: string }>;
  eyedropper: boolean;
  locale: string;
  words: ColorPickerPanelWords;
  disabled: boolean;
}>();

const emit = defineEmits<{
  /** People moved some parts of the color, and may not be done. */
  move: [some: Partial<ColorParts>];
  /** The press, the drag or the key has ended. */
  end: [];
  /** A whole color, from a swatch or the screen. */
  pick: [color: string];
}>();

defineSlots<{ icon?: () => unknown }>();

const saturationInput = useTemplateRef<HTMLInputElement>("saturation-input");
const brightnessInput = useTemplateRef<HTMLInputElement>("brightness-input");

const name = computed(() => nameOf(parts, words, locale));
/** The color with no opacity, whose number the opacity track says on its own. */
const opaque = computed<ColorParts>(() => ({ ...parts, opacity: 100 }));

const clamp = (value: number, max = 100) => Math.min(max, Math.max(0, value));
const valueOf = (event: Event) => (event.target as HTMLInputElement).valueAsNumber;

function toPoint(event: PointerEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  emit("move", {
    saturation: clamp(((event.clientX - box.left) / box.width) * 100),
    brightness: clamp(100 - ((event.clientY - box.top) / box.height) * 100),
  });
}

/** The pointer that's dragging the square's thumb. A second finger does nothing. */
let dragging: number | undefined;
function onSquareDown(event: PointerEvent) {
  // The input's own state, so a <fieldset disabled> around it counts too.
  if (event.button !== 0 || dragging !== undefined || saturationInput.value?.matches(":disabled")) {
    return;
  }
  // The press would select text, and take focus off the slider that's about to get it.
  event.preventDefault();
  dragging = event.pointerId;
  // A drag goes on past the edge.
  (event.currentTarget as HTMLElement).setPointerCapture(dragging);
  saturationInput.value?.focus({ preventScroll: true });
  toPoint(event);
}
function onSquareMove(event: PointerEvent) {
  if (event.pointerId === dragging) {
    toPoint(event);
  }
}
function onSquareUp(event: PointerEvent) {
  if (event.pointerId === dragging) {
    dragging = undefined;
    emit("end");
  }
}

const hasModifier = (event: KeyboardEvent) => event.ctrlKey || event.altKey || event.metaKey;

/** Left and Right are the saturation and Up and Down the brightness, from either slider, and focus follows. */
function onSquareKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 1;
  const moves = new Map<string, [channel: "saturation" | "brightness", by: number]>([
    ["ArrowLeft", ["saturation", -step]],
    ["ArrowRight", ["saturation", step]],
    ["ArrowDown", ["brightness", -step]],
    ["ArrowUp", ["brightness", step]],
    ["PageDown", ["brightness", -10]],
    ["PageUp", ["brightness", 10]],
    ["Home", ["saturation", -100]],
    ["End", ["saturation", 100]],
  ]);
  const to = moves.get(event.key);
  if (!to || hasModifier(event)) {
    return;
  }
  event.preventDefault();
  const [channel, by] = to;
  // From the whole number the slider says, so each press is one step of it.
  emit("move", { [channel]: clamp(Math.round(parts[channel]) + by) });
  emit("end");
  (channel === "saturation" ? saturationInput : brightnessInput).value?.focus();
}

const HUE_MAX = 360;

/**
 * Browsers disagree on these six keys on a vertical track, so the thumb goes where each one points, and
 * `Home` is the lowest value. The Slider has already evened out Left and Right, so those are its own.
 */
function onTrackKeydown(event: KeyboardEvent, channel: "hue" | "opacity") {
  const max = channel === "hue" ? HUE_MAX : 100;
  // The hue runs from 0 at the top, and the opacity from 0 at the bottom.
  const up = channel === "hue" ? -1 : 1;
  const at = Math.round(parts[channel]);
  const moves = new Map([
    ["ArrowUp", at + up],
    ["ArrowDown", at - up],
    ["PageUp", at + (up * max) / 10],
    ["PageDown", at - (up * max) / 10],
    ["Home", 0],
    ["End", max],
  ]);
  const to = moves.get(event.key);
  if (to === undefined || hasModifier(event)) {
    return;
  }
  event.preventDefault();
  emit("move", { [channel]: clamp(to, max) });
  emit("end");
}

// The eyedropper. TypeScript doesn't know it yet, and only some browsers have it.
type EyeDropperWindow = Window & {
  EyeDropper?: new () => { open: (options: { signal: AbortSignal }) => Promise<{ sRGBHex: string }> };
};
const canPick = ref(false);
/** What screen readers hear after a pick, since focus stays on the button. */
const announced = ref("");
const leaving = new AbortController();
onMounted(() => (canPick.value = "EyeDropper" in window));
onBeforeUnmount(() => leaving.abort());

async function onEyedropper() {
  const { EyeDropper } = window as EyeDropperWindow;
  if (!EyeDropper) {
    return;
  }
  // Emptied first, so the same color is said again.
  announced.value = "";
  // People can call it off with `Escape`, which rejects, and nothing changes.
  const picked = await new EyeDropper().open({ signal: leaving.signal }).catch(() => undefined);
  if (picked) {
    emit("pick", picked.sRGBHex);
    await nextTick();
    announced.value = name.value;
  }
}
</script>

<template>
  <!-- The variables draw what the inputs hold. The square and the tracks are the same picture in every direction. -->
  <div
    data-slot="panel"
    :style="{
      '--color-picker--hue': parts.hue,
      '--color-picker--color': toHex(opaque),
      '--color-picker--x': `${parts.saturation}%`,
      '--color-picker--y': `${100 - parts.brightness}%`,
    }"
  >
    <div data-slot="surfaces">
      <!-- Two native sliders, invisible over the square, since a slider has one value. The square takes the
           presses. `form=""` keeps them out of the form, whose reset would move them. -->
      <div
        data-slot="square"
        role="group"
        :aria-label="words.area"
        @pointerdown="onSquareDown"
        @pointermove="onSquareMove"
        @pointerup="onSquareUp"
        @pointercancel="onSquareUp"
        @keydown="onSquareKeydown"
      >
        <input
          :id="`${id}-saturation`"
          ref="saturation-input"
          type="range"
          form=""
          data-channel="saturation"
          data-autofocus
          min="0"
          max="100"
          :value="Math.round(parts.saturation)"
          :disabled="disabled"
          :aria-label="words.saturation"
          :aria-valuetext="`${percent(parts.saturation, locale)}, ${name}`"
          @input="emit('move', { saturation: valueOf($event) })"
          @change="emit('end')"
        />
        <input
          :id="`${id}-brightness`"
          ref="brightness-input"
          type="range"
          form=""
          data-channel="brightness"
          min="0"
          max="100"
          :value="Math.round(parts.brightness)"
          :disabled="disabled"
          :aria-label="words.brightness"
          aria-orientation="vertical"
          :aria-valuetext="`${percent(parts.brightness, locale)}, ${name}`"
          @input="emit('move', { brightness: valueOf($event) })"
          @change="emit('end')"
        />
        <span data-slot="thumb" aria-hidden="true" />
      </div>
      <Slider
        :id="`${id}-hue`"
        data-slot="hue"
        orientation="vertical"
        :max="HUE_MAX"
        :value="Math.round(parts.hue)"
        :value-text="`${degrees(parts.hue, locale)}, ${nameOf(pureHue(parts.hue), words, locale)}`"
        :disabled="disabled"
        :aria-label="words.hue"
        @update:value="emit('move', { hue: $event })"
        @commit="emit('end')"
        @keydown="onTrackKeydown($event, 'hue')"
      />
      <Slider
        v-if="alpha"
        :id="`${id}-opacity`"
        data-slot="opacity"
        orientation="vertical"
        :value="Math.round(parts.opacity)"
        :value-text="`${percent(parts.opacity, locale)}, ${nameOf(opaque, words, locale)}`"
        :disabled="disabled"
        :aria-label="words.opacity"
        @update:value="emit('move', { opacity: $event })"
        @commit="emit('end')"
        @keydown="onTrackKeydown($event, 'opacity')"
      />
    </div>
    <template v-if="canPick && eyedropper">
      <button type="button" data-slot="eyedropper" :aria-label="words.eyedropper" :disabled="disabled" @click="onEyedropper">
        <slot name="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 22 1-1h3l9-9M3 21v-3l9-9m3-3 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" /></svg>
        </slot>
      </button>
      <span data-slot="status" role="status" :lang="locale">{{ announced }}</span>
    </template>
    <div v-if="swatches.length" data-slot="swatches" role="group" :aria-label="words.swatches">
      <button
        v-for="swatch in swatches"
        :key="swatch.value"
        type="button"
        data-slot="swatch"
        :aria-label="swatch.label"
        :aria-pressed="swatch.value.toLowerCase() === color.toLowerCase() ? 'true' : 'false'"
        :disabled="disabled"
        :style="{ '--color-picker--swatch': swatch.value }"
        @click="emit('pick', swatch.value)"
      />
    </div>
  </div>
</template>
```

```ts [color.ts]
// Text to a color and back, and a color in words. No library, no page and no framework, so it works anywhere.

/** A color as the panel moves it: its hue from 0 to 360, and the rest from 0 to 100. Hex can't say the hue of a gray. */
export interface ColorParts {
  hue: number;
  saturation: number;
  brightness: number;
  opacity: number;
}

/** The words that make up a color's name, and the two sentences they go in. */
export interface ColorWords {
  veryDark: string;
  dark: string;
  light: string;
  veryLight: string;
  grayish: string;
  pale: string;
  vibrant: string;
  white: string;
  gray: string;
  black: string;
  brown: string;
  pink: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  cyan: string;
  blue: string;
  purple: string;
  magenta: string;
}

export interface ColorNaming {
  /** How the words go together, like "{lightness} {chroma} {hue}". Another language can put them in another order. */
  name: string;
  /** A color that isn't opaque, like "{color}, {opacity} opacity". */
  translucent: string;
  words: ColorWords;
}

/** Red, green, blue and the opacity, from 0 to 1. */
type Rgba = [red: number, green: number, blue: number, alpha: number];
type Rgb = [red: number, green: number, blue: number];

const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));

/** Where the panel starts with no color: the purest red, so the first move already shows one. */
export const START: ColorParts = { hue: 0, saturation: 100, brightness: 100, opacity: 100 };

function toRgba({ hue, saturation, brightness, opacity }: ColorParts): Rgba {
  const strength = saturation / 100;
  const value = brightness / 100;
  const channel = (offset: number) => {
    const at = (offset + hue / 60) % 6;
    return value - value * strength * Math.max(0, Math.min(at, 4 - at, 1));
  };
  return [channel(5), channel(3), channel(1), opacity / 100];
}

/** The parts of a color. A gray has no hue and black has no saturation, so those stay as `last` had them. */
function toParts([red, green, blue, alpha]: Rgba, last: ColorParts): ColorParts {
  const max = Math.max(red, green, blue);
  const range = max - Math.min(red, green, blue);
  let { hue } = last;
  if (range > 0) {
    if (max === red) {
      hue = 60 * (((green - blue) / range + 6) % 6);
    } else if (max === green) {
      hue = 60 * ((blue - red) / range + 2);
    } else {
      hue = 60 * ((red - green) / range + 4);
    }
  }
  return { hue, saturation: max > 0 ? (range / max) * 100 : last.saturation, brightness: max * 100, opacity: alpha * 100 };
}

const byte = (value: number) =>
  Math.round(clamp(value) * 255)
    .toString(16)
    .padStart(2, "0");

/** `#rrggbb`, or `#rrggbbaa` when it isn't opaque. */
export function toHex(parts: ColorParts): string {
  const [red, green, blue, alpha] = toRgba(parts).map(byte);
  return `#${red}${green}${blue}${alpha === "ff" ? "" : alpha}`;
}

// OKLCH, with the matrices of CSS Color 4: https://www.w3.org/TR/css-color-4/#color-conversion-code
const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const fromLinear = (channel: number) => (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055);

type Oklab = [lightness: number, a: number, b: number];

function toOklab(color: Rgb): Oklab {
  const [red, green, blue] = color.map(toLinear) as Rgb;
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Outside 0 to 1 for a color sRGB can't hold. */
function fromOklab([lightness, a, b]: Oklab): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** A tenth of the least difference people see, as CSS Color 4 has it. Tools round the numbers people copy by less. */
const SLACK = 0.002;

/** The color with each channel cut to what sRGB holds, or nothing when that's another color. */
function cutToSrgb(color: Oklab): Rgb | undefined {
  const cut = fromOklab(color).map((channel) => clamp(channel)) as Rgb;
  const [lightness, a, b] = toOklab(cut);
  return Math.hypot(lightness - color[0], a - color[1], b - color[2]) <= SLACK ? cut : undefined;
}

/** More chroma than any color sRGB has. */
const MAX_CHROMA = 0.5;

/** The closest color sRGB holds: the same lightness and hue, with as much chroma as fits. */
function intoSrgb([lightness, a, b]: Oklab): Rgb {
  let closest: Rgb = [lightness, lightness, lightness];
  let low = 0;
  let high = 1;
  for (let tries = 0; tries < 24; tries += 1) {
    const share = (low + high) / 2;
    const cut = cutToSrgb([lightness, a * share, b * share]);
    if (cut) {
      closest = cut;
      low = share;
    } else {
      high = share;
    }
  }
  return closest;
}

export interface ReadColor {
  parts: ColorParts;
  /** sRGB can't hold it, so `parts` are the closest color that it can. */
  isWide: boolean;
}

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/;
const NUMBER = String.raw`([+-]?(?:\d+(?:\.\d*)?|\.\d+))`;
const GAP = " ?[ ,] ?";
const CALL = new RegExp(`^(rgb|hsl|oklch)a? ?\\( ?${NUMBER}(%|deg)?${GAP}${NUMBER}(%?)${GAP}${NUMBER}(%|deg)?(?: ?[,/] ?${NUMBER}(%?))? ?\\)$`);

/** The color some text says: hex, `rgb()`, `hsl()` or `oklch()`, with commas or spaces. Nothing when it says none. */
export function readColor(text: string, last: ColorParts = START): ReadColor | undefined {
  // A copied color can bring characters nobody sees, like a zero-width space or a direction mark.
  // Spaces are made single first, so a long paste can't slow the match down.
  const typed = text.normalize("NFKC").replaceAll(/\p{Cf}/gu, "").replaceAll(/\s+/g, " ").trim().toLowerCase().replace(/ ?;$/, "");
  const digits = HEX.exec(typed)?.[1];
  if (digits) {
    const full = digits.length < 6 ? digits.replaceAll(/./g, "$&$&") : digits;
    const channel = (at: number) => Number.parseInt(full.slice(at, at + 2) || "ff", 16) / 255;
    return { parts: toParts([channel(0), channel(2), channel(4), channel(6)], last), isWide: false };
  }

  const call = CALL.exec(typed);
  if (!call) {
    return undefined;
  }
  const [, kind, one, oneUnit, two, twoUnit, three, threeUnit, four = "1", fourUnit] = call;
  const [first, second, third, fourth] = [Number(one), Number(two), Number(three), Number(four)] as const;
  if (![first, second, third, fourth].every(Number.isFinite)) {
    return undefined;
  }
  const alpha = clamp(fourUnit ? fourth / 100 : fourth);

  if (kind === "rgb") {
    if (oneUnit === "deg" || threeUnit === "deg") {
      return undefined;
    }
    const channel = (value: number, unit?: string) => clamp(value / (unit ? 100 : 255));
    return {
      parts: toParts([channel(first, oneUnit), channel(second, twoUnit), channel(third, threeUnit), alpha], last),
      isWide: false,
    };
  }
  if (kind === "hsl") {
    if (oneUnit === "%" || threeUnit === "deg") {
      return undefined;
    }
    const lightness = clamp(third / 100);
    const brightness = lightness + clamp(second / 100) * Math.min(lightness, 1 - lightness);
    // It says its own hue, a gray's too.
    const parts = {
      hue: ((first % 360) + 360) % 360,
      saturation: brightness ? 200 * (1 - lightness / brightness) : last.saturation,
      brightness: brightness * 100,
      opacity: alpha * 100,
    };
    return { parts, isWide: false };
  }
  if (oneUnit === "deg" || threeUnit === "%") {
    return undefined;
  }
  const lightness = clamp(oneUnit ? first / 100 : first);
  // `100%` of the chroma is 0.4, as in CSS.
  const chroma = clamp(twoUnit ? (second * 0.4) / 100 : second, MAX_CHROMA);
  const angle = (third * Math.PI) / 180;
  const asked: Oklab = [lightness, chroma * Math.cos(angle), chroma * Math.sin(angle)];
  const cut = cutToSrgb(asked);
  const [red, green, blue] = (cut ?? intoSrgb(asked)).map(
    // The nearest byte, so a gray is a gray, with no hue left over from the sums.
    (channel) => Math.round(channel * 255) / 255,
  ) as Rgb;
  return { parts: toParts([red, green, blue, alpha], last), isWide: !cut };
}

/** Where each hue starts, in degrees of OKLCH. */
const HUES: Array<[from: number, word: keyof ColorWords]> = [
  [0, "pink"],
  [15, "red"],
  [48, "orange"],
  [94, "yellow"],
  [135, "green"],
  [175, "cyan"],
  [230, "blue"],
  [290, "purple"],
  [320, "magenta"],
  [349, "pink"],
];

function lightnessWord(lightness: number): keyof ColorWords | undefined {
  if (lightness < 0.3) {
    return "veryDark";
  }
  if (lightness < 0.5) {
    return "dark";
  }
  if (lightness >= 0.85) {
    return "veryLight";
  }
  return lightness >= 0.7 ? "light" : undefined;
}

function chromaWord(chroma: number, lightness: number): keyof ColorWords | undefined {
  if (chroma < 0.1) {
    return lightness >= 0.7 ? "pale" : "grayish";
  }
  return chroma >= 0.15 ? "vibrant" : undefined;
}

type NameParts = Partial<Record<"lightness" | "chroma" | "hue", keyof ColorWords>>;

/** The words for a color. The limits follow React Aria's: https://react-aria.adobe.com/blog/accessible-color-descriptions */
function wordsFor(parts: ColorParts): NameParts {
  const [red, green, blue] = toRgba(parts);
  const [lightness, a, b] = toOklab([red, green, blue]);
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  if (chroma < 0.01) {
    if (lightness > 0.995) {
      return { hue: "white" };
    }
    return lightness < 0.05 ? { hue: "black" } : { hue: "gray", lightness: lightnessWord(lightness) };
  }
  const word = HUES.findLast(([from]) => hue >= from)?.[1] ?? "pink";
  if (word === "orange") {
    // A dark orange is what people call brown, and orange itself is lighter than the other hues.
    return lightness < 0.68
      ? { hue: "brown", lightness: lightnessWord(lightness), chroma: chromaWord(chroma, lightness) }
      : { hue: "orange", lightness: lightnessWord(lightness - 0.13), chroma: chromaWord(chroma, lightness) };
  }
  return { hue: word, lightness: lightnessWord(lightness), chroma: chromaWord(chroma, lightness) };
}

export const percent = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "percent" }).format(Math.round(value) / 100);
export const degrees = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "unit", unit: "degree", unitDisplay: "narrow" }).format(Math.round(value));

/** A color in a few plain words, like "dark vibrant blue", or "vibrant blue, 50% opacity". */
export function nameOf(parts: ColorParts, naming: ColorNaming, locale: string): string {
  const words = wordsFor(parts);
  const word = (which: keyof NameParts) => {
    const key = words[which];
    return key ? naming.words[key] : "";
  };
  const name = naming.name
    .replace("{lightness}", () => word("lightness"))
    .replace("{chroma}", () => word("chroma"))
    .replace("{hue}", () => word("hue"))
    .replaceAll(/\s+/g, " ")
    .trim();
  if (byte(parts.opacity / 100) === "ff") {
    return name;
  }
  // It isn't opaque, so it never says 100%.
  const opacity = percent(Math.min(parts.opacity, 99), locale);
  return naming.translucent.replace("{color}", () => name).replace("{opacity}", () => opacity);
}

/** The purest color of a hue, for the hue's own words. */
export const pureHue = (hue: number): ColorParts => ({ ...START, hue });
```

```ts [early.ts]
/**
 * What's in the server's field as the component starts, before the framework takes the markup over.
 * People may have entered a color while the script loaded, or the browser may have put one back as
 * they returned to the page.
 *
 * Read it during setup. Once the component has mounted it's too late, since Vue and some other
 * frameworks write the first value over it. There's nothing to read on the server, or for a component
 * that wasn't in the server's markup, whose field is a plain text input with no `pattern`.
 */
export function earlyColor(id: string): string | undefined {
  const fields = globalThis.document?.querySelectorAll<HTMLInputElement>(
    'input[data-slot="control"]:is([type="color"], [pattern]):enabled:not([readonly])',
  );
  return [...(fields ?? [])].find((field) => field.id === id)?.value;
}
```

```css [color-picker.css]
/* What the Color Picker draws. The root sets every variable, so one class on it restyles the field,
   the panel and the line. The popup is a Popover and the tracks are Sliders, which have their own.

   The same layer order as Tailwind CSS. These styles go in `components`, so they win over the
   resets in `base`, and give way to utilities and to any style outside a layer, like a class of
   yours that sets the variables. */
@layer theme, base, components, utilities;

@layer components {
  .color-picker-field {
    /* Set per size. The field's are the Input's, so the two line up in a form. */
    --color-picker--height: 2.25rem;
    --color-picker--padding: 0.75rem;
    --color-picker--font-size: 0.875rem;
    --color-picker--icon--size: 1rem;
    --color-picker--radius: 0.5rem;
    --color-picker--square--width: 12rem;
    --color-picker--square--height: 10rem;
    --color-picker--square--radius: 0.375rem;
    --color-picker--track--size: 0.75rem;
    --color-picker--thumb--size: 1rem;
    --color-picker--swatch--size: 1.5rem;
    --color-picker--gap: 0.75rem;
    /* The text color at 55%, which has 3:1 against the page, so the edges show whatever color is inside. */
    --color-picker--border-color: color-mix(in srgb, var(--color--neutral-text) 55%, transparent);
    --color-picker--border-width: 1px;
    --color-picker--toggle--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    /* The text color at 70%, which has 4.5:1 against the page. */
    --color-picker--icon--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --color-picker--message--color: color-mix(in srgb, var(--color--neutral-text) 70%, transparent);
    --color-picker--message--font-size: 0.8125rem;
    --color-picker--message--gap: 0.375rem;
    /* What shows through a color that isn't opaque. */
    --color-picker--checkerboard: repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 0.5rem 0.5rem;
    /* One of the two has 4.58:1 or more on any color. White alone is lost on white, and black on black. */
    --color-picker--ring: 0 0 0 2px #fff, 0 0 0 4px #000;
    --color-picker--ring--focus: 0 0 0 2px #fff, 0 0 0 4px #000, 0 0 0 6px #fff, 0 0 0 8px #000;
    /* What a finger or a mouse can press on a track, however thin it looks. */
    --color-picker--target--size: 1.5rem;

    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--color--neutral-text);
    font-size: var(--color-picker--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .color-picker-field[data-size="xs"] {
    --color-picker--height: 1.5rem;
    --color-picker--padding: 0.5rem;
    --color-picker--font-size: 0.75rem;
    --color-picker--icon--size: 0.875rem;
    --color-picker--radius: 0.375rem;
    --color-picker--square--width: 8rem;
    --color-picker--square--height: 7rem;
    --color-picker--track--size: 0.5rem;
    --color-picker--thumb--size: 0.75rem;
    --color-picker--message--font-size: 0.75rem;
  }
  .color-picker-field[data-size="sm"] {
    --color-picker--height: 2rem;
    --color-picker--padding: 0.625rem;
    --color-picker--radius: 0.375rem;
    --color-picker--square--width: 10rem;
    --color-picker--square--height: 8rem;
    --color-picker--track--size: 0.625rem;
    --color-picker--thumb--size: 0.875rem;
  }
  .color-picker-field[data-size="lg"] {
    --color-picker--height: 2.5rem;
    --color-picker--padding: 0.875rem;
    --color-picker--font-size: 1rem;
    --color-picker--icon--size: 1.25rem;
    --color-picker--square--width: 14rem;
    --color-picker--square--height: 12rem;
    --color-picker--swatch--size: 1.75rem;
    --color-picker--message--font-size: 0.875rem;
  }
  .color-picker-field[data-size="xl"] {
    --color-picker--height: 3rem;
    --color-picker--padding: 1rem;
    --color-picker--font-size: 1rem;
    --color-picker--icon--size: 1.25rem;
    --color-picker--radius: 0.75rem;
    --color-picker--square--width: 16rem;
    --color-picker--square--height: 14rem;
    --color-picker--track--size: 1rem;
    --color-picker--swatch--size: 2rem;
    --color-picker--message--font-size: 0.875rem;
  }

  /* The field. `::after` draws the one border around the button and the text, over them, so it takes
     no room and each target keeps the full height. */
  .color-picker-field > [data-slot="field"] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    /* A minimum rather than a height, so the field grows with larger text. */
    grid-template-rows: minmax(var(--color-picker--height), auto);
  }
  .color-picker-field > [data-slot="field"]::after {
    content: "";
    grid-area: 1 / 1 / -1 / -1;
    border: var(--color-picker--border-width) solid var(--color-picker--border-color);
    border-radius: var(--color-picker--radius);
    pointer-events: none;
  }
  .color-picker-field > [data-slot="field"] > [data-slot="control"] {
    grid-row: 1;
    grid-column: 2;
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    block-size: auto;
    margin: 0;
    padding: 0 var(--color-picker--padding);
    border: 0;
    border-radius: var(--color-picker--radius);
    appearance: none;
    background-color: transparent;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: start;
    /* A hex reads from the left in every language, or its # would end up last. */
    unicode-bidi: plaintext;
  }
  .color-picker-field > [data-slot="field"] > [data-slot="control"]:dir(rtl) {
    text-align: right;
  }
  /* Beside the button, the text needs less room. */
  .color-picker-field > [data-slot="field"] > :is([data-slot="toggle"], [data-slot="preview"]) + [data-slot="control"] {
    padding-inline-start: 0.25rem;
  }
  /* The browser's own color field, before the script, is as tall as the text field that takes its place. */
  .color-picker-field > [data-slot="field"] > [data-slot="control"][type="color"] {
    grid-column: 1 / -1;
    padding: 0.25rem;
    cursor: pointer;
  }
  .color-picker-field > [data-slot="field"] > [data-slot="control"]::-webkit-color-swatch-wrapper {
    padding: 0;
  }
  .color-picker-field > [data-slot="field"] > [data-slot="control"]::-webkit-color-swatch {
    border: 1px solid var(--color-picker--border-color);
    border-radius: calc(var(--color-picker--radius) - 0.125rem);
  }

  /* The button and the preview: the color, in a frame, as wide as the field is tall. */
  .color-picker-field > [data-slot="field"] > :is([data-slot="toggle"], [data-slot="preview"]) {
    position: relative;
    grid-row: 1;
    grid-column: 1;
    display: grid;
    box-sizing: border-box;
    inline-size: var(--color-picker--height);
    margin: 0;
    padding: 0.25rem;
    border: 0;
    border-radius: var(--color-picker--radius);
    background: transparent;
    color: inherit;
  }
  .color-picker-field > [data-slot="field"] > [data-slot="toggle"] {
    cursor: pointer;
    touch-action: manipulation;
  }
  /* The color over its checkerboard, with an edge that shows whatever the color is. */
  .color-picker-field > [data-slot="field"] > :is([data-slot="toggle"], [data-slot="preview"])::before,
  .color-picker-field [data-slot="swatch"]::before {
    content: "";
    box-sizing: border-box;
    border: 1px solid var(--color-picker--border-color);
    border-radius: calc(var(--color-picker--radius) - 0.125rem);
    background:
      linear-gradient(var(--color-picker--swatch), var(--color-picker--swatch)),
      var(--color-picker--checkerboard);
    /* The colors are what people are here to see, so they stay in forced colors. */
    forced-color-adjust: none;
  }

  /* The panel. */
  .color-picker-field [data-slot="panel"] {
    display: grid;
    /* The square gives way first on a narrow screen. */
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    gap: var(--color-picker--gap);
  }
  /* In the page, it has an edge, and room for a thumb at its corners. */
  .color-picker-field > [data-slot="panel"] {
    box-sizing: border-box;
    inline-size: fit-content;
    max-inline-size: 100%;
    margin-block-start: 0.5rem;
    padding: 1rem;
    border: 1px solid var(--color-picker--border-color);
    border-radius: var(--color-picker--radius);
  }
  .color-picker-field [data-slot="surfaces"] {
    display: flex;
    gap: var(--color-picker--gap);
    max-inline-size: 100%;
    block-size: var(--color-picker--square--height);
  }
  .color-picker-field [data-slot="square"] {
    position: relative;
    flex: 0 1 var(--color-picker--square--width);
    inline-size: var(--color-picker--square--width);
    min-inline-size: 0;
    border-radius: var(--color-picker--square--radius);
    background:
      linear-gradient(to top, #000, transparent),
      linear-gradient(to right, #fff, transparent),
      hsl(var(--color-picker--hue) 100% 50%);
    cursor: crosshair;
    forced-color-adjust: none;
    /* A drag on the square moves the thumb both ways, so it never scrolls the page. */
    touch-action: none;
    user-select: none;
  }
  /* The two sliders cover the square, where a touch screen reader finds them, and the square takes the presses. */
  .color-picker-field [data-slot="square"] > input {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  /* `left` and `top`, since the picture doesn't mirror. */
  .color-picker-field [data-slot="square"] > [data-slot="thumb"] {
    position: absolute;
    left: var(--color-picker--x);
    top: var(--color-picker--y);
    inline-size: var(--color-picker--thumb--size);
    block-size: var(--color-picker--thumb--size);
    border-radius: 999px;
    translate: -50% -50%;
    background-color: var(--color-picker--color);
    box-shadow: var(--color-picker--ring);
    forced-color-adjust: none;
    pointer-events: none;
  }
  .color-picker-field [data-slot="square"]:has(> input:focus-visible) > [data-slot="thumb"] {
    box-shadow: var(--color-picker--ring--focus);
  }

  /* The tracks are Sliders with a gradient, and the two rings on their thumbs. */
  .color-picker-field [data-slot="panel"] .slider {
    --slider--track--size: var(--color-picker--track--size);
    --slider--thumb--size: var(--color-picker--thumb--size);
    /* The same with a finger. Two tracks of 44px would leave no room for the square on a phone. */
    --slider--target--min-size: var(--color-picker--target--size);
    /* Where the middle of the thumb is at each end of the track. */
    --color-picker--track--end: calc(var(--slider--target--size) / 2);
    --color-picker--track--sixth: calc((100% - var(--slider--target--size)) / 6);

    flex: none;
    min-block-size: 0;
  }
  .color-picker-field [data-slot="panel"] .slider > [data-slot="track"] {
    forced-color-adjust: none;
    outline: 0;
  }
  .color-picker-field [data-slot="panel"] .slider [data-slot="fill"] {
    display: none;
  }
  .color-picker-field [data-slot="hue"].slider > [data-slot="track"] {
    background: linear-gradient(
      to bottom,
      #f00 var(--color-picker--track--end),
      #ff0 calc(var(--color-picker--track--end) + var(--color-picker--track--sixth)),
      #0f0 calc(var(--color-picker--track--end) + 2 * var(--color-picker--track--sixth)),
      #0ff calc(var(--color-picker--track--end) + 3 * var(--color-picker--track--sixth)),
      #00f calc(var(--color-picker--track--end) + 4 * var(--color-picker--track--sixth)),
      #f0f calc(var(--color-picker--track--end) + 5 * var(--color-picker--track--sixth)),
      #f00 calc(100% - var(--color-picker--track--end))
    );
  }
  .color-picker-field [data-slot="opacity"].slider > [data-slot="track"] {
    background:
      linear-gradient(
        to top,
        transparent var(--color-picker--track--end),
        var(--color-picker--color) calc(100% - var(--color-picker--track--end))
      ),
      var(--color-picker--checkerboard);
  }
  /* The hue runs down from 0 at the top. A vertical Slider runs up. */
  .color-picker-field [data-slot="hue"].slider[data-orientation="vertical"] > [data-slot="control"] {
    direction: ltr;
  }
  .color-picker-field [data-slot="hue"].slider[data-orientation="vertical"] > [data-slot="thumb"] {
    align-self: start;
    inset-block-start: calc(
      var(--slider--thumb--share) * (100% - var(--slider--target--size)) + (var(--slider--target--size) - var(--slider--thumb--size)) / 2
    );
    inset-block-end: auto;
  }
  .color-picker-field [data-slot="hue"].slider {
    --slider--thumb--background: hsl(var(--color-picker--hue) 100% 50%);
  }
  .color-picker-field [data-slot="opacity"].slider {
    --slider--thumb--background: var(--color-picker--color);
  }
  .color-picker-field [data-slot="panel"] .slider > [data-slot="control"] ~ [data-slot="thumb"] {
    background-color: var(--slider--thumb--background);
    forced-color-adjust: none;
  }
  /* On a part of their own, since the Slider draws a halo with the thumb's own shadow. */
  .color-picker-field [data-slot="panel"] .slider > [data-slot="thumb"]::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: var(--color-picker--ring);
  }
  .color-picker-field [data-slot="panel"] .slider > [data-slot="control"]:focus-visible ~ [data-slot="thumb"]::before {
    box-shadow: var(--color-picker--ring--focus);
  }
  .color-picker-field [data-slot="panel"] [data-slot].slider > [data-slot="control"]:focus-visible ~ [data-slot="thumb"] {
    outline: 0;
  }

  .color-picker-field [data-slot="eyedropper"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-inline-size: max(1.5rem, var(--color-picker--height));
    min-block-size: max(1.5rem, var(--color-picker--height));
    margin: 0;
    padding: 0;
    border: 1px solid var(--color-picker--border-color);
    border-radius: var(--color-picker--radius);
    background: transparent;
    color: var(--color-picker--icon--color);
    cursor: pointer;
    touch-action: manipulation;
  }
  .color-picker-field [data-slot="eyedropper"] > svg {
    flex: none;
    inline-size: var(--color-picker--icon--size);
    block-size: var(--color-picker--icon--size);
  }
  /* Only for screen readers, once a color is picked from the screen. */
  .color-picker-field [data-slot="status"] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* The swatches. Each button is the target, and draws a smaller color inside. */
  .color-picker-field [data-slot="swatches"] {
    display: flex;
    flex-wrap: wrap;
    /* As wide as the square and the tracks at most, so a long set wraps under them. */
    contain: inline-size;
    justify-self: stretch;
    margin: -0.125rem;
  }
  .color-picker-field [data-slot="swatch"] {
    display: grid;
    box-sizing: border-box;
    inline-size: calc(var(--color-picker--swatch--size) + 0.25rem);
    block-size: calc(var(--color-picker--swatch--size) + 0.25rem);
    margin: 0;
    padding: 0.125rem;
    border: 0;
    border-radius: var(--color-picker--radius);
    background: transparent;
    cursor: pointer;
    touch-action: manipulation;
  }

  /* The line. It keeps its height while it's empty, so nothing moves as the script starts. */
  .color-picker-field > [data-slot="message"] {
    min-block-size: 1.5em;
    margin: var(--color-picker--message--gap) 0 0;
    color: var(--color-picker--message--color);
    font-size: var(--color-picker--message--font-size);
    line-height: 1.5;
    overflow-wrap: break-word;
  }

  /* The popup is as wide as its panel, and never wider than the screen. Its body goes out to the
     popup's edge, so it doesn't cut off a thumb at a corner of the square. */
  .color-picker-field > [data-slot="field"] > .popover {
    --popover--gap: 1rem;

    width: max-content;
    max-width: calc(100vw - 2rem);
  }
  .color-picker-field > [data-slot="field"] > .popover > [data-slot="body"] {
    margin: calc(-1 * var(--popover--gap)) calc(-1 * var(--popover--padding)) calc(-1 * var(--popover--padding));
    padding: var(--popover--gap) var(--popover--padding) var(--popover--padding);
  }

  /* States. Each reads the attribute that exposes it, so what people see and what assistive
     technologies report can't drift apart. */
  @media (hover: hover) {
    .color-picker-field > [data-slot="field"]:where(:not(:has(> [data-slot="control"]:is(:disabled, [readonly])))):hover::after {
      border-color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    }
    .color-picker-field :is([data-slot="toggle"], [data-slot="eyedropper"], [data-slot="swatch"]):enabled:hover {
      background-color: var(--color-picker--toggle--hover--background);
    }
  }
  .color-picker-field > [data-slot="field"] > :is([data-slot="control"], [data-slot="toggle"]):focus-visible,
  .color-picker-field :is([data-slot="eyedropper"], [data-slot="swatch"]):focus-visible {
    z-index: 1;
    outline: 2px solid var(--color--focus);
    outline-offset: 1px;
  }
  /* A frame around the picked one, with a gap, so it isn't told by a color alone. */
  .color-picker-field [data-slot="swatch"][aria-pressed="true"] {
    box-shadow: inset 0 0 0 2px var(--color--neutral-text);
    padding: 0.25rem;
  }
  .color-picker-field > [data-slot="field"]:has(> [data-slot="control"][readonly])::after {
    /* Dashed, so it reads as something you can't change, while the color keeps its contrast. */
    border-style: dashed;
  }
  /* A thicker border, drawn over the text, so the field doesn't grow. */
  .color-picker-field > [data-slot="field"]:has(> [data-slot="control"][aria-invalid="true"])::after {
    border: 2px solid var(--color--error-text);
  }
  .color-picker-field > [data-slot="message"][data-error] {
    color: var(--color--error-text);
  }
  .color-picker-field > [data-slot="field"]:has(> [data-slot="control"]:disabled),
  .color-picker-field > [data-slot="field"]:has(> [data-slot="control"]:disabled) ~ [data-slot="panel"] {
    opacity: 0.5;
  }
  .color-picker-field [data-slot="panel"] .slider:has(> [data-slot="control"]:disabled) {
    opacity: 1;
  }
  .color-picker-field :disabled,
  .color-picker-field [data-slot="square"]:has(> :disabled) {
    cursor: not-allowed;
  }

  /* On touch screens, the text is at least 16px, or Safari on iOS zooms in when an input gets focus,
     and each button is 44px or reaches past itself to it. */
  @media (any-pointer: coarse) {
    .color-picker-field > [data-slot="field"] > [data-slot="control"] {
      font-size: max(var(--color-picker--font-size), 1rem);
    }
    /* It reaches out of the field, and never over the text beside it. */
    .color-picker-field > [data-slot="field"] > [data-slot="toggle"]::after {
      content: "";
      position: absolute;
      inset-block: min(0px, (var(--color-picker--height) - 2.75rem) / 2);
      inset-inline: min(0px, var(--color-picker--height) - 2.75rem) 0;
    }
    .color-picker-field [data-slot="eyedropper"] {
      min-inline-size: 2.75rem;
      min-block-size: 2.75rem;
    }
    .color-picker-field [data-slot="swatch"] {
      inline-size: 2.75rem;
      block-size: 2.75rem;
    }
  }

  /* With more contrast, the edges, the icon and the line are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .color-picker-field {
      --color-picker--border-color: var(--color--neutral-text);
      --color-picker--icon--color: var(--color--neutral-text);
      --color-picker--message--color: var(--color--neutral-text);
    }
  }

  /* Forced colors mode swaps in the system's colors, so the states that rest on one name theirs. */
  @media (forced-colors: active) {
    .color-picker-field :is([data-slot="control"], [data-slot="toggle"], [data-slot="eyedropper"], [data-slot="swatch"]):focus-visible {
      outline-color: Highlight;
    }
    .color-picker-field > [data-slot="field"] > :is([data-slot="toggle"], [data-slot="preview"])::before,
    .color-picker-field [data-slot="swatch"]::before {
      border-color: CanvasText;
    }
    /* Shadows are dropped, so the picked one gets a border. */
    .color-picker-field [data-slot="swatch"][aria-pressed="true"] {
      border: 2px solid Highlight;
      padding: 0.125rem;
    }
    .color-picker-field > [data-slot="field"]:has(> [data-slot="control"]:disabled) {
      opacity: 1;
      color: GrayText;
    }
    .color-picker-field > [data-slot="field"]:has(> [data-slot="control"]:disabled)::after {
      border-color: GrayText;
    }
  }
}
```

```ts [ColorPicker.test.ts]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import { readColor, toHex } from "./color";
import ColorPicker from "./ColorPicker.vue";

// jsdom has no Popover API, so these stand in for what the Popover needs, as its own tests do:
// showing and hiding, with `beforetoggle` at once and `toggle` a task later, and a `popovertarget`
// button.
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
  // Nor does it capture a pointer.
  HTMLElement.prototype.setPointerCapture = () => {};
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  shown.clear();
  document.body.innerHTML = "";
  Reflect.deleteProperty(window, "EyeDropper");
  vi.restoreAllMocks();
});

const NAME = "Brand color";
const BLUE = "#3b82f6";
type Props = Record<string, unknown>;

/** A Color Picker with its label, in a form. */
const form = (props: Props = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "color" }, NAME),
    h(ColorPicker, { id: "color", name: "color", ...props }),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the value, and whose props a test can change. */
async function setup(given: Props = {}, first = "") {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const commits = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: string) => {
        changes(next);
        value.value = next;
      },
      onCommit: commits,
    });
  const page = render({ render: app });
  // The browser's own field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, commits, user: userEvent.setup(), app, ...page };
}

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: NAME });
const native = () => document.getElementById("color") as HTMLInputElement;
const line = () => document.getElementById("color-message")!;
const button = () => document.querySelector<HTMLButtonElement>('[data-slot="toggle"]')!;
const popup = () => document.querySelector<HTMLElement>(".popover")!;
const slider = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name });
const said = (name: string) => slider(name).getAttribute("aria-valuetext");
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).getAll("color");

/** The square, 100px wide and high, so a point on it is a percentage. */
function square() {
  const group = screen.getByRole("group", { name: "Saturation and brightness" });
  group.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
  return group;
}
const at = (clientX: number, clientY: number, pointerId = 1) => ({ clientX, clientY, pointerId, button: 0 });
async function press(clientX: number, clientY: number) {
  await fireEvent.pointerDown(square(), at(clientX, clientY));
  await fireEvent.pointerUp(square(), at(clientX, clientY));
}

type User = ReturnType<typeof userEvent.setup>;
/** Opens the panel and waits for focus to move in. */
async function openIt(user: User) {
  await user.click(button());
  await waitFor(() => expect(popup()).toContainElement(document.activeElement as HTMLElement));
}
/** Types a color in place of the one there, and leaves the field. */
async function enter(user: User, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text.replaceAll(/[[{]/g, "$&$&"));
  }
  await user.tab();
}
/** The first color comes back a task after the reset, and the tracks' own a task after that. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
/** Gives the browser an eyedropper, which jsdom doesn't have. */
function giveEyedropper(open: () => Promise<{ sRGBHex: string }>) {
  Object.defineProperty(window, "EyeDropper", {
    configurable: true,
    value: class {
      open = open;
    },
  });
}

const SWATCHES = [
  { value: "#16a34a", label: "Leaf" },
  { value: BLUE, label: "Sky" },
];
/** Read from the disk, since Vitest leaves an imported stylesheet empty. */
const styles = readFileSync(join(import.meta.dirname, "color-picker.css"), "utf8");
/** What a rule of the stylesheet sets, by the exact selector. */
const rule = (selector: string) => styles.split(`${selector} {`)[1]?.split("}")[0] ?? "";

describe("ColorPicker", () => {
  describe("typing", () => {
    it("color-picker/typing-works: takes a typed color, with no need for the panel", async () => {
      const { user, value } = await setup();
      await enter(user, "#16a34a");
      expect(value.value).toBe("#16a34a");
      expect(input()).toHaveValue("#16a34a");
      expect(popup()).toHaveAttribute("data-state", "closed");
    });

    it.each([
      BLUE,
      "3B82F6",
      "  #3b82f6;",
      "rgb(59, 130, 246)",
      "rgb(59 130 246)",
      "rgba(59,130,246,1)",
      "rgb(59 130 246 / 100%)",
      "RGB(23.1% 51% 96.5%)",
      "hsl(217.2, 91.2%, 59.8%)",
      "hsl(217.2deg 91.2% 59.8%)",
      "hsl(-142.8 91.2 59.8)",
      "oklch(62.3% 0.188 259.8)",
      "oklch(0.623 0.188 259.8deg)",
      "oklch(62.3% 47% 259.8)",
    ])("color-picker/formats: reads %s, typed or pasted", async (text) => {
      const { user, value } = await setup();
      await enter(user, text);
      expect(value.value).toBe(BLUE);
      await enter(user, "");
      expect(value.value).toBe("");
      await user.click(input());
      await user.paste(text);
      await user.tab();
      expect(value.value).toBe(BLUE);
      expect(input()).toHaveValue(BLUE);
      expect(line()).toHaveTextContent(/^vibrant blue$/);
    });

    it("color-picker/formats: reads short hex, a gray and an opacity", () => {
      const hex = (text: string) => toHex(readColor(text)!.parts);
      expect(hex("#0af")).toBe("#00aaff");
      expect(hex("0AF8")).toBe("#00aaff88");
      expect(hex("hsl(0 0% 50%)")).toBe("#808080");
      expect(hex("rgb(59 130 246 / 50%)")).toBe("#3b82f680");
      expect(hex("oklch(100% 0 0 / .5)")).toBe("#ffffff80");
      expect(hex("rgb(300, -20, 0)")).toBe("#ff0000");
    });

    it.each(["blue", "#12", "#12345", "#gggggg", "rgb(1, 2)", "rgb(1 2 3 4 5)", "hsl(50% 1% 1%)", "rgb(1e3 0 0)", "lab(50% 0 0)", "#".repeat(9999)])(
      "color-picker/formats: %s isn't a color",
      (text) => {
        expect(readColor(text)).toBeUndefined();
      },
    );

    it("color-picker/shows-example: an empty field shows one under it, and never as a placeholder", async () => {
      await setup();
      expect(line()).toHaveTextContent("For example, #3b82f6");
      expect(input()).not.toHaveAttribute("placeholder");
    });

    it("color-picker/formats: leaves out the characters nobody sees, which come along with a copied color", async () => {
      const { user, value } = await setup();
      await user.click(input());
      await user.paste("\u200E#3b82\u200Bf6\u2060");
      await user.tab();
      expect(value.value).toBe(BLUE);
      expect(input()).toHaveValue(BLUE);
    });

    it("color-picker/keeps-last-color: text that isn't a color stays, and so does the value", async () => {
      const { user, value, changes } = await setup({}, BLUE);
      await enter(user, "#12");
      expect(input()).toHaveValue("#12");
      expect(value.value).toBe(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/error-text: says what's wrong, with an example that works", async () => {
      const { user } = await setup();
      await enter(user, "blue-ish");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      await enter(user, "#3b82f6");
      expect(line()).toHaveTextContent("vibrant blue");
    });

    it("color-picker/error-look: an error is in words, on the line under the field", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(line()).toHaveAttribute("data-error");
      expect(line()).not.toBeEmptyDOMElement();
    });

    it("color-picker/validate-late: waits for people to leave the field or press Enter", async () => {
      const { user } = await setup();
      await user.type(input(), "#3b82f");
      expect(line()).not.toHaveAttribute("data-error");
      await user.keyboard("{Enter}");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      // An error that's there goes on the key that puts it right, and not before.
      await user.keyboard("{Backspace}");
      expect(line()).toHaveAttribute("data-error");
      await user.keyboard("f6");
      expect(line()).not.toHaveAttribute("data-error");
    });

    it("color-picker/says-closest: a color outside sRGB becomes the closest one, and the line says so", async () => {
      const { user, value } = await setup();
      await enter(user, "oklch(70% 0.4 150)");
      expect(value.value).toMatch(/^#[\da-f]{6}$/);
      expect(input()).toHaveValue(value.value);
      expect(line()).toHaveTextContent("The closest color a screen can show everywhere: light vibrant green");
      expect(input()).toBeValid();
      await enter(user, BLUE);
      expect(line()).toHaveTextContent(/^vibrant blue$/);
    });

    it.each([
      ["oklch(36.9% 0.256 264.1)", "#0000c3"],
      ["oklch(62.8% 0.258 29.2)", "#ff0000"],
      ["oklch(100% 0 0)", "#ffffff"],
    ])("color-picker/says-closest: %s is only rounded, so it's a color inside sRGB", (text, color) => {
      const read = readColor(text)!;
      expect(read.isWide).toBe(false);
      const channels = (hex: string) => [1, 3, 5].map((from) => Number.parseInt(hex.slice(from, from + 2), 16));
      const wanted = channels(color);
      for (const [index, channel] of channels(toHex(read.parts)).entries()) {
        expect(Math.abs(channel - wanted[index]!)).toBeLessThanOrEqual(2);
      }
    });

    it("color-picker/refuses-lost-opacity: a color with opacity is an error without alpha", async () => {
      const { user, value, props } = await setup({}, BLUE);
      await enter(user, "#16a34a80");
      expect(value.value).toBe(BLUE);
      expect(line()).toHaveTextContent("Enter a color with no opacity, like #3b82f6");
      props.alpha = true;
      await enter(user, "#16a34a80");
      expect(value.value).toBe("#16a34a80");
    });
  });

  describe("words", () => {
    it.each([
      ["#ffffff", "white"],
      ["#000000", "black"],
      ["#808080", "gray"],
      ["#ff0000", "vibrant red"],
      ["#8b4513", "dark brown"],
      ["#ffd6e0", "very light pale pink"],
      ["#1e3a8a", "dark blue"],
    ])("color-picker/in-words: %s is %s", async (color, words) => {
      await setup({}, color);
      expect(line()).toHaveTextContent(words);
    });

    it("color-picker/in-words: follows the color, and says its opacity", async () => {
      const { value } = await setup({ alpha: true }, BLUE);
      value.value = "#ff000080";
      await nextTick();
      expect(line()).toHaveTextContent("vibrant red, 50% opacity");
      // It isn't opaque, so it never says so.
      value.value = "#ff0000fe";
      await nextTick();
      expect(line()).toHaveTextContent("vibrant red, 99% opacity");
    });

    it("color-picker/language: the words and the numbers are in the page's language", async () => {
      await setup(
        {
          inline: true,
          locale: "de-DE",
          labels: { saturation: "Sättigung", hue: "Farbton", name: "{lightness} {chroma} {hue}", words: { vibrant: "kräftiges", blue: "Blau" } },
        },
        BLUE,
      );
      expect(line()).toHaveTextContent("kräftiges Blau");
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(said("Sättigung")).toBe("76\u00a0%, kräftiges Blau");
      expect(said("Farbton")).toBe("217°, kräftiges Blau");
    });
  });

  describe("the square and the tracks", () => {
    it("color-picker/two-sliders: the square is two native range inputs in a named group", async () => {
      await setup({ inline: true }, BLUE);
      const inputs = within(square()).getAllByRole("slider");
      expect(inputs.map((el) => [el.tagName, el.getAttribute("type"), el.getAttribute("role")])).toEqual([
        ["INPUT", "range", null],
        ["INPUT", "range", null],
      ]);
      expect(slider("Brightness")).toHaveAttribute("aria-orientation", "vertical");
    });

    it("color-picker/value-text: each slider says its number, and the color or the hue in words", async () => {
      await setup({ inline: true, alpha: true }, "#1e3a8a80");
      expect(said("Saturation")).toBe("78%, dark blue, 50% opacity");
      expect(said("Brightness")).toBe("54%, dark blue, 50% opacity");
      expect(said("Hue")).toBe("224°, vibrant blue");
      expect(said("Opacity")).toBe("50%, dark blue");
    });

    it("color-picker/square-keys: the arrows move the thumb from either slider, and focus follows", async () => {
      const { user } = await setup({ inline: true }, "#804040");
      slider("Saturation").focus();
      await user.keyboard("{ArrowUp}");
      expect(slider("Brightness")).toHaveFocus();
      expect(slider("Brightness")).toHaveValue("51");
      await user.keyboard("{ArrowRight}");
      expect(slider("Saturation")).toHaveFocus();
      expect(slider("Saturation")).toHaveValue("51");
      await user.keyboard("{ArrowDown}{ArrowLeft}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["50", "50"]);
      await user.keyboard("{Shift>}{ArrowUp}{/Shift}{PageUp}");
      expect(slider("Brightness")).toHaveValue("70");
      await user.keyboard("{PageDown}{End}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["100", "60"]);
      await user.keyboard("{Home}");
      expect(slider("Saturation")).toHaveValue("0");
    });

    it("color-picker/square-keys: leaves the browser's own shortcuts alone", async () => {
      const { changes } = await setup({ inline: true }, BLUE);
      const back = new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true });
      slider("Saturation").dispatchEvent(back);
      expect(back.defaultPrevented).toBe(false);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/keyboard: keys alone reach every edge of the square and the tracks", async () => {
      const { user, value } = await setup({ alpha: true }, BLUE);
      await user.tab();
      expect(button()).toHaveFocus();
      await user.keyboard("{Enter}");
      await waitFor(() => expect(slider("Saturation")).toHaveFocus());
      await user.keyboard("{End}{PageUp}");
      expect([slider("Saturation").value, slider("Brightness").value]).toEqual(["100", "100"]);
      slider("Hue").focus();
      await user.keyboard("{Home}");
      expect(value.value).toBe("#ff0000");
      slider("Opacity").focus();
      await user.keyboard("{Home}");
      expect(value.value).toBe("#ff000000");
    });

    it.each([
      ["Hue", "#00ffff", ["181", "180", "179", "180", "144", "180", "360", "0"]],
      ["Opacity", "#3b82f680", ["51", "50", "51", "50", "60", "50", "100", "0"]],
    ])("color-picker/keys-follow-thumb: on the %s, for the app and the form too", async (track, first, stops) => {
      const { user, value, commits } = await setup({ inline: true, alpha: true }, first);
      slider(track).focus();
      const seen: Array<string> = [];
      for (const key of ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "End", "Home"]) {
        await user.keyboard(`{${key}}`);
        await nextTick();
        expect(sent()).toEqual([value.value]);
        seen.push(slider(track).value);
      }
      expect(seen).toEqual(stops);
      expect(commits).toHaveBeenCalledTimes(stops.length);
    });

    it("color-picker/keys-follow-thumb: leaves the browser's own shortcuts alone on a track", async () => {
      const { changes } = await setup({ inline: true }, BLUE);
      const shortcut = new KeyboardEvent("keydown", { key: "Home", ctrlKey: true, bubbles: true, cancelable: true });
      slider("Hue").dispatchEvent(shortcut);
      expect(shortcut.defaultPrevented).toBe(false);
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/no-drag: one press on the square moves the thumb there", async () => {
      const { value } = await setup({ inline: true }, "#ff0000");
      await press(50, 50);
      expect(value.value).toBe("#804040");
      expect(slider("Saturation")).toHaveFocus();
    });

    it("color-picker/no-drag: a press with another button, a second finger or a disabled field does nothing", async () => {
      const { changes, props } = await setup({ inline: true }, "#ff0000");
      await fireEvent.pointerDown(square(), { ...at(50, 50), button: 2 });
      expect(changes).not.toHaveBeenCalled();
      await fireEvent.pointerDown(square(), at(50, 50));
      await fireEvent.pointerDown(square(), at(10, 10, 2));
      await fireEvent.pointerMove(square(), at(20, 20, 2));
      await fireEvent.pointerUp(square(), at(50, 50));
      expect(changes).toHaveBeenCalledExactlyOnceWith("#804040");
      props.disabled = true;
      await nextTick();
      await press(10, 10);
      expect(changes).toHaveBeenCalledTimes(1);
    });

    it("color-picker/keeps-hue: it's still there after black, white and gray", async () => {
      const { value } = await setup({ inline: true }, "#0000ff");
      for (const [x, y, color] of [
        [50, 100, "#000000"],
        [0, 0, "#ffffff"],
        [0, 50, "#808080"],
      ] as const) {
        await press(x, y);
        expect(value.value).toBe(color);
        expect(slider("Hue")).toHaveValue("240");
      }
      await press(100, 0);
      expect(value.value).toBe("#0000ff");
    });

    it("color-picker/keeps-hue: a gray people type keeps the hue they had", async () => {
      const { user } = await setup({ inline: true }, "#0000ff");
      await enter(user, "#808080");
      expect(slider("Hue")).toHaveValue("240");
    });

    it("color-picker/keeps-hue: a black people type keeps the saturation too", async () => {
      const { user } = await setup({ inline: true }, "#804040");
      await enter(user, "#000000");
      expect(slider("Saturation")).toHaveValue("50");
    });

    it("color-picker/keeps-hue: the tracks move with no color to show it, too", async () => {
      const { user, value, commits } = await setup({ inline: true }, "#808080");
      slider("Hue").focus();
      await user.keyboard("{PageDown}");
      expect(slider("Hue")).toHaveValue("36");
      expect(value.value).toBe("#808080");
      expect(commits).toHaveBeenCalledExactlyOnceWith("#808080");
    });
  });

  describe("the popup", () => {
    it("color-picker/opens-by-button: focus never opens it", async () => {
      const { user } = await setup({}, BLUE);
      await user.click(input());
      await user.tab({ shift: true });
      expect(popup()).toHaveAttribute("data-state", "closed");
      await user.click(button());
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it("color-picker/returns-focus: a press on the button focuses it, for Safari, which doesn't", async () => {
      await setup({}, BLUE);
      await fireEvent.click(button());
      expect(button()).toHaveFocus();
    });

    it("color-picker/opens-on-square: opening puts focus on it", async () => {
      const { user } = await setup({}, BLUE);
      await openIt(user);
      expect(slider("Saturation")).toHaveFocus();
    });

    it.each(["Escape", "Close"])("color-picker/returns-focus: %s puts it back on the button", async (way) => {
      const { user, value } = await setup({}, BLUE);
      await openIt(user);
      await user.keyboard("{ArrowUp}");
      const picked = value.value;
      if (way === "Escape") {
        await user.keyboard("{Escape}");
      } else {
        await user.click(within(popup()).getByRole("button", { name: "Close" }));
      }
      await waitFor(() => expect(popup()).toHaveAttribute("data-state", "closed"));
      expect(button()).toHaveFocus();
      expect(value.value).toBe(picked);
    });

    it("color-picker/stays-open: picking a color or a swatch keeps it open", async () => {
      const { user, value } = await setup({ swatches: SWATCHES }, BLUE);
      await openIt(user);
      await press(50, 50);
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      expect(value.value).toBe("#16a34a");
      expect(popup()).toHaveAttribute("data-state", "open");
    });

    it("color-picker/button-name: says what it does, then the color in words", async () => {
      const { value } = await setup();
      expect(button()).toHaveAccessibleName("Choose color");
      expect(button()).toHaveAttribute("aria-haspopup", "dialog");
      value.value = BLUE;
      await nextTick();
      expect(button()).toHaveAccessibleName("Change color, vibrant blue");
    });

    it("color-picker/popup-named: is a dialog with a name", async () => {
      const { user } = await setup();
      await openIt(user);
      expect(screen.getByRole("dialog", { name: "Choose color" })).toBe(popup());
    });

    it("has no button and no popup with inline", async () => {
      await setup({ inline: true }, BLUE);
      expect(button()).toBeNull();
      expect(popup()).toBeNull();
      expect(slider("Hue")).toBeVisible();
    });
  });

  describe("the eyedropper", () => {
    const dropper = () => screen.queryByRole("button", { name: "Pick a color from the screen" });

    it("color-picker/eyedropper: shows only where the browser has one", async () => {
      const { unmount } = await setup({ inline: true }, BLUE);
      expect(dropper()).toBeNull();
      unmount();
      giveEyedropper(() => Promise.resolve({ sRGBHex: "#ff0000" }));
      const { props } = await setup({ inline: true }, BLUE);
      await nextTick();
      expect(dropper()).toBeVisible();
      props.eyedropper = false;
      await nextTick();
      expect(dropper()).toBeNull();
    });

    it("color-picker/eyedropper: calling it off changes nothing", async () => {
      giveEyedropper(() => Promise.reject(new DOMException("Canceled", "AbortError")));
      const { user, changes, commits } = await setup({ inline: true }, BLUE);
      await user.click(dropper()!);
      expect(changes).not.toHaveBeenCalled();
      expect(commits).not.toHaveBeenCalled();
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("color-picker/says-picked: a color from the screen is announced politely, in words", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: "#ff0000" }));
      const { user, value, commits } = await setup({ inline: true }, BLUE);
      const status = screen.getByRole("status");
      expect(status).toBeEmptyDOMElement();
      await user.click(dropper()!);
      await waitFor(() => expect(status).toHaveTextContent("vibrant red"));
      expect(value.value).toBe("#ff0000");
      expect(commits).toHaveBeenCalledExactlyOnceWith("#ff0000");
    });
  });

  describe("before the script", () => {
    /** The server's markup, in the page, with no script yet. */
    async function served(render_: () => ReturnType<typeof h>) {
      const root = document.createElement("div");
      root.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      document.body.append(root);
      return root;
    }
    async function hydrate(root: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(root);
      await nextTick();
      expect(errors).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }

    it("color-picker/before-script: is the browser's own color field, which names no color", async () => {
      await served(() => form({ modelValue: BLUE }));
      expect(native()).toHaveAttribute("type", "color");
      expect(button()).toBeNull();
      expect(line()).toBeEmptyDOMElement();
      await fireEvent.update(native(), "#ff0000");
      expect(sent()).toEqual(["#ff0000"]);
      expect(line()).toBeEmptyDOMElement();
    });

    it.each([
      ["when it's empty", {}, "#ff0000", "red"],
      ["with alpha", { alpha: true, modelValue: BLUE }, "#ff000080", "#ff000"],
    ])("color-picker/before-script: is a text field that checks hex %s", async (_, props, good, bad) => {
      await served(() => form(props));
      expect(native()).toHaveAttribute("type", "text");
      expect(line()).toHaveTextContent("For example, #3b82f6");
      await fireEvent.update(native(), bad);
      expect(formOf().checkValidity()).toBe(false);
      await fireEvent.update(native(), good);
      expect(formOf().checkValidity()).toBe(true);
      expect(sent()).toEqual([good]);
    });

    it("color-picker/readonly: nobody can change it before the script, and the form sends it", async () => {
      const app = () => form({ modelValue: BLUE, readonly: true });
      const root = await served(app);
      expect(native()).toHaveAttribute("type", "text");
      expect(native()).toHaveAttribute("readonly");
      expect(line()).toHaveTextContent("vibrant blue");
      expect(sent()).toEqual([BLUE]);
      // A page can still write into it, and the first color wins.
      await fireEvent.update(native(), "#ff0000");
      const client = await hydrate(root, app);
      expect(native()).toHaveValue(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(button()).toBeNull();
      expect(screen.queryByRole("slider")).toBeNull();
      client.unmount();
    });

    it.each([
      [BLUE, "#ff0000"],
      ["", "#ff0000"],
    ])("color-picker/keeps-early-color: from %s, a color entered before the script becomes the value, once", async (first, early) => {
      const value = ref(first);
      const changes = vi.fn();
      const app = () =>
        form({
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes(next);
            value.value = next;
          },
        });
      const root = await served(app);
      const field = native();
      await fireEvent.update(field, early);
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith(early);
      expect(native()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveValue(early);
      expect(line()).toHaveTextContent("vibrant red");
      expect(sent()).toEqual([early]);
      client.unmount();
    });

    it("color-picker/keeps-early-color: text that isn't a color stays, with its error, and an untouched one says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ alpha: true, modelValue: BLUE, "onUpdate:modelValue": changes });
      const root = await served(app);
      const untouched = await hydrate(root, app);
      expect(changes).not.toHaveBeenCalled();
      expect(line()).toHaveTextContent("vibrant blue");
      untouched.unmount();
      root.remove();

      const again = await served(app);
      await fireEvent.update(native(), "blue-ish");
      const client = await hydrate(again, app);
      expect(native()).toHaveValue("blue-ish");
      expect(line()).toHaveTextContent("Enter a color like #3b82f6");
      expect(sent()).toEqual([BLUE]);
      expect(changes).not.toHaveBeenCalled();
      client.unmount();
    });

    it("color-picker/keeps-early-color: a field people emptied stays empty", async () => {
      const changes = vi.fn();
      const app = () => form({ alpha: true, modelValue: BLUE, "onUpdate:modelValue": changes });
      const root = await served(app);
      await fireEvent.update(native(), "");
      const client = await hydrate(root, app);
      expect(changes).toHaveBeenCalledExactlyOnceWith("");
      client.unmount();
    });
  });

  describe("value and form", () => {
    it.each(["#808080", "#000000", "#ffffff"])("color-picker/form-reset: %s gets back the hue and saturation it started with", async (first) => {
      const { user, commits } = await setup({ inline: true }, first);
      const start = ["Hue", "Saturation"].map((name) => slider(name).value);
      slider("Hue").focus();
      await user.keyboard("{PageDown}");
      await enter(user, "#404080");
      await enter(user, first);
      expect(["Hue", "Saturation"].map((name) => slider(name).value)).not.toEqual(start);
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect(["Hue", "Saturation"].map((name) => slider(name).value)).toEqual(start);
      expect(sent()).toEqual([first]);
      expect(commits).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: the reset of a form around it, which isn't its own, leaves the color", async () => {
      const value = ref(BLUE);
      const changes = vi.fn();
      const picker = () =>
        h(ColorPicker, {
          id: "color",
          name: "color",
          form: "other",
          inline: true,
          "aria-label": NAME,
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => {
            changes(next);
            value.value = next;
          },
        });
      render({ render: () => [h("form", { id: "other" }), h("form", { id: "outer" }, [picker()])] });
      await nextTick();
      await enter(userEvent.setup(), "#16a34a");
      changes.mockClear();
      (document.getElementById("outer") as HTMLFormElement).reset();
      await afterReset();
      expect(changes).not.toHaveBeenCalled();
      expect(value.value).toBe("#16a34a");
    });

    it("color-picker/hex-value: is #rrggbb, #rrggbbaa only when it isn't opaque, or empty", async () => {
      const { user, value } = await setup({ alpha: true });
      await enter(user, "rgb(255 0 0 / 50%)");
      expect(value.value).toBe("#ff000080");
      await enter(user, "#FF0000FF");
      expect(value.value).toBe("#ff0000");
      await enter(user, "");
      expect(value.value).toBe("");
    });

    it.each([BLUE, "#808080", "#000000", "#ffffff", "#010203", "#ABCDEF"])(
      "color-picker/round-trips: %s comes back as it was, and changes nothing",
      async (color) => {
        const { changes, commits } = await setup({ inline: true }, color);
        expect(input()).toHaveValue(color);
        expect(sent()).toEqual([color]);
        await fireEvent.blur(input());
        expect(changes).not.toHaveBeenCalled();
        expect(commits).not.toHaveBeenCalled();
      },
    );

    it("color-picker/round-trips: every step of each channel survives the panel's own numbers", () => {
      for (let step = 0; step < 4096; step += 1) {
        const hex = `#${((step * 4099) % 16_777_216).toString(16).padStart(6, "0")}`;
        expect(toHex(readColor(hex)!.parts)).toBe(hex);
      }
    });

    it("color-picker/controllable: reports each change once, and shows the app's own", async () => {
      const { user, changes, value } = await setup({}, BLUE);
      await enter(user, "#ff0000");
      await enter(user, "rgb(255 0 0)");
      expect(changes.mock.calls).toEqual([["#ff0000"]]);
      value.value = "#16a34a";
      await nextTick();
      expect(input()).toHaveValue("#16a34a");
      expect(sent()).toEqual(["#16a34a"]);
      expect(changes).toHaveBeenCalledTimes(1);
    });

    it("color-picker/controllable: works unbound", async () => {
      render({ render: () => form() });
      await nextTick();
      await enter(userEvent.setup(), "#ff0000");
      expect(line()).toHaveTextContent("vibrant red");
      expect(sent()).toEqual(["#ff0000"]);
    });

    it("color-picker/controllable: goes back to the app's color when the app refuses one", async () => {
      render({ render: () => form({ modelValue: BLUE, inline: true, "onUpdate:modelValue": () => {} }) });
      await nextTick();
      await press(100, 0);
      await nextTick();
      expect(input()).toHaveValue(BLUE);
      expect(slider("Saturation")).toHaveValue("76");
      expect(sent()).toEqual([BLUE]);
    });

    it("color-picker/controllable: takes a value the app writes in upper case, and keeps the exact hue", async () => {
      const value = ref("#0000FF");
      render({
        render: () => form({ modelValue: value.value, inline: true, "onUpdate:modelValue": (next: string) => (value.value = next.toUpperCase()) }),
      });
      await nextTick();
      await press(50, 100);
      await nextTick();
      expect(value.value).toBe("#000000");
      expect(slider("Hue")).toHaveValue("240");
      expect(slider("Saturation")).toHaveValue("50");
    });

    it("color-picker/commits-once: at the end of a drag, and never when it ends where it started", async () => {
      const { changes, commits } = await setup({ inline: true }, "#ff0000");
      await fireEvent.pointerDown(square(), at(50, 50));
      await fireEvent.pointerMove(square(), at(60, 40));
      await fireEvent.pointerMove(square(), at(400, -300));
      expect(commits).not.toHaveBeenCalled();
      await fireEvent.pointerUp(square(), at(400, -300));
      expect(changes).toHaveBeenLastCalledWith("#ff0000");
      expect(commits).not.toHaveBeenCalled();
      await press(50, 50);
      expect(commits).toHaveBeenCalledExactlyOnceWith("#804040");
    });

    it("color-picker/commits-once: for a key, a typed color and a swatch", async () => {
      const { user, commits } = await setup({ inline: true, swatches: SWATCHES }, "#ff0000");
      slider("Saturation").focus();
      await user.keyboard("{ArrowLeft}");
      await enter(user, "#808080");
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      expect(commits.mock.calls).toEqual([["#ff0303"], ["#808080"], ["#16a34a"]]);
    });

    it("color-picker/submits-hex: sends the value, or nothing under its name", async () => {
      const { user, props } = await setup();
      expect(sent()).toEqual([""]);
      await enter(user, "rgb(255 0 0)");
      expect(sent()).toEqual(["#ff0000"]);
      props.disabled = true;
      await nextTick();
      expect(sent()).toEqual([]);
    });

    it("color-picker/submits-hex: sends the color when Enter follows the last digit at once", async () => {
      let data: Array<FormDataEntryValue> = [];
      await setup({}, BLUE);
      formOf().addEventListener("submit", () => (data = sent()));
      // Enter fires `change` and submits in one task, before any render.
      input().value = "#ff0000";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      input().dispatchEvent(new Event("change", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toEqual(["#ff0000"]);
    });

    it("color-picker/submits-hex: sends only its color, to the form it names from outside it", async () => {
      render({
        render: () => [
          h("form", { id: "brand" }),
          h(ColorPicker, { id: "color", name: "color", form: "brand", inline: true, alpha: true, modelValue: BLUE, "aria-label": NAME }),
        ],
      });
      await nextTick();
      expect([...new FormData(formOf())]).toEqual([["color", BLUE]]);
    });

    it("color-picker/form-reset: brings back the first color, and tells the app only that", async () => {
      const { user, value, changes, commits } = await setup({ inline: true, alpha: true }, BLUE);
      await enter(user, "#16a34a80");
      changes.mockClear();
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue(BLUE);
      expect(value.value).toBe(BLUE);
      expect(sent()).toEqual([BLUE]);
      expect(["Saturation", "Brightness", "Hue", "Opacity"].map((name) => slider(name).value)).toEqual(["76", "96", "217", "100"]);
      expect(changes).toHaveBeenCalledExactlyOnceWith(BLUE);
      expect(commits).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: clears refused text and its error, and says nothing when nothing changed", async () => {
      const { user, changes } = await setup({ inline: true }, BLUE);
      await enter(user, "nope");
      formOf().reset();
      await afterReset();
      expect(input()).toHaveValue(BLUE);
      expect(input()).toBeValid();
      expect(line()).toHaveTextContent("vibrant blue");
      expect(changes).not.toHaveBeenCalled();
    });

    it("color-picker/form-reset: another form's reset changes nothing, and neither does one the app stops", async () => {
      const { user, value } = await setup({}, BLUE);
      await enter(user, "#ff0000");
      const other = document.createElement("form");
      document.body.append(other);
      other.reset();
      await afterReset();
      expect(value.value).toBe("#ff0000");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect(value.value).toBe("#ff0000");
      expect(input()).toHaveValue("#ff0000");
    });

    it("color-picker/native-validity: an error is the input's own, and stops the form", async () => {
      const { user } = await setup();
      await enter(user, "nope");
      expect(input().validationMessage).toBe("Enter a color like #3b82f6");
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, BLUE);
      expect(formOf().checkValidity()).toBe(true);
    });

    it("color-picker/native-validity: stops an empty required field, and never a read-only or disabled one", async () => {
      const { user, props } = await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      await enter(user, "nope");
      props.readonly = true;
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      expect(input()).not.toHaveAttribute("aria-invalid");
    });
  });

  describe("markup", () => {
    it("color-picker/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "color", label: NAME, hint: "For your buttons.", error: "Pick another color", required: true, size: "lg" }, () =>
            h(ColorPicker, { name: "color", id: "color", modelValue: BLUE }),
          ),
      });
      await nextTick();
      expect(input()).toHaveAccessibleDescription("For your buttons. Pick another color vibrant blue");
      expect(input()).toBeInvalid();
      expect(input()).toBeRequired();
      expect(document.querySelector(".color-picker-field")).toHaveAttribute("data-size", "lg");
    });

    it("color-picker/root-attributes: classes and attributes land on the root, and id on the text field", async () => {
      await setup({ class: "mine", "data-test": "x", title: "Hi" });
      const root = document.querySelector(".color-picker-field")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "color");
    });

    it("color-picker/dev-warnings: warns about a missing name, a value and a swatch it can't use", async () => {
      const warnings = () =>
        warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[ColorPicker]"));
      const { unmount } = await setup({ alpha: true, swatches: SWATCHES }, "#3b82f680");
      expect(warnings()).toEqual([]);
      unmount();
      render(ColorPicker, {
        props: { id: "a", modelValue: "blue", swatches: [{ value: "#16a34a80", label: "Leaf" }, { value: BLUE, label: " " }] },
      });
      expect(warnings()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining('can\'t read its value, "blue"'),
        expect.stringContaining('leaves out the swatch "#16a34a80"'),
        expect.stringContaining("has a swatch with no label, #3b82f6"),
      ]);
    });

    it("color-picker/named: every control has a name", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: BLUE }));
      await setup({ inline: true, alpha: true, swatches: SWATCHES }, BLUE);
      await nextTick();
      expect(input()).toHaveAccessibleName(NAME);
      for (const role of ["slider", "button", "group"]) {
        for (const el of screen.getAllByRole(role)) {
          expect(el).toHaveAccessibleName();
        }
      }
    });

    it("color-picker/described: the line comes after the app's own description, and isn't a live region", async () => {
      await setup({ "aria-describedby": "hint" });
      expect(input()).toHaveAttribute("aria-describedby", "hint color-message");
      expect(line()).not.toHaveAttribute("aria-live");
      expect(line()).not.toHaveAttribute("role");
    });

    it("color-picker/invalid-state: is on the field only while its error shows", async () => {
      const { user } = await setup();
      await user.type(input(), "nope");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      await enter(user, BLUE);
      expect(input()).not.toHaveAttribute("aria-invalid");
    });

    it("color-picker/swatch-pressed: each is a native button named by its label, and says whether it's the color", async () => {
      const { user, value } = await setup({ inline: true, swatches: SWATCHES }, "#3B82F6");
      const [leaf, sky] = SWATCHES.map(({ label }) => screen.getByRole("button", { name: label })) as [HTMLElement, HTMLElement];
      expect(leaf.tagName).toBe("BUTTON");
      expect(leaf).toHaveAttribute("type", "button");
      expect([leaf, sky].map((el) => el.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
      await user.click(leaf);
      expect(value.value).toBe("#16a34a");
      expect([leaf, sky].map((el) => el.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    });

    it("color-picker/deterministic-dom: renders the same markup, and never replaces an input", async () => {
      const { user, app, container } = await setup({ alpha: true, swatches: SWATCHES }, BLUE);
      const plain = (html: string) => html.replaceAll(/popover-v-[\d-]+/g, "");
      const other = render({ render: app });
      await nextTick();
      expect(plain(other.container.innerHTML)).toBe(plain(container.innerHTML));
      other.unmount();
      const before = [...document.querySelectorAll("input")];
      await openIt(user);
      await press(20, 20);
      await user.click(screen.getByRole("button", { name: "Leaf" }));
      await enter(user, "#ff0000");
      expect([...document.querySelectorAll("input")]).toEqual(before);
    });

    it("color-picker/data-attributes: parts have a slot, and the root its size", async () => {
      giveEyedropper(() => Promise.resolve({ sRGBHex: BLUE }));
      await setup({ alpha: true, swatches: SWATCHES, size: "sm" }, BLUE);
      await nextTick();
      expect(document.querySelector(".color-picker-field")).toHaveAttribute("data-size", "sm");
      for (const slot of ["field", "toggle", "control", "value", "message", "panel", "square", "hue", "opacity", "eyedropper", "swatches", "swatch"]) {
        expect(document.querySelector(`.color-picker-field [data-slot="${slot}"]`), slot).not.toBeNull();
      }
    });
  });

  // jsdom draws nothing, so these read the stylesheet. The page's rules name the checks in a browser.
  describe("styles", () => {
    it("color-picker/thumb-contrast: each thumb has a white ring and a black one", () => {
      expect(rule("\n  .color-picker-field")).toMatch(/--color-picker--ring: 0 0 0 2px #fff, 0 0 0 4px #000;/);
      expect(rule('.color-picker-field [data-slot="square"] > [data-slot="thumb"]')).toContain("box-shadow: var(--color-picker--ring)");
      expect(rule('.color-picker-field [data-slot="panel"] .slider > [data-slot="thumb"]::before')).toContain("box-shadow: var(--color-picker--ring)");
    });

    it("color-picker/target-size: the tracks and the swatches are 24px or more at every size", () => {
      const rems = (token: string) => [...styles.matchAll(new RegExp(`--color-picker--${token}: ([\\d.]+)rem`, "g"))].map((match) => Number(match[1]));
      expect(rems("height")).toHaveLength(5);
      expect(Math.min(...rems("height"), ...rems("target--size"), ...rems("swatch--size"))).toBeGreaterThanOrEqual(1.5);
    });

    it("color-picker/forced-colors: the square, the tracks, the thumbs and the swatches keep their colors", () => {
      for (const selector of [
        '.color-picker-field [data-slot="square"]',
        '.color-picker-field [data-slot="square"] > [data-slot="thumb"]',
        '.color-picker-field [data-slot="panel"] .slider > [data-slot="track"]',
        '.color-picker-field [data-slot="panel"] .slider > [data-slot="control"] ~ [data-slot="thumb"]',
        '.color-picker-field [data-slot="swatch"]::before',
      ]) {
        expect(rule(selector), selector).toContain("forced-color-adjust: none");
      }
    });

    it("color-picker/keeps-its-picture: right to left, Right still raises the saturation, and the thumb is placed from the left", async () => {
      const { user } = await setup({ inline: true, dir: "rtl" }, "#804040");
      slider("Saturation").focus();
      await user.keyboard("{ArrowRight}");
      expect(slider("Saturation")).toHaveValue("51");
      expect(rule('.color-picker-field [data-slot="square"] > [data-slot="thumb"]')).toContain("left: var(--color-picker--x)");
    });
  });
});
```
:::
::

## Sources

- [HTML Standard: the color field](https://html.spec.whatwg.org/multipage/input.html#color-state-(type=color)), for a field that always has a color, takes no `readonly` and sends hex. Behind `color-picker/before-script`, `color-picker/readonly`, `color-picker/hex-value` and `color-picker/submits-hex`
- [HTML Standard: forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for an error of the input's own and a form's reset. Behind `color-picker/native-validity` and `color-picker/form-reset`
- [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/), for the formats people paste, the math between them and the closest color in sRGB. Behind `color-picker/formats` and `color-picker/says-closest`
- [CSS Color Adjustment Module Level 1](https://www.w3.org/TR/css-color-adjust-1/) and [MDN: forced-color-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/forced-color-adjust), for what forced colors take away and how to keep a color. Behind `color-picker/forced-colors`
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for a slider with one value, and for `aria-valuetext`, `aria-invalid`, `aria-describedby` and `aria-haspopup`. Behind `color-picker/two-sliders`, `color-picker/value-text`, `color-picker/invalid-state`, `color-picker/described` and `color-picker/button-name`
- [WAI-ARIA Authoring Practices: Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) and its [Color Viewer example](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-color-viewer/), for a slider for each part of a color, and for the warning that touch screen readers may not move one that isn't native. Behind `color-picker/two-sliders` and `color-picker/keys-follow-thumb`
- [WAI-ARIA Authoring Practices: Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), for where focus goes as a popup opens and closes. Behind `color-picker/opens-on-square` and `color-picker/returns-focus`. Its dialog is modal, and our popup isn't
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), and its Understanding pages for [1.3.1](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html), [3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html), [3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) and [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). The page on 2.5.7 has a color wheel as its example
- [React Aria: Accessible Color Descriptions](https://react-aria.adobe.com/blog/accessible-color-descriptions), and its source for [the color's name](https://github.com/adobe/react-spectrum/blob/main/packages/react-stately/src/color/Color.ts) and for [the square](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/color/useColorArea.ts), for short words that translate and for two native inputs in a group. Behind `color-picker/in-words` and `color-picker/two-sliders`
- [Zag: Color Picker](https://github.com/chakra-ui/zag/blob/main/packages/machines/color-picker/src/color-picker.connect.ts), for the other way to do the square, with one slider that holds two values. We chose otherwise in `color-picker/two-sliders`
- [BFIT-Bund: Farbwähler](https://handreichungen.bfit-bund.de/accessible-uie/farbwaehler.html), in German, for ARIA having no role for a color picker and for its advice against the browser's own field. Behind `color-picker/right-component`
- [a11ysupport.io: `<input type="color">`](https://a11ysupport.io/tech/html/input(type-color)_element) and [MDN's compatibility data](https://github.com/mdn/browser-compat-data/blob/main/html/elements/input/color.json), for how far browsers and screen readers support the browser's own field. Behind `color-picker/right-component`
- [SAP Fiori: Color Pickers](https://www.sap.com/design-system/fiori-design-web/v1-154/foundations/best-practices/ui-elements/color-pickers-overview), for a palette of up to 15 predefined colors, and a picker for people's own. Behind `color-picker/right-component`
- [MDN: EyeDropper](https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper) and [the EyeDropper API's explainer](https://github.com/WICG/eyedropper-api/blob/main/README.md), for which browsers have it and how people call it off. Behind `color-picker/eyedropper`
