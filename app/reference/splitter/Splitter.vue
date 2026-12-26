<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch, watchEffect } from "vue";
import { answer, askOf, isStuck, limitsOf, placeOf, restOf, settle } from "./size";
import type { Ask, Side, Size } from "./size";
import "./splitter.css";

/** The Splitter's own words, in the language of `locale`. */
export interface SplitterLabels {
  /** The size, in words. `{percent}` is the start panel's share, like 40%. */
  value: string;
  /** What people hear while a panel is folded. */
  folded: string;
  /** The names of the two buttons. `{label}` is the Splitter's. */
  decrease: string;
  increase: string;
}

/** What `commit` reports. */
export interface SplitterCommit {
  value: number;
  folded: boolean;
}

export interface SplitterProps {
  /** Names the handle for what it sizes, like "File list width". */
  label: string;
  /** The way the handle moves: `horizontal` for panels side by side, `vertical` for one over the other. */
  orientation?: "horizontal" | "vertical";
  /** The limits, as the start panel's share in percent. */
  min?: number;
  max?: number;
  /** How far a key or a button moves the handle, in percent. A drag can end between two steps. */
  step?: number;
  /** The panel people can fold. */
  foldable?: Side;
  /** How the percentage is written, like `fa-IR` for Persian digits. */
  locale?: string;
  labels?: Partial<SplitterLabels>;
}

const { label, orientation = "horizontal", min = 20, max = 80, step = 5, foldable, locale = "en-US", labels } = defineProps<SplitterProps>();

/** The start panel's share of the room, in percent, which `v-model:value` binds. */
const value = defineModel<number>("value", { default: 50 });
/** Whether the panel that `foldable` names is folded, which `v-model:folded` binds. */
const folded = defineModel<boolean>("folded", { default: false });

const emit = defineEmits<{
  /** Once at the end of a change by people, unless it ends where it started. Save the size on this one. */
  commit: [size: SplitterCommit];
}>();

defineSlots<{
  /** The first panel: on the left where the page reads left to right, or on top. */
  start?: () => unknown;
  end?: () => unknown;
}>();

/** How far a press can wander, in pixels, and still be a press. */
const SLOP = 4;

const root = useTemplateRef<HTMLElement>("root");
const panels = useTemplateRef<HTMLElement>("panels");
const input = useTemplateRef<HTMLInputElement>("input");

// The handle does nothing before the script runs, so it isn't in the server's markup. The stylesheet keeps its room.
const ready = ref(false);
/** People pressed the handle, so its two buttons show. */
const pressed = ref(false);

const vertical = computed(() => orientation === "vertical");
const limits = computed(() => limitsOf(min, max));
// A native input takes a step of 0 or less as 1, so a key does too.
const unit = computed(() => (step > 0 ? step : 1));
const size = computed<Size>(() => ({ value: settle(value.value, limits.value), folded: !!foldable && folded.value }));
/** What the input holds. It takes whole numbers alone, and a drag can end between two. */
const shown = computed(() => Math.round(placeOf(size.value, foldable)));

const words = computed<SplitterLabels>(() => ({
  value: "{percent}",
  folded: "Folded",
  decrease: "Decrease {label}",
  increase: "Increase {label}",
  ...labels,
}));
const fill = (text: string, values: Record<string, string>) => text.replaceAll(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
const valueText = computed(() =>
  fill(size.value.folded ? words.value.folded : words.value.value, {
    percent: new Intl.NumberFormat(locale, { style: "percent" }).format(size.value.value / 100),
  }),
);

/** The size from before the change that's on its way. */
let before: Size | undefined;

function ask(what: Ask) {
  before ??= size.value;
  const next = answer(what, size.value, before, limits.value, foldable);
  value.value = next.value;
  folded.value = next.folded;
  return hold();
}

/** Puts the input on the size the Splitter has, once the app has had its say. It can cap a change, or refuse it. */
async function hold() {
  await nextTick();
  if (input.value && input.value.valueAsNumber !== shown.value) {
    input.value.value = String(shown.value);
  }
}

/** The change is over, so the app hears of it, if there was one. */
async function finish() {
  await nextTick();
  const from = before;
  before = undefined;
  const { value: now, folded: away } = size.value;
  if (from && (from.value !== now || from.folded !== away)) {
    emit("commit", { value: now, folded: away });
  }
}

function change(what: Ask) {
  ask(what);
  return finish();
}

let drag: { id: number; at: number; from: number; room: number; moving: boolean } | undefined;
const along = (event: PointerEvent) => (vertical.value ? event.clientY : event.clientX);
const lengthOf = (el: Element | null) => el?.getBoundingClientRect()[vertical.value ? "height" : "width"] ?? 0;
const isRtl = () => root.value !== null && getComputedStyle(root.value).direction === "rtl";

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0 || drag) {
    return;
  }
  // The press would select text and take focus from the input, which the keys need.
  event.preventDefault();
  input.value?.focus({ preventScroll: true });
  if ((event.target as Element).closest("button")) {
    return;
  }
  const handle = event.currentTarget as HTMLElement;
  // Every move of this pointer comes here from now on, over a frame and outside the window too.
  handle.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId,
    at: along(event),
    from: placeOf(size.value, foldable),
    room: lengthOf(panels.value) - lengthOf(handle),
    moving: false,
  };
}

function onPointermove(event: PointerEvent) {
  if (event.pointerId !== drag?.id || drag.room <= 0) {
    return;
  }
  const by = (along(event) - drag.at) * (!vertical.value && isRtl() ? -1 : 1);
  if (!drag.moving && Math.abs(by) < SLOP) {
    return;
  }
  drag.moving = true;
  pressed.value = false;
  ask({ kind: "drag", to: drag.from + (by / drag.room) * 100 });
}

/** People let go, or the browser took the pointer away, like for an alert. */
function onRelease(event: PointerEvent) {
  if (event.pointerId !== drag?.id) {
    return;
  }
  const { moving } = drag;
  drag = undefined;
  if (moving) {
    finish();
  } else if (event.type === "pointerup") {
    pressed.value = true;
  }
}

/** A screen reader or a voice command clicks with no pointer. */
function onClick(event: MouseEvent) {
  if (event.detail === 0) {
    input.value?.focus({ preventScroll: true });
    pressed.value = true;
  }
}

function onFocusout(event: FocusEvent) {
  if (!(event.currentTarget as Element).contains(event.relatedTarget as Node | null)) {
    pressed.value = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  const modified = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
  if (event.key === "Enter") {
    // In a form, the browser would send it, with a modifier too.
    event.preventDefault();
    if (!modified && !event.repeat) {
      change({ kind: "fold" });
    }
    return;
  }
  if (modified) {
    return;
  }
  if (event.key === "Escape" && pressed.value) {
    event.preventDefault();
    pressed.value = false;
    return;
  }
  const asked = askOf(event.key, event.repeat, unit.value, vertical.value, isRtl());
  if (asked) {
    event.preventDefault();
    change(asked);
  }
}

/** The keys never get here, so a screen reader moved the input: by one step at least, whatever the browser's own step is. */
function onInput(event: Event) {
  const by = (event.target as HTMLInputElement).valueAsNumber - shown.value;
  if (by !== 0) {
    change({ kind: "step", by: Math.sign(by) * Math.max(unit.value, Math.abs(by)) });
  }
}

const off = (by: number) => (isStuck(by, size.value, limits.value, foldable) ? "true" : undefined);

// It runs before the panel goes, while the page still knows that focus was in it. Stacked panels stay, and so does focus.
watch(
  () => (size.value.folded ? foldable : undefined),
  async (side) => {
    const panel = side && root.value?.querySelector(`:scope > [data-slot="panels"] > [data-slot="${side}"]`);
    if (panel?.contains(document.activeElement)) {
      await nextTick();
      input.value?.focus({ preventScroll: true });
    }
  },
);
// The browser moves the input between new limits by itself.
watch([shown, limits, () => foldable], hold);

onMounted(() => {
  ready.value = true;

  if (import.meta.env.DEV) {
    watchEffect(() => {
      if (!label?.trim()) {
        console.warn('[Splitter] has no label, so screen readers can\'t say what it sizes: give it one, like "File list width".', root.value);
      }
      if (!(max > min)) {
        console.warn(`[Splitter] has a max of ${max}, which isn't above its min of ${min}, so its handle can't move.`, root.value);
      }
      if (folded.value && !foldable) {
        console.warn("[Splitter] is folded, and foldable names no panel, so both of them show.", root.value);
      }
      const box = root.value?.getBoundingClientRect();
      if (vertical.value && box?.width && !box.height) {
        console.warn("[Splitter] is vertical and has no height, so nothing in it shows: give it one from a class.", root.value);
      }
    });
  }
});
</script>

<template>
  <div
    ref="root"
    class="splitter"
    :data-orientation="orientation"
    :data-folded="size.folded ? foldable : undefined"
    :style="{ '--splitter--start': size.value, '--splitter--end': restOf(size.value) }"
  >
    <div ref="panels" data-slot="panels">
      <div data-slot="start"><slot name="start" /></div>
      <div
        data-slot="handle"
        @pointerdown="onPointerdown"
        @pointermove="onPointermove"
        @pointerup="onRelease"
        @pointercancel="onRelease"
        @lostpointercapture="onRelease"
        @mousedown.prevent
        @click="onClick"
        @focusout="onFocusout"
      >
        <template v-if="ready">
          <!-- Native, and invisible under the grip, which only draws it. A separator is what the APG has here, and
               NVDA, TalkBack and VoiceOver on iOS can't move one. -->
          <input
            ref="input"
            data-slot="control"
            type="range"
            :min="foldable === 'start' ? 0 : limits.min"
            :max="foldable === 'end' ? 100 : limits.max"
            step="1"
            :value="shown"
            :aria-label="label"
            :aria-orientation="orientation"
            :aria-valuetext="valueText"
            @keydown="onKeydown"
            @input="onInput"
          />
          <span data-slot="grip" aria-hidden="true" />
          <!-- Out of the tab order, since the keys do more from the handle. -->
          <template v-if="pressed">
            <button type="button" tabindex="-1" data-slot="decrease" :aria-label="fill(words.decrease, { label })" :aria-disabled="off(-unit)" @click.stop="change({ kind: 'step', by: -unit })">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" tabindex="-1" data-slot="increase" :aria-label="fill(words.increase, { label })" :aria-disabled="off(unit)" @click.stop="change({ kind: 'step', by: unit })">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </template>
        </template>
      </div>
      <div data-slot="end"><slot name="end" /></div>
    </div>
  </div>
</template>
