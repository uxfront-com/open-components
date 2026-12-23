<script lang="ts">
export interface ToggleGroupOption {
  /** What the group's value holds while this item is on, unique in its group. */
  value: string;
  /** Names the item, and stays the same on and off. With `iconOnly` it's hidden from view, and still names it. */
  label: string;
  /** Takes this one item away, while the others stay. */
  disabled?: boolean;
}

export interface ToggleGroupProps {
  /** The items, in order. */
  options: Array<ToggleGroupOption>;
  /** Lets any number of items be on, or none, so the value is an array. Without it, one is on at a time. */
  multiple?: boolean;
  /** The name a form sends the value under, with one on. Without it, the group makes one up. With `multiple`, nothing is sent. */
  name?: string;
  /** Names the group, like "View", for screen readers. Or point `ariaLabelledby` at visible text. */
  label?: string;
  /** The ID of the visible text that names the group, in place of `label`. */
  ariaLabelledby?: string;
  /** The ID of text that describes the group. */
  ariaDescribedby?: string;
  /** Disables every item. */
  disabled?: boolean;
  /** Hides the labels from view, and keeps them for assistive technologies. Each item needs an icon in `leading`. */
  iconOnly?: boolean;
  /** Where the items sit: in a row that wraps, or in a column. */
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef } from "vue";

const {
  options,
  multiple = false,
  name,
  label,
  ariaLabelledby,
  ariaDescribedby,
  disabled = false,
  iconOnly = false,
  orientation = "horizontal",
  size = "md",
} = defineProps<ToggleGroupProps>();

/** What's on, which `v-model` binds: a string, or an array of them with `multiple`. Without it, the group keeps its own. */
const model = defineModel<string | Array<string>>();

const slots = defineSlots<{
  /** An icon before an item's label, hidden from assistive technologies. */
  leading?: (props: { option: ToggleGroupOption }) => unknown;
}>();

// Radios that share a name are one group, so a group without a name needs one no other has.
const uid = useId();

const root = useTemplateRef<HTMLDivElement>("root");
const radios = () => [...(root.value?.querySelectorAll<HTMLInputElement>(':scope > [data-slot="item"] > [data-slot="control"]') ?? [])];

const isOn = (value: string) => (multiple ? Array.isArray(model.value) && model.value.includes(value) : model.value === value);

// The browser has already moved the pick by the time a radio fires `change`. If the app keeps
// its value as it was, nothing renders again, so the radios are put back to match it.
async function pick(value: string | undefined) {
  model.value = value;
  await nextTick();
  for (const radio of radios()) {
    radio.checked = isOn(radio.value);
  }
}

// A new array, in the order people turned the items on.
function toggle(value: string) {
  const values = Array.isArray(model.value) ? model.value : [];
  model.value = values.includes(value) ? values.filter((other) => other !== value) : [...values, value];
}

// A form's reset goes back to each radio's `checked` attribute, and Vue moves that attribute
// with the value. So the first value is written as the default right before the browser reads
// it, and the app hears the change once the reset is done, unless the page cancelled it.
const first = model.value;
let form: HTMLFormElement | null = null;
function onReset(event: Event) {
  if (multiple) {
    return;
  }
  for (const radio of radios()) {
    radio.defaultChecked = radio.value === first;
  }
  setTimeout(() => {
    if (!event.defaultPrevented && model.value !== first) {
      void pick(first as string | undefined);
    }
  });
}

onMounted(() => {
  form = root.value?.closest("form") ?? null;
  form?.addEventListener("reset", onReset);

  // Radios work before the script does, so what people picked by then becomes the value.
  const picked = radios().find((radio) => radio.checked)?.value;
  if (picked !== undefined && picked !== model.value) {
    void pick(picked);
  }

  if (import.meta.env.DEV) {
    if (!label?.trim() && !ariaLabelledby) {
      console.warn("[ToggleGroup] has no accessible name: give it a label that says what it sets, or ariaLabelledby.", root.value);
    }
    if (iconOnly && !slots.leading) {
      console.warn("[ToggleGroup] is iconOnly and has no leading slot, so its items look empty: give each one an icon.", root.value);
    }
  }
});

onBeforeUnmount(() => {
  form?.removeEventListener("reset", onReset);
});
</script>

<template>
  <div
    ref="root"
    class="toggle-group"
    :role="multiple ? 'group' : 'radiogroup'"
    :aria-label="ariaLabelledby ? undefined : label"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :data-orientation="orientation"
    :data-size="size"
    :data-icon-only="iconOnly ? '' : undefined"
  >
    <!-- With one on, the items are native radios that look like toggles. The browser makes them
         one tab stop, moves between them with the arrow keys and sends the value with a form,
         and screen readers say how many there are. There's no aria-orientation, since all four
         arrow keys work whichever way the items run.

         `checked` is bound as an object, since Vue sets a plain `:checked` again as it hydrates
         the server's markup, and that would undo a pick people had already made. -->
    <template v-if="multiple">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        data-slot="item"
        :aria-pressed="isOn(option.value)"
        :disabled="disabled || option.disabled"
        @click="toggle(option.value)"
      >
        <span v-if="$slots.leading" data-slot="leading" aria-hidden="true"><slot name="leading" :option="option" /></span>
        <span data-slot="label">{{ option.label }}</span>
      </button>
    </template>
    <template v-else>
      <label v-for="option in options" :key="option.value" data-slot="item">
        <input
          type="radio"
          data-slot="control"
          :name="name ?? uid"
          :value="option.value"
          :disabled="disabled || option.disabled"
          v-bind="{ checked: isOn(option.value) }"
          @change="pick(option.value)"
        />
        <span v-if="$slots.leading" data-slot="leading" aria-hidden="true"><slot name="leading" :option="option" /></span>
        <span data-slot="label">{{ option.label }}</span>
      </label>
    </template>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The group's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .toggle-group {
    /* Wide enough for one item's focus ring, so it never runs under the next item. */
    --toggle-group--gap: 0.375rem;
    /* Set per size. The heights are the Button's, so a group lines up with a button beside it. */
    --toggle-group--item--height: 2.25rem;
    --toggle-group--item--padding: 0.75rem;
    --toggle-group--item--gap: 0.5rem;
    --toggle-group--item--font-size: 0.875rem;
    --toggle-group--item--radius: 0.5rem;
    --toggle-group--icon--size: 1rem;
    /* Off, on hover and while it's held, the text stays and only the fill moves. */
    --toggle-group--item--border-color: color-mix(in srgb, currentColor 40%, transparent);
    --toggle-group--item--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --toggle-group--item--active--background: color-mix(in srgb, currentColor 12%, transparent);
    /* On swaps the fill and the text, so it never looks like hover. */
    --toggle-group--item--on--background: var(--color--neutral);
    --toggle-group--item--on--color: var(--color--neutral-contrast);

    display: flex;
    flex-wrap: wrap;
    gap: var(--toggle-group--gap);
    color: var(--color--neutral-text);
  }
  .toggle-group[data-orientation="vertical"] {
    flex-flow: column nowrap;
    /* As wide as its longest label, so the items line up. */
    width: fit-content;
    max-width: 100%;
  }

  /* Sizes */
  .toggle-group[data-size="sm"] {
    --toggle-group--item--height: 2rem;
    --toggle-group--item--padding: 0.625rem;
    --toggle-group--item--radius: 0.375rem;
  }
  .toggle-group[data-size="lg"] {
    --toggle-group--item--height: 2.5rem;
    --toggle-group--item--padding: 1rem;
    --toggle-group--item--font-size: 1rem;
    --toggle-group--icon--size: 1.25rem;
  }

  /* Parts */
  .toggle-group > [data-slot="item"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--toggle-group--item--gap);
    box-sizing: border-box;
    /* A min-height rather than a height, so the item grows with larger text and a label that wraps. */
    min-width: var(--toggle-group--item--height);
    max-width: 100%;
    min-height: var(--toggle-group--item--height);
    margin: 0;
    padding: 0.125rem var(--toggle-group--item--padding);
    border: 1px solid var(--toggle-group--item--border-color);
    border-radius: var(--toggle-group--item--radius);
    background-color: transparent;
    color: inherit;
    font-family: inherit;
    font-size: var(--toggle-group--item--font-size);
    font-weight: 500;
    line-height: 1.25;
    text-align: center;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  .toggle-group[data-orientation="vertical"] > [data-slot="item"] {
    justify-content: flex-start;
    text-align: start;
  }
  /* The radio covers its item and can't be seen, so the whole item is the target, for a
     finger that explores the screen with a screen reader too. */
  .toggle-group [data-slot="control"] {
    appearance: none;
    position: absolute;
    inset: -1px;
    margin: 0;
    border-radius: inherit;
    opacity: 0;
    cursor: inherit;
  }
  .toggle-group [data-slot="leading"] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--toggle-group--icon--size);
    height: var(--toggle-group--icon--size);
  }
  .toggle-group [data-slot="leading"] > :slotted(*) {
    width: 100%;
    height: 100%;
  }
  .toggle-group [data-slot="label"] {
    /* Long labels wrap, and a word wider than the item breaks. */
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .toggle-group[data-icon-only] > [data-slot="item"] {
    padding-inline: 0;
    justify-content: center;
  }
  /* Out of view, and still the item's name. */
  .toggle-group[data-icon-only] [data-slot="label"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* States. Each one reads the attribute or the radio that exposes it, so what people see
     and what assistive technologies report can't drift apart. */
  @media (hover: hover) {
    .toggle-group > [data-slot="item"]:hover {
      background-color: var(--toggle-group--item--hover--background);
    }
  }
  .toggle-group > [data-slot="item"]:active {
    background-color: var(--toggle-group--item--active--background);
  }
  .toggle-group > [data-slot="item"]:is(:disabled, :has(> :disabled)) {
    background-color: transparent;
    opacity: 0.5;
    cursor: not-allowed;
  }
  /* After hover, active and disabled, so an item that's on keeps its look through all of them. */
  .toggle-group > [data-slot="item"]:is([aria-pressed="true"], :has(> :checked)) {
    border-color: var(--toggle-group--item--on--background);
    background-color: var(--toggle-group--item--on--background);
    color: var(--toggle-group--item--on--color);
  }
  .toggle-group > [data-slot="item"]:is(:focus-visible, :has(> :focus-visible)) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* On touch screens, each item is at least 44 × 44px, so a finger finds the right one. */
  @media (any-pointer: coarse) {
    .toggle-group > [data-slot="item"] {
      min-width: max(var(--toggle-group--item--height), 2.75rem);
      min-height: max(var(--toggle-group--item--height), 2.75rem);
    }
  }

  /* Forced colors mode drops the fills, so on is marked with system colors. */
  @media (forced-colors: active) {
    .toggle-group > [data-slot="item"]:is([aria-pressed="true"], :has(> :checked)) {
      /* We set a system color pair ourselves, so opt out, or the browser puts a
         Canvas backplate behind the label. */
      forced-color-adjust: none;
      border-color: Highlight;
      background-color: Highlight;
      color: HighlightText;
    }
    .toggle-group > [data-slot="item"]:is(:disabled, :has(> :disabled)) {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
    /* On and disabled: still filled, in the disabled color. */
    .toggle-group > [data-slot="item"]:is([aria-pressed="true"], :has(> :checked)):is(:disabled, :has(> :disabled)) {
      background-color: GrayText;
      color: Canvas;
    }
    .toggle-group > [data-slot="item"]:is(:focus-visible, :has(> :focus-visible)) {
      outline-color: Highlight;
    }
  }
}
</style>
