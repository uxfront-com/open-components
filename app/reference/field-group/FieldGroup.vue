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
