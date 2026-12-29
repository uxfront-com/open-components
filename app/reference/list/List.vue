<script lang="ts">
/** One row. Your own fields can sit beside these, and the slots get them all. */
export interface ListItem {
  /** Tells the row from every other one in the list, and is what `current` holds. */
  id: string;
  /** What the row is about, like a person's name. It names the row's link, and it's all a row needs. */
  label: string;
  /** A line or two under the label. */
  description?: string;
  /** A short detail at the end of the row, like a time or a count. */
  meta?: string;
  /** Makes the label a link, and stretches it over the row. */
  href?: string;
}

export interface ListProps<Item extends ListItem = ListItem> {
  /** The rows, in the order they show. */
  items: Array<Item>;
  /** Names the list for screen readers, like "Members". A visible heading is better, through `ariaLabelledby`. */
  label?: string;
  /** The `id` of the heading that names the list, in place of `label`. */
  ariaLabelledby?: string;
  /** `ol` when the order means something, like a ranking. */
  element?: "ul" | "ol";
  /** The `id` of the row people are on. */
  current?: string;
  size?: "sm" | "md" | "lg";
  /** Draws a line between rows. It's decoration. */
  divided?: boolean;
}
</script>

<script setup lang="ts" generic="Item extends ListItem">
const { items, label, ariaLabelledby, element = "ul", current, size = "md", divided = false } = defineProps<ListProps<Item>>();

defineSlots<{
  /** A picture or an icon before the text. Hide it from screen readers when it repeats the label. */
  media?: (props: { item: Item }) => unknown;
  /** The label, when it's more than text: your router's link or a `<button>`, which stretches over the row too. */
  labelContent?: (props: { item: Item }) => unknown;
  /** The description, when it's more than text. */
  description?: (props: { item: Item }) => unknown;
  /** The detail at the end of the row, when it's more than text, like a Badge. */
  meta?: (props: { item: Item }) => unknown;
  /** One or two buttons that act on the row. They sit above the stretched link, so each does only its own job. */
  actions?: (props: { item: Item }) => unknown;
}>();
</script>

<template>
  <!-- Safari drops the role of a list without bullets, on purpose, unless it's set. -->
  <component
    :is="element"
    class="list"
    role="list"
    :aria-label="ariaLabelledby ? undefined : label"
    :aria-labelledby="ariaLabelledby"
    :data-size="size"
    :data-divided="divided ? '' : undefined"
  >
    <!-- Keyed by its id, so adding rows or changing the current one keeps the others, and the focus in them. -->
    <li v-for="item in items" :key="item.id" data-slot="item" :data-current="item.id === current ? '' : undefined">
      <div v-if="$slots.media" data-slot="media">
        <slot name="media" :item="item" />
      </div>
      <div data-slot="content">
        <div data-slot="label">
          <a v-if="item.href" data-slot="link" :href="item.href" :aria-current="item.id === current ? 'page' : undefined">
            <slot name="labelContent" :item="item">{{ item.label }}</slot>
          </a>
          <slot v-else name="labelContent" :item="item">{{ item.label }}</slot>
        </div>
        <div v-if="$slots.description || item.description" data-slot="description">
          <slot name="description" :item="item">{{ item.description }}</slot>
        </div>
      </div>
      <div v-if="$slots.meta || item.meta" data-slot="meta">
        <slot name="meta" :item="item">{{ item.meta }}</slot>
      </div>
      <div v-if="$slots.actions" data-slot="actions">
        <slot name="actions" :item="item" />
      </div>
    </li>
  </component>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The list's styles go in `components`, so a
   class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .list {
    --list--padding: 0.75rem;
    --list--gap: 0.75rem;
    --list--font-size: 0.875rem;
    --list--media--size: 2.5rem;
    /* The text's color at 75%, which has 4.5:1 on a pressed row too. */
    --list--muted-color: color-mix(in srgb, var(--color--neutral-text) 75%, transparent);
    /* A line between rows is decoration, since the space already separates them, so it doesn't need 3:1. */
    --list--divider--color: color-mix(in srgb, var(--color--neutral-text) 15%, transparent);
    --list--current--color: var(--color--primary);
    --list--radius: 0.375rem;

    /* Keeps the actions' z-index inside the list, so they can't cover a sticky header. */
    isolation: isolate;
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: var(--list--font-size);
    line-height: 1.5;
    list-style: none;
  }
  .list[data-size="sm"] {
    --list--padding: 0.5rem;
    --list--gap: 0.5rem;
    --list--font-size: 0.8125rem;
    --list--media--size: 1.75rem;
  }
  .list[data-size="lg"] {
    --list--padding: 1rem;
    --list--gap: 1rem;
    --list--font-size: 1rem;
    --list--media--size: 3rem;
  }

  .list > [data-slot="item"] {
    /* The containing block of the stretched link. */
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--list--gap);
    margin: 0;
    padding: var(--list--padding);
    border-radius: var(--list--radius);
  }
  .list[data-divided] {
    /* A tint with round corners would leave a gap at each end of a line. */
    --list--radius: 0;
  }
  /* A border of the row, so nothing extra lands in the list. */
  .list[data-divided] > [data-slot="item"] + [data-slot="item"] {
    border-block-start: 1px solid var(--list--divider--color);
  }

  /* Parts. The text gets the space the others leave, and wraps in it, however long a word is. */
  .list > [data-slot="item"] > [data-slot="content"] {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .list > [data-slot="item"] > :is([data-slot="media"], [data-slot="actions"]) {
    flex: none;
  }
  .list > [data-slot="item"] > [data-slot="media"] > :slotted(:is(svg, img)) {
    display: block;
    width: var(--list--media--size);
    height: var(--list--media--size);
    object-fit: cover;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] {
    font-weight: 500;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="description"],
  .list > [data-slot="item"] > [data-slot="meta"] {
    color: var(--list--muted-color);
  }
  /* It keeps to its words' width, up to a share of the row, so a long one wraps and leaves the label its space. */
  .list > [data-slot="item"] > [data-slot="meta"] {
    flex: none;
    max-width: 40%;
    font-size: 0.875em;
    overflow-wrap: anywhere;
  }
  .list > [data-slot="item"] > [data-slot="actions"] {
    display: flex;
    gap: 0.25rem;
  }

  /* The label's link or button, the List's own or one in the `labelContent` slot, stretches over
     the row with a pseudo-element. Pressing anywhere on the row presses it, and its name stays the label. */
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button)) {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    outline: none;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(button:enabled) {
    cursor: pointer;
  }
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button))::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: var(--list--radius);
  }
  /* Everything else people can press sits above it, so it does what it says and nothing more. */
  .list > [data-slot="item"] > [data-slot="actions"],
  .list > [data-slot="item"] > :is([data-slot="media"], [data-slot="meta"]) :deep(:is(a[href], button, input, select, textarea, summary, [tabindex])),
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="description"] :deep(:is(a[href], button, input, select, textarea, summary, [tabindex])) {
    position: relative;
    z-index: 1;
  }

  /* The current row's bar is a border, and only the current row has one. With forced colors, a
     transparent border on the other rows would show too, and a bar made of a background would be gone. */
  .list > [data-slot="item"][data-current]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    border-inline-start: 3px solid var(--list--current--color);
  }

  /* States. Only a row with a link or a button in its label has any, and the pointer has to be over
     that one, not over an action. The ring goes around the row, inside its edge, so no other row covers it. */
  .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button):focus-visible)::after {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .list > [data-slot="item"]:has(> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled):hover) {
      background-color: color-mix(in srgb, var(--color--neutral-text) 5%, transparent);
    }
  }
  .list > [data-slot="item"]:has(> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled):active) {
    background-color: color-mix(in srgb, var(--color--neutral-text) 10%, transparent);
  }

  /* With more contrast, the lines and the quieter text are drawn at full strength. */
  @media (prefers-contrast: more) {
    .list {
      --list--muted-color: var(--color--neutral-text);
      --list--divider--color: var(--color--neutral-text);
    }
  }

  /* Forced colors replace the tint, so the label is underlined under the pointer, and the bar and the ring take the system's colors. */
  @media (forced-colors: active) {
    .list > [data-slot="item"][data-current]::before {
      border-color: Highlight;
    }
    .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button):focus-visible)::after {
      outline-color: Highlight;
    }
    .list > [data-slot="item"] > [data-slot="content"] > [data-slot="label"] :deep(:is(a[href], button:enabled):hover) {
      text-decoration: underline;
    }
  }
}
</style>
