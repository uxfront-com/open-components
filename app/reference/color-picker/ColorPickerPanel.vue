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
