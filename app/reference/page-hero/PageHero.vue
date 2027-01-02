<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";

export interface PageHeroProps {
  /** Says what the page is about. It isn't `title`, which is an HTML attribute that shows a tooltip. */
  heading: string;
  /** The heading's level. Keep 1 when the hero names the page, and use 2 when the page has its `<h1>` somewhere else. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** `horizontal` puts the media beside the text, for as long as there's room for both. */
  orientation?: "vertical" | "horizontal";
  /** Where the text goes in a `vertical` hero. A `horizontal` one has its text at the start. */
  alignment?: "start" | "center" | "end";
  size?: "sm" | "md" | "lg";
}

const {
  heading,
  headingLevel = 1,
  orientation = "vertical",
  alignment = "center",
  size = "md",
} = defineProps<PageHeroProps>();

defineSlots<{
  /** A sentence or two under the heading. */
  default?: () => unknown;
  /** A short line above the heading, like "New". It's a paragraph, so it holds text or a Badge. */
  eyebrow?: () => unknown;
  /** Buttons and Links, with the main one first. */
  actions?: () => unknown;
  /** An image or a video. Its `alt`, its size and how soon it loads are yours to set. */
  media?: () => unknown;
}>();

const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  if (import.meta.env.DEV && !heading?.trim()) {
    console.warn("[PageHero] has no heading: give it one, since it's what says what the page is about.", root.value);
  }
});
</script>

<template>
  <!-- No name here, so it's no landmark: the heading already takes people to it. -->
  <section
    ref="root"
    class="page-hero"
    :data-orientation="orientation"
    :data-alignment="orientation === 'vertical' ? alignment : undefined"
    :data-size="size"
  >
    <div data-slot="content">
      <div data-slot="headline">
        <!-- A paragraph, since a second heading would be one more stop that says little by itself. -->
        <p v-if="$slots.eyebrow" data-slot="eyebrow">
          <slot name="eyebrow" />
        </p>
        <component :is="`h${headingLevel}`" data-slot="heading">{{ heading }}</component>
        <div v-if="$slots.default" data-slot="body">
          <slot />
        </div>
      </div>
      <div v-if="$slots.actions" data-slot="actions">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="$slots.media" data-slot="media">
      <slot name="media" />
    </div>
  </section>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The hero's styles go in `components`, so a class
   of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .page-hero {
    /* How wide the content gets. The hero stays as wide as its container, so its background does too. */
    --page-hero--width: 80rem;
    --page-hero--padding-block: 4rem;
    --page-hero--padding-inline: 1.5rem;
    /* Between the text and the media. */
    --page-hero--gap: 3rem;
    --page-hero--background: transparent;
    --page-hero--color: var(--color--neutral-text);
    --page-hero--font-size: 1.125rem;
    --page-hero--eyebrow--font-size: 0.875rem;
    --page-hero--heading--font-size: 2.5rem;
    /* Mixed from the hero's own color, so it follows any background you pair the two with. */
    --page-hero--body--color: color-mix(in srgb, currentColor 75%, transparent);
    /* Keeps a line under 80 characters, since most letters are narrower than a `0`. */
    --page-hero--body--max-width: 50ch;
    /* With less room than this for each of the two, the media goes under the text. */
    --page-hero--column--min-width: 20rem;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--page-hero--gap);
    box-sizing: border-box;
    /* In a grid or a flex row, it can get narrower than its content, rather than overflow. */
    min-width: 0;
    margin: 0;
    padding-block: var(--page-hero--padding-block);
    padding-inline: var(--page-hero--padding-inline);
    background: var(--page-hero--background);
    color: var(--page-hero--color);
    font-family: inherit;
    font-size: var(--page-hero--font-size);
    line-height: 1.5;
    text-align: center;
    /* Long words, like a German compound, wrap rather than overflow. */
    overflow-wrap: anywhere;
  }
  /* Once there's more room than the content takes, the margins share the rest, so it stays in the
     middle. They're on the parts since a percentage here is of the hero. In the hero's own padding,
     it would be of its container, which is wider than the hero in a flex row. */
  .page-hero > * {
    max-width: min(100%, var(--page-hero--width));
    margin-inline: max(0px, (100% - var(--page-hero--width)) / 2);
  }
  .page-hero[data-size="sm"] {
    --page-hero--padding-block: 2.5rem;
    --page-hero--gap: 2rem;
    --page-hero--font-size: 1rem;
    --page-hero--heading--font-size: 2rem;
  }
  .page-hero[data-size="lg"] {
    --page-hero--padding-block: 6rem;
    --page-hero--gap: 4rem;
    --page-hero--font-size: 1.25rem;
    --page-hero--heading--font-size: 3rem;
  }

  /* `start` and `end`, and never left and right, so a right-to-left page mirrors it. */
  .page-hero[data-alignment="start"] {
    align-items: start;
    text-align: start;
  }
  .page-hero[data-alignment="end"] {
    align-items: end;
    text-align: end;
  }

  /* Two equal columns, which become one when the room runs out. The room decides and not the
     screen, so it needs no media query. */
  .page-hero[data-orientation="horizontal"] {
    flex-flow: row wrap;
    text-align: start;
  }
  .page-hero[data-orientation="horizontal"] > * {
    flex: 1 1 var(--page-hero--column--min-width);
  }
  /* Side by side, only the outer sides have a margin. */
  .page-hero[data-orientation="horizontal"] > [data-slot="content"] {
    margin-inline-end: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="media"] {
    margin-inline-start: auto;
  }

  .page-hero > [data-slot="content"],
  .page-hero > [data-slot="content"] > [data-slot="headline"] {
    display: flex;
    flex-direction: column;
    align-items: inherit;
    gap: 2rem;
    box-sizing: border-box;
    min-width: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="content"] {
    align-items: start;
  }
  /* The lines that belong together are closer than the actions under them. */
  .page-hero > [data-slot="content"] > [data-slot="headline"] {
    gap: 1rem;
    max-width: 100%;
  }
  .page-hero [data-slot="headline"] > * {
    max-width: 100%;
    margin: 0;
  }
  .page-hero [data-slot="headline"] > [data-slot="eyebrow"] {
    font-size: var(--page-hero--eyebrow--font-size);
    font-weight: 500;
  }
  .page-hero [data-slot="headline"] > [data-slot="heading"] {
    color: inherit;
    font-size: var(--page-hero--heading--font-size);
    font-weight: 700;
    line-height: 1.15;
    /* Evens out the lines of a long title. */
    text-wrap: balance;
  }
  .page-hero [data-slot="headline"] > [data-slot="body"] {
    max-width: min(100%, var(--page-hero--body--max-width));
    color: var(--page-hero--body--color);
  }
  .page-hero [data-slot="body"] > :slotted(:first-child) {
    margin-block-start: 0;
  }
  .page-hero [data-slot="body"] > :slotted(:last-child) {
    margin-block-end: 0;
  }
  /* A plain link takes the hero's text color, since a theme's link color is picked for the page,
     and not for the hero's background. A link with a class, like a Button, keeps its look. Vue Router
     always adds a class, which is empty until the link leads to the page people are on. */
  .page-hero
    [data-slot="body"]
    :deep(a:is(:not([class]), [class=""], [class="router-link-active"], [class="router-link-active router-link-exact-active"])) {
    color: var(--page-hero--color);
    text-decoration-line: underline;
  }
  .page-hero > [data-slot="content"] > [data-slot="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: start;
    gap: 0.75rem;
  }
  .page-hero[data-alignment="center"] > [data-slot="content"] > [data-slot="actions"] {
    justify-content: center;
  }
  .page-hero[data-alignment="end"] > [data-slot="content"] > [data-slot="actions"] {
    justify-content: end;
  }

  /* As wide as the hero, and never as wide as a large image in it. */
  .page-hero > [data-slot="media"] {
    align-self: stretch;
    min-width: 0;
  }
  .page-hero[data-orientation="horizontal"] > [data-slot="media"] {
    align-self: center;
  }
  /* Inline, so an image narrower than the hero follows the text's alignment. */
  .page-hero > [data-slot="media"] :deep(:is(img, video)) {
    display: inline-block;
    max-width: 100%;
    height: auto;
    vertical-align: middle;
  }
}
</style>
