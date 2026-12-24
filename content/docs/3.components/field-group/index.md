---
title: Field Group
description: How to build a field group that joins inputs, selects and buttons into one bar, keeps every border and focus ring whole and fits a phone.
seo:
  title: "Accessible Field Group - Guidelines"
navigation:
  title: Overview
---

A field group joins separate controls that do one task together into one bar, like a currency, an amount and Convert, or Save with a menu of more ways to save. A [Field](/docs/components/field) is something else: it gives one control its label, hint and error, and it can go around a field group.

Joining controls looks like a line of CSS, and it's easy to get wrong. Think of a focus ring that the next button cuts in half, an error with three red sides, or two buttons that read as one. On a right-to-left page the round corners end up in the middle, and a popover inside the bar loses its own.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/field-group/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a field group looks, from its parts, text and sizes to the borders between its controls, and what it does when a row doesn't fit.
:::

:::card{to="/docs/components/field-group/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a field group behaves for every person, input and setting, from its name and labels to the keys, errors, overlays and small screens.
:::

:::card{to="/docs/components/field-group/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Field Group, with one small, typed API that joins the controls they already have and changes none of them.
:::

:::card{to="/docs/components/field-group/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a field group, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Field Group from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can type in the fields and tab from one control to the next as you read.

Inkline's Field Group has the standard's names for its props, and the same defaults. With Astro picked, the playground shows React. In the other examples, a Select is the browser's own `<select>` and the tooltip doesn't show, since Inkline's Astro preview runs no client code.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Field Group with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML, so it writes out the markup from the [DOM contract](/docs/components/field-group/ax#deterministic).

::inkline-example{example="field-group/FieldGroupPlayground" title="Field Group playground" controls :height="420"}
::

| Aspect   | Field Group                                                                                   |
| -------- | --------------------------------------------------------------------------------------------- |
| Element  | A `<div>` around the controls                                                                 |
| Role     | `group` when it has a name, and none otherwise                                                |
| Name     | `label`, or visible text through `ariaLabelledby`. Only when the controls' own names don't say what they do together |
| Controls | Inputs, Textareas, Selects, Comboboxes and Buttons, with short text and Badges                |
| Keyboard | None of its own. Each control is a tab stop and keeps its keys                                |
| States   | None of its own. Whichever control has focus, an error or the pointer is on top               |
| Layout   | A row that never wraps, a column, or a column that becomes a row on a wide screen             |
| Pattern  | None in the APG. A [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) is another pattern, with arrow keys |
| WCAG 2.2 | 1.3.1, 1.3.2, 1.4.10, 1.4.11, 2.4.7, 2.5.8, 3.3.1, 3.3.2 and 4.1.2                            |

Toggles, a label for one control and an icon in an input each have a pattern that fits better. [Field Group or something else?](/docs/components/field-group/ux#field-group-or-something-else) says which.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A field group meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Field Group, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like giving every control in it the same size, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like fitting at 320px: the Field Group can stack, as long as you pick the orientation that does.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and about half of the rules rest on it and name the success criteria behind them. A few name **HTML**, **WAI-ARIA** or the **APG**. The rest are our own **Open Components** rules, like controls of one size.

A rule that asks for more than its criterion says **beyond**, like the line between two solid buttons. WCAG encourages it, and doesn't ask for it.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/field-group/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/field-group/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/field-group/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/field-group/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

It joins the reference [Input](/docs/components/input#reference-implementation), [Textarea](/docs/components/textarea#reference-implementation), [Select](/docs/components/select#reference-implementation), [Combobox](/docs/components/combobox#reference-implementation), [Button](/docs/components/button#reference-implementation) and [Badge](/docs/components/badge#reference-implementation), which it finds by their class names. It reads the same theme tokens as the Button, so copy [`tokens.css`](/docs/components/button#reference-implementation) from there into your theme too.

The tests are in `FieldGroup.test.ts`, and mount a real Input and Button. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [FieldGroup.vue]
<script lang="ts">
export interface FieldGroupProps {
  /** Names the group for screen readers, like "Convert money", and gives it its role. Or point `ariaLabelledby` at visible text. */
  label?: string;
  /** The ID of the visible text that names the group, in place of `label`. */
  ariaLabelledby?: string;
  /** The ID of text that describes the group, which screen readers read after its name. */
  ariaDescribedby?: string;
  /** Joins the controls in a row or in a column. `responsive` is a column under 40rem, and a row from there up. */
  orientation?: "horizontal" | "vertical" | "responsive";
  /** Fills the width it's given. In a row, the buttons share it equally. */
  block?: boolean;
}
</script>

<script setup lang="ts">
import { computed } from "vue";

const { label, ariaLabelledby, ariaDescribedby, orientation = "horizontal", block = false } = defineProps<FieldGroupProps>();

defineSlots<{
  /** The controls, with the text, Badges and panels that go with them. */
  default?: () => unknown;
}>();

// No screen reader says anything for a group with no name, so it only gets the role with one.
const role = computed(() => (ariaLabelledby || label ? "group" : undefined));
</script>

<template>
  <div
    class="field-group"
    :role="role"
    :aria-label="ariaLabelledby ? undefined : label || undefined"
    :aria-labelledby="ariaLabelledby || undefined"
    :aria-describedby="ariaDescribedby || undefined"
    :data-orientation="orientation"
    :data-block="block ? '' : undefined"
  >
    <slot />
  </div>
</template>

<!-- Not scoped, since the controls it joins belong to the page. Every rule starts at .field-group,
     but the three that note the direction. -->
<style>
/* The same layer order as Tailwind CSS. The group's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

/* How it works: each child of the group learns whether a control comes before it and after it,
   and says so in variables. They're inherited, so the control reads them however deep it sits
   in the child, and squares its own corners. A panel clears them, so nothing in it changes.

   A child joins when it is a control, text or a Badge, or holds a control. One that's hidden
   doesn't, and neither does a panel (a popover, a menu, a tooltip or a dialog), or a wrapper
   with nothing else in it. */
@layer components {
  /* 1 where the direction is right to left, for everything inside. It's read from the attribute,
     since some builds turn :dir(rtl) into a list of languages. dir="auto" has nothing else to
     read, so keep :dir() in your build if you use it. */
  :where([dir="ltr"]) {
    --field-group--dir: 0;
  }
  :where([dir="rtl"], [dir="auto"]:dir(rtl)) {
    --field-group--dir: 1;
  }
  :where([dir="auto"]:dir(ltr)) {
    --field-group--dir: 0;
  }

  .field-group {
    /* Around the focus ring, so it shows on a neighbor of its own color. It's the color
       behind the group, so set it when the group sits on a card of another color. */
    --field-group--focus-band: Canvas;
    /* The line between two solid buttons, as a share of the label's color. */
    --field-group--line--strength: 80%;
    /* Text beside a control, like https://, and the outer corners of a Badge. */
    --field-group--text--padding: 0.75rem;
    --field-group--text--font-size: 0.875rem;
    --field-group--text--radius: 0.5rem;
    --field-group--text--border-color: color-mix(in srgb, currentColor 55%, transparent);
    --field-group--text--background: color-mix(in srgb, currentColor 6%, transparent);
    /* The least a Select and a Combobox take, so a short value shows next to their buttons. */
    --field-group--select--min-width: 6rem;
    --field-group--combobox--min-width: 8.5rem;
    /* 1 in a row and 0 in a column, so each rule below is written once for both. */
    --field-group--row: 1;
    /* 1 where the group runs right to left. Its children read it next to their own direction. */
    --field-group--rtl: var(--field-group--dir, 0);

    display: inline-flex;
    /* Never wraps: CSS can't tell which control starts a new line, so its corners would be wrong. */
    flex-flow: row nowrap;
    /* What's on top is only on top in the group, and never over the rest of the page. */
    isolation: isolate;
    box-sizing: border-box;
    max-width: 100%;
    vertical-align: middle;
    color: var(--color--neutral-text);
  }
  .field-group:is([data-orientation="vertical"], [data-orientation="responsive"]) {
    --field-group--row: 0;

    flex-direction: column;
  }
  .field-group[data-orientation="responsive"] {
    display: flex;
  }
  .field-group[data-block] {
    display: flex;
    width: 100%;
  }
  @media (min-width: 40rem) {
    .field-group[data-orientation="responsive"] {
      --field-group--row: 1;

      flex-direction: row;
    }
    .field-group[data-orientation="responsive"]:not([data-block]) {
      display: inline-flex;
    }
  }

  /* A child that joins. */
  .field-group
    > :where(
      :is(
        :is(.input, .textarea, .select, .combobox, .button, .badge, [data-slot="text"]),
        :has(
          > :is(.input, .textarea, .select, .combobox, .button):not([hidden]),
          > :not([popover], dialog, [hidden]) :is(.input, .textarea, .select, .combobox, .button):not([hidden], [hidden] *)
        )
      ):not([popover], dialog, [hidden])
    ) {
    --field-group--joined: 1;
    --field-group--after: 0;
    --field-group--before: 0;
    /* A touch area stops at its neighbor, and still reaches out on the other two sides. */
    --field-group--clip-x: clip;
    --field-group--clip-y: visible;
    --field-group--button--min-width: min-content;

    /* Everything after it comes after a control. */
    & ~ * {
      --field-group--after: 1;
    }
  }
  /* Every child but the last that joins, found with the same test, comes before a control. */
  .field-group
    > :where(
      :not(
        :nth-last-child(
          1 of
            :is(
              :is(.input, .textarea, .select, .combobox, .button, .badge, [data-slot="text"]),
              :has(
                > :is(.input, .textarea, .select, .combobox, .button):not([hidden]),
                > :not([popover], dialog, [hidden]) :is(.input, .textarea, .select, .combobox, .button):not([hidden], [hidden] *)
              )
            ):not([popover], dialog, [hidden])
        )
      )
    ) {
    --field-group--before: 1;
  }
  /* Logical sides follow the element's own direction, and a seam follows the group's. The two
     differ for https:// or an empty dir="auto" Textarea in a right-to-left group, so this is
     1 where an element's start is on the side of the group's end. */
  .field-group > *,
  .field-group :is(.input, .textarea > [data-slot="control"], .select, .combobox, .button) {
    --field-group--flip: calc(
      var(--field-group--dir, 0) * (1 - var(--field-group--rtl)) + (1 - var(--field-group--dir, 0)) * var(--field-group--rtl)
    );
  }

  /* Each one overlaps the one before by 1px, so every control keeps its four borders, and
     nothing moves when another one comes on top. */
  .field-group[data-orientation] > :not([popover], dialog) {
    margin-block-start: calc(-1px * var(--field-group--after, 0) * (1 - var(--field-group--row)));
    margin-inline-start: calc(-1px * var(--field-group--after, 0) * var(--field-group--row) * (1 - var(--field-group--flip)));
    margin-inline-end: calc(-1px * var(--field-group--after, 0) * var(--field-group--row) * var(--field-group--flip));
  }
  .field-group[data-orientation="vertical"] > * {
    --field-group--clip-x: visible;
    --field-group--clip-y: clip;
  }
  @media (max-width: 39.99rem) {
    .field-group[data-orientation="responsive"] > * {
      --field-group--clip-x: visible;
      --field-group--clip-y: clip;
    }
  }

  /* A solid button right after another, with up to two panels between them, and the one right
     before it. Both draw the line, so it shows whichever of the two is on top. */
  .field-group
    > :where(
      .button[data-variant="solid"],
      :has(> .button[data-variant="solid"], > :not([popover], dialog) .button[data-variant="solid"])
    ):where(:not([popover], dialog, [hidden])) {
    & + *,
    & + :where([popover], dialog, [hidden]) + *,
    & + :where([popover], dialog, [hidden]) + :where([popover], dialog, [hidden]) + * {
      --field-group--line-after: 1;
    }
  }
  .field-group
    > :where(:has(
      + .button[data-variant="solid"]:not([hidden]),
      + :not([popover], dialog, [hidden]) .button[data-variant="solid"],
      + :is([popover], dialog, [hidden]) + .button[data-variant="solid"]:not([hidden]),
      + :is([popover], dialog, [hidden]) + :not([popover], dialog, [hidden]) .button[data-variant="solid"],
      + :is([popover], dialog, [hidden]) + :is([popover], dialog, [hidden]) + .button[data-variant="solid"]:not([hidden]),
      + :is([popover], dialog, [hidden]) + :is([popover], dialog, [hidden]) + :not([popover], dialog, [hidden]) .button[data-variant="solid"]
    )) {
    --field-group--line-before: 1;
  }

  /* A panel belongs to the page, not to the group, and a button in a field belongs to the
     field. Neither one joins, so they lose everything the group says. */
  .field-group.field-group :is([popover], dialog),
  .field-group.field-group :is(.input, .textarea, .select, .combobox, .button) .button {
    --field-group--joined: initial;
    --field-group--after: initial;
    --field-group--before: initial;
    --field-group--line-after: initial;
    --field-group--line-before: initial;
    --field-group--clip-x: initial;
    --field-group--clip-y: initial;
    --field-group--button--min-width: initial;
  }

  /* What's on top: the control in use, then one in error, then the one under the pointer. One
     that's disabled is at the bottom, so its neighbor's border shows. */
  .field-group > * {
    z-index: 1;
  }
  .field-group
    > :where(
      .button:is(:disabled, [aria-disabled="true"]),
      :has(> .button:is(:disabled, [aria-disabled="true"])),
      :has([data-slot="control"]:disabled)
    ) {
    z-index: 0;
  }
  @media (hover: hover) {
    .field-group > :where(:hover:not(:disabled, [aria-disabled="true"])) {
      z-index: 2;
    }
  }
  .field-group > :where(:has([data-slot="control"][aria-invalid="true"])) {
    z-index: 3;
  }
  .field-group > :where(:focus-within) {
    z-index: 4;
  }

  /* Fields take the room that's left in a row, and buttons keep their width. */
  .field-group
    > :where(
      .input,
      .textarea,
      .select,
      .combobox,
      :has(
        > :is(.input, .textarea, .select, .combobox),
        > :not([popover], dialog) :is(.input, .textarea, .select, .combobox)
      )
    ) {
    flex-grow: 1;
    min-width: 0;
  }
  /* An Input can get as narrow as it has to. These two would lose their value to their buttons. */
  .field-group[data-orientation]
    > :where(.select, :has(> .select, > :not([popover], dialog) .select)):not([popover], dialog) {
    min-width: var(--field-group--select--min-width);
  }
  .field-group[data-orientation]
    > :where(.combobox, :has(> .combobox, > :not([popover], dialog) .combobox)):not([popover], dialog) {
    min-width: var(--field-group--combobox--min-width);
  }
  .field-group[data-block] > :where(.button, :has(> .button)) {
    flex: 1 1 0;
  }

  /* Text and Badges, which have no size of their own to match. */
  .field-group > [data-slot="text"] {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    padding: 0.125rem var(--field-group--text--padding);
    border: 1px solid var(--field-group--text--border-color);
    background-color: var(--field-group--text--background);
    font-size: var(--field-group--text--font-size);
    line-height: 1.25;
    white-space: nowrap;
  }

  /* Each control's own radius, which the corners below keep or square. */
  .field-group .input {
    --field-group--radius: var(--input--radius);
  }
  .field-group .textarea > [data-slot="control"] {
    --field-group--radius: var(--textarea--radius);
  }
  .field-group :is(.select, .combobox) {
    --field-group--radius: var(--select--radius);
  }
  .field-group .button {
    --field-group--radius: var(--button--radius);
  }
  .field-group > :is(.badge, [data-slot="text"]) {
    --field-group--radius: var(--field-group--text--radius);
  }

  /* The corners. In a row, the two on the side of the control before it are square, and the two
     on the side of the one after it. In a column, it's the two at its top, and the two under it.
     [data-orientation] is here so these win over the controls' own, whichever loads first. */
  .field-group[data-orientation]
    :is(.input, .textarea > [data-slot="control"], .select, .combobox, .button),
  .field-group[data-orientation] > :is(.badge, [data-slot="text"]) {
    /* What's at the element's own start and end in a row: 1 for a neighbor, and 0 for none. */
    --field-group--start: calc(
      var(--field-group--after, 0) * (1 - var(--field-group--flip)) + var(--field-group--before, 0) * var(--field-group--flip)
    );
    --field-group--end: calc(
      var(--field-group--before, 0) * (1 - var(--field-group--flip)) + var(--field-group--after, 0) * var(--field-group--flip)
    );

    border-start-start-radius: calc(
      var(--field-group--radius) *
        (1 - var(--field-group--start) * var(--field-group--row) - var(--field-group--after, 0) * (1 - var(--field-group--row)))
    );
    border-end-end-radius: calc(
      var(--field-group--radius) *
        (1 - var(--field-group--end) * var(--field-group--row) - var(--field-group--before, 0) * (1 - var(--field-group--row)))
    );
    border-start-end-radius: calc(
      var(--field-group--radius) *
        (1 - var(--field-group--end) * var(--field-group--row) - var(--field-group--after, 0) * (1 - var(--field-group--row)))
    );
    border-end-start-radius: calc(
      var(--field-group--radius) *
        (1 - var(--field-group--start) * var(--field-group--row) - var(--field-group--before, 0) * (1 - var(--field-group--row)))
    );
  }

  /* The line between two solid buttons, in the label's color. A solid button's border is
     transparent everywhere else, so 0% leaves it as it was. */
  .field-group[data-orientation] .button[data-variant="solid"] {
    border-block-start-color: color-mix(
      in srgb,
      currentColor calc(var(--field-group--line--strength) * var(--field-group--line-after, 0) * (1 - var(--field-group--row))),
      transparent
    );
    border-block-end-color: color-mix(
      in srgb,
      currentColor calc(var(--field-group--line--strength) * var(--field-group--line-before, 0) * (1 - var(--field-group--row))),
      transparent
    );
    border-inline-start-color: color-mix(
      in srgb,
      currentColor calc(var(--field-group--line--strength) * (var(--field-group--line-after, 0) * (1 - var(--field-group--flip)) + var(--field-group--line-before, 0) * var(--field-group--flip)) * var(--field-group--row)),
      transparent
    );
    border-inline-end-color: color-mix(
      in srgb,
      currentColor calc(var(--field-group--line--strength) * (var(--field-group--line-before, 0) * (1 - var(--field-group--flip)) + var(--field-group--line-after, 0) * var(--field-group--flip)) * var(--field-group--row)),
      transparent
    );
  }

  /* The band under the ring, 2px wider than it on both sides. In a panel it's 0px wide. */
  .field-group[data-orientation]
    :is(
      .input:has(> [data-slot="control"]:focus-visible),
      .textarea > [data-slot="control"]:focus-visible,
      :is(.select, .combobox):has(> [data-slot="control"]:focus-visible),
      .button:focus-visible
    ) {
    --field-group--band: 0 0 0 calc(6px * var(--field-group--joined, 0)) var(--field-group--focus-band);

    box-shadow: var(--field-group--band);
  }
  /* A field that's wrong and in use keeps its second pixel of border. */
  .field-group[data-orientation]
    :is(
      .input:has(> [data-slot="control"][aria-invalid="true"]:focus-visible),
      .textarea > [data-slot="control"][aria-invalid="true"]:focus-visible,
      :is(.select, .combobox):has(> [data-slot="control"][aria-invalid="true"]:focus-visible)
    ) {
    box-shadow: inset 0 0 0 1px var(--color--error-text), var(--field-group--band);
  }

  /* A button wraps its label when there's no room, and never gets narrower than its words. */
  .field-group[data-orientation] .button:not([data-icon-only], [data-variant="link"]) {
    min-width: var(--field-group--button--min-width, var(--button--height));
  }

  /* A neighbor on each side can cover 1px, so the smallest controls grow by 2px and keep
     24 × 24px to press. With a label, the least is one of 8px and the padding. */
  .field-group[data-orientation] .button[data-size="xs"][data-icon-only]:not([data-variant="link"]) {
    min-width: calc(1.5rem + 2px * var(--field-group--joined, 0) * var(--field-group--row));
  }
  .field-group[data-orientation] .button[data-size="xs"] > [data-slot="label"] {
    min-width: calc(0.5rem * var(--field-group--joined, 0));
  }
  .field-group[data-orientation] :is(.input, .select, .combobox, .button)[data-size="xs"] {
    min-height: calc(1.5rem + 2px * var(--field-group--joined, 0) * (1 - var(--field-group--row)));
  }
  @media (any-pointer: coarse) {
    .field-group[data-orientation] :is(.input, .select, .combobox, .button) {
      overflow: var(--field-group--clip-x, visible) var(--field-group--clip-y, visible);
    }
  }
}
</style>
```

```ts [FieldGroup.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h } from "vue";
import type { VNode } from "vue";
import { renderToString } from "vue/server-renderer";
import Button from "../button/Button.vue";
import Input from "../input/Input.vue";
import FieldGroup from "./FieldGroup.vue";

const controls = (): Array<VNode> => [
  h(Input, { "aria-label": "Amount to convert" }),
  h(Button, () => "Convert"),
];

const root = (container: Element) => container.firstElementChild!;

describe("field-group/role-with-name", () => {
  it("is a group named by its label, and its controls keep their own names", () => {
    render(FieldGroup, { props: { label: "Convert money" }, slots: { default: controls } });

    const group = screen.getByRole("group", { name: "Convert money" });
    expect(within(group).getByRole("textbox", { name: "Amount to convert" })).toBeVisible();
    expect(within(group).getByRole("button", { name: "Convert" })).toBeVisible();
  });

  it("takes its name from visible text with ariaLabelledby, which wins over label", () => {
    render({
      render: () => [
        h("h2", { id: "convert" }, "Convert money"),
        h(FieldGroup, { ariaLabelledby: "convert", label: "Something else" }, controls),
      ],
    });

    expect(screen.getByRole("group", { name: "Convert money" })).not.toHaveAttribute("aria-label");
  });

  it("is a group when only visible text names it", () => {
    render({
      render: () => [
        h("h2", { id: "convert" }, "Convert money"),
        h(FieldGroup, { ariaLabelledby: "convert" }, controls),
      ],
    });

    expect(screen.getByRole("group", { name: "Convert money" })).toBeVisible();
  });

  it("has no role without a name, and none with an empty one", async () => {
    const { container, rerender } = render(FieldGroup, { slots: { default: controls } });
    expect(root(container)).not.toHaveAttribute("role");
    expect(root(container)).not.toHaveAttribute("aria-label");

    await rerender({ label: "", ariaLabelledby: "" });
    expect(screen.queryByRole("group")).toBeNull();
    expect(root(container)).not.toHaveAttribute("aria-label");
    expect(root(container)).not.toHaveAttribute("aria-labelledby");
  });

  it("is described by the text ariaDescribedby points at", () => {
    render({
      render: () => [
        h(FieldGroup, { label: "Convert money", ariaDescribedby: "rate" }, controls),
        h("p", { id: "rate" }, "1 euro is 1.08 dollars"),
      ],
    });

    expect(screen.getByRole("group")).toHaveAccessibleDescription("1 euro is 1.08 dollars");
  });
});

describe("field-group/native-keys", () => {
  it("keeps a tab stop for each control, in the order of the code, and leaves the arrow keys alone", async () => {
    const onClick = vi.fn();
    render(FieldGroup, {
      props: { label: "Convert money", orientation: "vertical" },
      slots: { default: () => [h(Input, { "aria-label": "Amount" }), h(Button, { onClick }, () => "Convert"), h(Button, () => "Swap")] },
    });
    const user = userEvent.setup();

    await user.tab();
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("button", { name: "Convert" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
    await user.tab();
    expect(screen.getByRole("button", { name: "Swap" })).toHaveFocus();
  });
});

describe("field-group/native-disabled", () => {
  it("is disabled by a fieldset around it", () => {
    render({ render: () => h("fieldset", { disabled: true }, h(FieldGroup, null, controls)) });

    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

describe("field-group/root-attributes", () => {
  it("puts the attributes, classes and styles it's given on the group", () => {
    const { container } = render(FieldGroup, {
      attrs: { id: "convert", class: "wide", style: "margin: 1px", dir: "rtl", "data-test": "convert" },
      slots: { default: controls },
    });

    expect(root(container)).toHaveAttribute("id", "convert");
    expect(root(container)).toHaveClass("field-group", "wide");
    expect(root(container)).toHaveStyle({ margin: "1px" });
    expect(root(container)).toHaveAttribute("dir", "rtl");
    expect(root(container)).toHaveAttribute("data-test", "convert");
  });
});

describe("field-group/data-attributes", () => {
  it("mirrors its orientation and block as data attributes, which its styles read", async () => {
    const { container, rerender } = render(FieldGroup, { slots: { default: controls } });
    expect(root(container)).toHaveAttribute("data-orientation", "horizontal");
    expect(root(container)).not.toHaveAttribute("data-block");

    await rerender({ orientation: "responsive", block: true });
    expect(root(container)).toHaveAttribute("data-orientation", "responsive");
    expect(root(container)).toHaveAttribute("data-block", "");
  });
});

describe("field-group/deterministic-dom", () => {
  const group = () => h(FieldGroup, { label: "Convert money", orientation: "responsive" }, controls);

  // Each element with its attributes, which the server and the client write in different orders.
  const markup = (element: Element) =>
    [...element.querySelectorAll("*")].map((child) =>
      [child.tagName, ...[...child.attributes].map(({ name, value }) => `${name}="${value}"`).sort()].join(" "),
    );

  it("renders the same markup on the server as on the client, with the name in it and no generated IDs", async () => {
    const server = document.createElement("div");
    server.innerHTML = await renderToString(createSSRApp({ render: group }));
    const { container } = render({ render: group });

    expect(markup(server)).toEqual(markup(container));
    expect(server.querySelector('[role="group"]')).toHaveAttribute("aria-label", "Convert money");
    expect(server.querySelector("[id]")).toBeNull();
  });

  it("adds no element around the controls, and no attribute to them", () => {
    const { container } = render(FieldGroup, { slots: { default: controls } });
    const alone = render({ render: controls });

    expect([...root(container).children].map((child) => child.outerHTML)).toEqual(
      [...alone.container.children].map((child) => child.outerHTML),
    );
  });
});
```
:::
::

## Sources

We read all of these on December 23, 2026.

- [WAI-ARIA 1.2: group](https://www.w3.org/TR/wai-aria-1.2/#group), for the role, and what it doesn't support
- [HTML Standard: Form elements](https://html.spec.whatwg.org/multipage/form-elements.html), for `<fieldset disabled>`
- [WAI-ARIA Authoring Practices: Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), for when a set of controls is a toolbar, and for the second half of a split button
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the group's name and joined text
- [Understanding SC 1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for the order, and for a row that doesn't fit
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the ring, the error and the line between solid buttons
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for a ring that a neighbor covers. The second one is about the control, and not its ring
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for controls with no space between them
- [Understanding SC 3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [SC 3.3.2: Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for errors, labels and names
- WCAG's techniques [C40](https://www.w3.org/WAI/WCAG22/Techniques/css/C40), [ARIA17](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA17) and [G167](https://www.w3.org/WAI/WCAG22/Techniques/general/G167), for the two-color ring, when a group is too much, and a button that labels its field
- [CSS Logical Properties](https://drafts.csswg.org/css-logical/) and [MDN: :has()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has), for corners that follow the direction, and for finding a control in a wrapper
- [a11ysupport.io: group](https://a11ysupport.io/tech/aria/group_role) and [Adrian Roselli: Use Legend and Fieldset](https://adrianroselli.com/2022/07/use-legend-and-fieldset.html), for what screen readers say
- [GOV.UK: Text input](https://design-system.service.gov.uk/components/text-input/), for prefixes and suffixes
- [Primer: ButtonGroup](https://primer.style/product/components/button-group/accessibility/) and [shadcn: Button Group](https://ui.shadcn.com/docs/components/button-group), for the role, and for split buttons
- [Bootstrap: Input group](https://getbootstrap.com/docs/5.3/forms/input-group/) and [its source](https://raw.githubusercontent.com/twbs/bootstrap/main/scss/forms/_input-group.scss), for overlapping borders, and one error in a group
- [Nuxt UI: FieldGroup](https://ui.nuxt.com/docs/components/field-group) and [its source](https://raw.githubusercontent.com/nuxt/ui/v4/src/theme/field-group.ts), for overlapping borders, and a size on the group
