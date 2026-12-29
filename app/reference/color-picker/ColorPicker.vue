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
