---
title: Toggle Group
description: How to build a toggle group that shows and says what's on, works from the keyboard and tells people when picking one turns the others off.
seo:
  title: "Accessible Toggle Group - Guidelines"
navigation:
  title: Overview
  category: Actions
---

Toggle groups put a few short choices side by side and act as soon as people press one, like Bold and Italic in an editor, or List and Board above a page of projects. Some let several be on and some only one, and the two look the same.

Think of an item that's on and looks just like the one under the pointer, a row of icons that a screen reader calls "button, button, button", or a view switch that never says the other view went off. Some people can't see what's on, some never hear it, and a long German label pushes the last item off a phone's screen.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/toggle-group/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a toggle group looks, from its parts, icons and sizes to the look that shows what's on, and what happens when its labels don't fit.
:::

:::card{to="/docs/components/toggle-group/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a toggle group behaves for every person, input and setting, so it's accessible, predictable, clear in every state and adaptive.
:::

:::card{to="/docs/components/toggle-group/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Toggle Group, with one consistent, typed API for one on or several, whose value is yours to bind and works in a form.
:::

:::card{to="/docs/components/toggle-group/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a toggle group, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Toggle Group from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can press the items and use the arrow keys as you read.

Inkline's Toggle Group has the standard's names for its props and its slot, and adds a `color` and a `variant`. The examples leave both at their defaults, `neutral` and `solid`.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Toggle Group with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/toggle-group/ax#deterministic).

::inkline-example{example="toggle-group/ToggleGroupPlayground" title="Toggle Group playground" controls :height="420"}
::

| Aspect   | One on                                                             | Several on, with `multiple`                       |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------- |
| Element  | A `<div>`, with a native radio in a `<label>` for each item        | A `<div>`, with a `<button>` for each item        |
| Role     | `radiogroup`                                                       | `group`                                           |
| Name     | `label`, or visible text through `ariaLabelledby`                  | The same                                          |
| Keyboard | One tab stop, and the arrow keys move and pick                     | A tab stop for each item, and `Space` or `Enter`  |
| States   | On, from `checked`, along with hover, held, focus and disabled     | On, from `aria-pressed`, along with the same four |
| Value    | A string, sent with its form                                       | An array, never sent                              |
| Pattern  | The APG's [Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) | The APG's [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), as a toggle |
| WCAG 2.2 | 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8 and 4.1.2, among others | The same                            |

Several groups and buttons for one thing, like the text they format, go together in a [Toolbar](/docs/components/toolbar). A question in a form, a set of panels and a single setting each have a component that fits better. [Toggle Group or something else?](/docs/components/toggle-group/ux#toggle-group-or-something-else) says which.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A toggle group meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Toggle Group, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like naming the option that means none, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like the group's name: the Toggle Group puts it where screen readers find it, as long as you write one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about a third of the rules rest on it and name the success criteria behind them. A few come from **HTML**, **WAI-ARIA** and the **APG**. The rest are our own **Open Components** rules, like keeping one item on.

A rule that asks for more than its criterion says **beyond**, like an item that's on never looking like one under the pointer. WCAG asks that people can tell on from off, and says nothing about hover.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/toggle-group/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/toggle-group/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/toggle-group/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/toggle-group/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from the Button's reference implementation into your theme too.

The tests are in `ToggleGroup.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [ToggleGroup.vue]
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
```

```ts [ToggleGroup.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import ToggleGroup from "./ToggleGroup.vue";

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "map", label: "Map" },
];
const styles = [
  { value: "bold", label: "Bold" },
  { value: "italic", label: "Italic" },
  { value: "underline", label: "Underline" },
];
const icon = () => h("svg");

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const on = () => screen.getAllByRole<HTMLInputElement>("radio").filter((item) => item.checked).map((item) => item.value);

// A form with a group in it, whose value the app binds, along with every value the app heard.
function renderForm(start: string | undefined, onReset?: (event: Event) => void) {
  const value = ref<string | Array<string> | undefined>(start);
  const heard: Array<unknown> = [];
  render({
    render: () =>
      h("form", { onReset }, [
        h(ToggleGroup, {
          options: views,
          name: "view",
          label: "View",
          modelValue: value.value,
          "onUpdate:modelValue": (next: string | Array<string> | undefined) => {
            heard.push(next);
            value.value = next;
          },
        }),
        h("button", { type: "reset" }, "Reset"),
      ]),
  });
  const form = document.querySelector("form")!;
  return { value, heard, form, sent: () => new FormData(form).get("view") };
}

// A reset is over once the browser has put the values back, which is after its event.
const settled = () =>
  new Promise((resolve) => {
    setTimeout(resolve);
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ToggleGroup", () => {
  it("toggle-group/one-on: is a radiogroup of native radios that share a name", () => {
    render(ToggleGroup, { props: { options: views, name: "view", label: "View", modelValue: "list" } });

    const group = screen.getByRole("radiogroup", { name: "View" });
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((item) => [item.tagName, item.type, item.name])).toEqual(views.map(() => ["INPUT", "radio", "view"]));
    expect(on()).toEqual(["list"]);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("toggle-group/one-on: makes up a name of its own without one, so two groups never share their radios", async () => {
    const user = userEvent.setup();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View" }),
        h(ToggleGroup, { options: [{ value: "day", label: "Day" }], label: "Range" }),
      ],
    });

    await user.click(radio("Board"));
    await user.click(radio("Day"));
    expect(radio("Board")).toBeChecked();
    expect(radio("Day")).toBeChecked();
    expect(radio("Board").name).toBeTruthy();
    expect(radio("Board").name).not.toBe(radio("Day").name);
  });

  it("toggle-group/several-on: is a group of buttons with aria-pressed, which never submit a form", () => {
    render(ToggleGroup, { props: { options: styles, multiple: true, label: "Text style", modelValue: ["bold"] } });

    const group = screen.getByRole("group", { name: "Text style" });
    const buttons = within(group).getAllByRole<HTMLButtonElement>("button");
    expect(buttons.map((item) => [item.tagName, item.type, item.getAttribute("aria-pressed")])).toEqual([
      ["BUTTON", "button", "true"],
      ["BUTTON", "button", "false"],
      ["BUTTON", "button", "false"],
    ]);
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("toggle-group/label-stays: keeps an item's label the same on and off", async () => {
    const user = userEvent.setup();
    render(ToggleGroup, { props: { options: styles, multiple: true, label: "Text style" } });

    const bold = button("Bold");
    await user.click(bold);
    expect(bold).toHaveAttribute("aria-pressed", "true");
    expect(bold).toHaveAccessibleName("Bold");
    expect(bold).toHaveTextContent(/^Bold$/);
  });

  it("toggle-group/group-name: takes its name from a label or from visible text, and its description from an ID", () => {
    render({
      render: () => [
        h("h2", { id: "view-heading" }, "How to show your tasks"),
        h("p", { id: "view-hint" }, "Only you see this"),
        h(ToggleGroup, { options: views, ariaLabelledby: "view-heading", ariaDescribedby: "view-hint" }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style" }),
      ],
    });

    const group = screen.getByRole("radiogroup", { name: "How to show your tasks" });
    expect(group).toHaveAccessibleDescription("Only you see this");
    expect(group).not.toHaveAttribute("aria-label");
    expect(screen.getByRole("group", { name: "Text style" })).not.toHaveAttribute("aria-labelledby");
  });

  it("toggle-group/item-name: names every item by its label, icon-only too", () => {
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", iconOnly: true }, { leading: icon }),
        h(ToggleGroup, { options: styles, label: "Text style", multiple: true, iconOnly: true }, { leading: icon }),
      ],
    });

    for (const { label } of views) {
      expect(radio(label)).toBeInTheDocument();
    }
    for (const { label } of styles) {
      expect(button(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("radiogroup")).toHaveAttribute("data-icon-only", "");
  });

  it("toggle-group/icons-hidden: hides icons from assistive technologies, and hands each one its option", () => {
    const { container } = render(ToggleGroup, {
      props: { options: views, label: "View" },
      slots: { leading: ({ option }: { option: { value: string } }) => h("svg", { "data-icon": option.value }) },
    });

    const icons = [...container.querySelectorAll('[data-slot="leading"]')];
    expect(icons.map((item) => item.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    expect(icons.map((item) => item.firstElementChild!.getAttribute("data-icon"))).toEqual(["list", "board", "map"]);
  });

  it("toggle-group/keeps-one-on: leaves the item that's on as it is when it's pressed again, and says nothing", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(ToggleGroup, { props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate } });

    await user.click(radio("List"));
    await user.keyboard(" ");
    expect(on()).toEqual(["list"]);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("toggle-group/all-can-be-off: turns the last one off with multiple", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(ToggleGroup, {
      props: { options: styles, multiple: true, label: "Text style", modelValue: ["bold"], "onUpdate:modelValue": onUpdate },
    });

    await user.click(button("Bold"));
    expect(onUpdate.mock.calls).toEqual([[[]]]);
  });

  it("toggle-group/disabled-inert: never focuses, presses or sends a disabled item", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render({
      render: () => [
        h("form", { "aria-label": "One" }, [
          h(ToggleGroup, {
            options: views.map((option) => ({ ...option, disabled: option.value === "board" })),
            name: "view",
            label: "View",
            modelValue: "board",
            "onUpdate:modelValue": onUpdate,
          }),
        ]),
        h(ToggleGroup, {
          options: styles.map((option) => ({ ...option, disabled: option.value === "italic" })),
          multiple: true,
          label: "Text style",
          "onUpdate:modelValue": onUpdate,
        }),
      ],
    });

    expect(radio("Board")).toBeDisabled();
    expect(new FormData(screen.getByRole<HTMLFormElement>("form")).has("view")).toBe(false);
    await user.click(screen.getByText("Board"));
    await user.click(button("Italic"));
    expect(onUpdate).not.toHaveBeenCalled();
    button("Bold").focus();
    await user.tab();
    expect(button("Underline")).toHaveFocus();
  });

  it("toggle-group/disabled-inert: disables every item while the group is", async () => {
    const user = userEvent.setup();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", modelValue: "list", disabled: true }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style", disabled: true }),
      ],
    });

    for (const item of [...screen.getAllByRole("radio"), ...screen.getAllByRole("button")]) {
      expect(item).toBeDisabled();
    }
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("toggle-group/form-value: sends the value that's on under its name, and nothing with multiple", async () => {
    const user = userEvent.setup();
    const { container } = render({
      render: () =>
        h("form", [
          h(ToggleGroup, { options: views, name: "view", label: "View" }),
          h(ToggleGroup, { options: styles, name: "style", multiple: true, label: "Text style", modelValue: ["bold"] }),
        ]),
    });
    const sent = () => [...new FormData(container.querySelector("form")!).entries()];

    expect(sent()).toEqual([]);
    await user.click(radio("Map"));
    expect(sent()).toEqual([["view", "map"]]);
  });

  describe("toggle-group/form-reset", () => {
    it("goes back to its first value, and the app hears it once, every time", async () => {
      const user = userEvent.setup();
      const { value, heard, sent } = renderForm("list");

      for (const pick of ["Board", "Map"]) {
        await user.click(radio(pick));
        heard.length = 0;
        await user.click(screen.getByRole("button", { name: "Reset" }));
        await settled();
        expect(on()).toEqual(["list"]);
        expect(sent()).toBe("list");
        expect(value.value).toBe("list");
        expect(heard).toEqual(["list"]);
      }
    });

    it("goes back to none when it started with none", async () => {
      const user = userEvent.setup();
      const { value, sent, form } = renderForm(undefined);

      await user.click(radio("Board"));
      form.reset();
      await settled();
      expect(on()).toEqual([]);
      expect(sent()).toBeNull();
      expect(value.value).toBeUndefined();
    });

    it("says nothing when nothing changed", async () => {
      const { heard, form } = renderForm("list");

      form.reset();
      await settled();
      expect(on()).toEqual(["list"]);
      expect(heard).toEqual([]);
    });

    it("changes nothing when the page cancels the reset", async () => {
      const user = userEvent.setup();
      const { value, heard, form } = renderForm("list", (event) => event.preventDefault());

      await user.click(radio("Board"));
      heard.length = 0;
      form.reset();
      await settled();
      expect(on()).toEqual(["board"]);
      expect(value.value).toBe("board");
      expect(heard).toEqual([]);
    });

    it("works without a binding, and leaves a group with multiple as it is", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () =>
          h("form", [
            h(ToggleGroup, { options: views, label: "View" }),
            h(ToggleGroup, { options: styles, multiple: true, label: "Text style" }),
          ]),
      });

      await user.click(radio("Board"));
      await user.click(button("Bold"));
      container.querySelector("form")!.reset();
      await settled();
      expect(on()).toEqual([]);
      expect(button("Bold")).toHaveAttribute("aria-pressed", "true");
      await user.click(radio("Board"));
      expect(on()).toEqual(["board"]);
    });
  });

  it("toggle-group/one-event: fires once for each change, with the new value", async () => {
    const user = userEvent.setup();
    const one = vi.fn();
    const several = vi.fn();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", "onUpdate:modelValue": one }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style", "onUpdate:modelValue": several }),
      ],
    });

    await user.click(screen.getByText("Board"));
    await user.keyboard("{ArrowDown}");
    expect(one.mock.calls).toEqual([["board"], ["map"]]);

    await user.click(button("Underline"));
    await user.click(button("Bold"));
    await user.click(button("Underline"));
    expect(several.mock.calls).toEqual([[["underline"]], [["underline", "bold"]], [["bold"]]]);
  });

  it("toggle-group/one-event: says nothing when the app sets the value", async () => {
    const onUpdate = vi.fn();
    const { rerender } = render(ToggleGroup, {
      props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate },
    });

    await rerender({ modelValue: "map" });
    expect(on()).toEqual(["map"]);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("toggle-group/value-shape: is a string, or an array with multiple, and never changes the array it was given", async () => {
    const user = userEvent.setup();
    const view = ref<string | Array<string> | undefined>("list");
    const style = ref<string | Array<string> | undefined>(["bold"]);
    const given = style.value;
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", modelValue: view.value, "onUpdate:modelValue": (next) => (view.value = next) }),
        h(ToggleGroup, {
          options: styles,
          multiple: true,
          label: "Text style",
          modelValue: style.value,
          "onUpdate:modelValue": (next) => (style.value = next),
        }),
      ],
    });

    await user.click(radio("Map"));
    await user.click(button("Italic"));
    expect(view.value).toBe("map");
    expect(style.value).toEqual(["bold", "italic"]);
    expect(given).toEqual(["bold"]);
  });

  it("toggle-group/value-shape: shows the value the app holds, even when the app refuses a change", async () => {
    const user = userEvent.setup();
    render(ToggleGroup, { props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": () => {} } });

    await user.click(radio("Board"));
    await nextTick();
    expect(on()).toEqual(["list"]);
  });

  it("toggle-group/root-attributes: puts attributes, classes and listeners on the group", async () => {
    const user = userEvent.setup();
    const onFocusin = vi.fn();
    render(ToggleGroup, {
      props: { options: views, label: "View" },
      attrs: { id: "view", class: "toolbar", dir: "rtl", "data-testid": "view", onFocusin },
    });

    const group = screen.getByRole("radiogroup");
    expect(group).toHaveClass("toggle-group", "toolbar");
    expect(group).toHaveAttribute("id", "view");
    expect(group).toHaveAttribute("dir", "rtl");
    expect(group).toHaveAttribute("data-testid", "view");
    await user.tab();
    expect(onFocusin).toHaveBeenCalledTimes(1);
  });

  it("toggle-group/first-render: has what's on in the server's markup", async () => {
    const one = await renderToString(createSSRApp({ render: () => h(ToggleGroup, { options: views, label: "View", modelValue: "board" }) }));
    const several = await renderToString(
      createSSRApp({ render: () => h(ToggleGroup, { options: styles, multiple: true, label: "Text style", modelValue: ["bold", "underline"] }) }),
    );

    expect([...one.matchAll(/<input[^>]*>/g)].map(([tag]) => /\schecked/.test(tag))).toEqual([false, true, false]);
    expect([...several.matchAll(/aria-pressed="(\w+)"/g)].map(([, pressed]) => pressed)).toEqual(["true", "false", "true"]);
  });

  it("toggle-group/works-without-script: keeps what people picked before the script loaded, and tells the app", async () => {
    const onUpdate = vi.fn();
    const app = () => createSSRApp({ render: () => h(ToggleGroup, { options: views, name: "view", label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate }) });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = await renderToString(app());

    radio("Map").checked = true;
    const client = app();
    client.mount(container);
    await nextTick();
    expect(onUpdate.mock.calls).toEqual([["map"]]);
    expect(warn).not.toHaveBeenCalled();
    client.unmount();
    container.remove();
  });

  it("toggle-group/deterministic-dom: renders the same markup for the same props, with its parts in a fixed order", async () => {
    const props = { options: views, name: "view", label: "View", modelValue: "list" };
    const options = { props, slots: { leading: icon } };
    const { container, rerender } = render(ToggleGroup, options);
    expect(render(ToggleGroup, options).container.innerHTML).toBe(container.innerHTML);

    const root = container.firstElementChild!;
    const slots = () => [...root.children].map((item) => [...item.children].map((part) => part.getAttribute("data-slot")));
    expect(slots()).toEqual(views.map(() => ["control", "leading", "label"]));
    const items = [...root.children];
    await rerender({ modelValue: "map", disabled: true });
    expect([...root.children]).toEqual(items);
  });

  it("toggle-group/data-attributes: mirrors its orientation and its size, and marks its parts", async () => {
    const { container, rerender } = render(ToggleGroup, { props: { options: views, label: "View" } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).not.toHaveAttribute("data-icon-only");
    expect(root).not.toHaveAttribute("aria-orientation");
    expect([...root.children].map((item) => item.getAttribute("data-slot"))).toEqual(["item", "item", "item"]);
    await rerender({ orientation: "vertical", size: "lg" });
    expect(root).toHaveAttribute("data-orientation", "vertical");
    expect(root).toHaveAttribute("data-size", "lg");
  });

  it("toggle-group/dev-warnings: warns about a group with no name, and about iconOnly with no icon", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(ToggleGroup, { props: { options: views, label: " " } });
    expect(warn.mock.calls.map(([message]) => message)).toEqual([expect.stringContaining("no accessible name")]);

    warn.mockClear();
    render(ToggleGroup, { props: { options: views, label: "View", iconOnly: true } });
    expect(warn.mock.calls.map(([message]) => message)).toEqual([expect.stringContaining("no leading slot")]);

    warn.mockClear();
    render(ToggleGroup, { props: { options: views, ariaLabelledby: "heading", iconOnly: true }, slots: { leading: icon } });
    expect(warn).not.toHaveBeenCalled();
  });
});
```
:::
::

## Sources

We read all of these on December 23, 2026.

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `radiogroup`, `group`, `aria-pressed` and which of them need a name
- [HTML Standard: The input element](https://html.spec.whatwg.org/multipage/input.html), for how radios form a group, what a form sends and what a reset does
- [WAI-ARIA Authoring Practices: Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), for toggle buttons and a label that stays the same
- [WAI-ARIA Authoring Practices: Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), for the keys, and how they change in a toolbar
- [WAI-ARIA Authoring Practices: Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [its example](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/), for when a set of controls is a toolbar, and for radios that look like toggle buttons
- [Understanding SC 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for icons, names and states
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the group's name
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for swapping the fill and the text, and the 3:1 that counts as a second sign
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the text and the states
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for narrow screens and small items
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [SC 3.2.2: On Input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html), for the keys, the ring and what a change may do
- [a11ysupport.io: aria-pressed](https://a11ysupport.io/tech/aria/aria-pressed_attribute) and [native radios](https://a11ysupport.io/tech/html/input(type-radio)_element), for what screen readers say. Some results are up to seven years old
- [Léonie Watson: Perceived affordances and the functionality mismatch](https://tink.uk/perceived-affordances-and-the-functionality-mismatch/), for the case against radios that look like buttons
- [Lea Verou: Button group](https://lea.verou.me/2022/07/button-group/), for how developers would build one, asked in 2022
- [Heydon Pickering: Building inclusive toggle buttons](https://www.smashingmagazine.com/2017/09/building-inclusive-toggle-buttons/), for labels that stay the same, and how screen readers read a group's name
- [Radix: Toggle Group](https://www.radix-ui.com/primitives/docs/components/toggle-group) and [its source](https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/toggle-group/src/toggle-group.tsx), and [React Aria: ToggleButtonGroup](https://react-spectrum.adobe.com/react-aria/ToggleButtonGroup.html) and [its source](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/button/useToggleButtonGroup.ts), which use a `radiogroup` with one on
- [Base UI: ToggleGroup's source](https://raw.githubusercontent.com/mui/base-ui/master/packages/react/src/toggle-group/ToggleGroup.tsx) and [Primer: SegmentedControl](https://primer.style/product/components/segmented-control/accessibility/), which use buttons
- [VA.gov: Button segmented](https://design.va.gov/components/button/button-segmented) and [Material 3: Segmented buttons](https://m3.material.io/components/segmented-buttons/guidelines), for how many options, short labels and keeping one on
- [eBay: Toggle button group](https://opensource.ebay.com/evo-web/components/toggle-button-group/accessibility), for why it isn't a replacement for radios in a form
