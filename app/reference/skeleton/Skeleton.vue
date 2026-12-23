<script setup lang="ts">
import { computed } from "vue";

export interface SkeletonProps {
  /** What it stands in for: lines of text, something round like an avatar, or a box like an image. */
  shape?: "text" | "circle" | "block";
  /** How many lines of text it draws. A circle and a block have none. */
  lines?: number;
}

const { shape = "text", lines = 1 } = defineProps<SkeletonProps>();

// A whole number of lines, and at least one. A count that isn't a number, or that never
// ends, is one line too, since the placeholder has to show something.
const lineCount = computed(() => (Number.isFinite(lines) ? Math.max(1, Math.floor(lines)) : 1));
</script>

<template>
  <!-- A <span>, so it can go inside a paragraph, where the text will be. It's hidden from
       assistive technologies, and the page's status message says what's loading. -->
  <span class="skeleton" aria-hidden="true" :data-shape="shape">
    <template v-if="shape === 'text'">
      <span v-for="line in lineCount" :key="line" data-slot="line" />
    </template>
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The skeleton's styles go in `components`, so they
   win over the resets in `base`, and give way to utilities and to any style outside a
   layer, like a class of yours that sets its size. */
@layer theme, base, components, utilities;

@layer components {
  .skeleton {
    /* See-through, so it has at least 1.4:1 on a page and on a card, in light and dark mode. */
    --skeleton--background: color-mix(in srgb, var(--color--neutral) 20%, transparent);
    --skeleton--radius: 0.25rem;

    display: block;
    box-sizing: border-box;
  }

  /* A line holds a zero-width space, so it's a real line of the text around it, and exactly
     as tall. The bar is painted over it and takes no room. */
  .skeleton > [data-slot="line"] {
    position: relative;
    display: block;
  }
  .skeleton > [data-slot="line"]::before {
    content: "\200b";
  }
  .skeleton > [data-slot="line"]::after {
    content: "";
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc(50% - 0.375em);
    block-size: 0.75em;
    border-radius: var(--skeleton--radius);
    background-color: var(--skeleton--background);
  }
  /* The last of several lines ends early, as in a paragraph. */
  .skeleton > [data-slot="line"]:last-child:not(:first-child) {
    inline-size: 60%;
  }

  /* A width is all a circle needs. */
  .skeleton[data-shape="circle"] {
    --skeleton--radius: 50%;

    flex-shrink: 0;
    width: 2.5rem;
    /* A row that stretches its items leaves it round, which it wouldn't with `auto`. */
    height: fit-content;
    aspect-ratio: 1;
  }
  /* A block fills its container, so it needs a height from there or from a class. */
  .skeleton[data-shape="block"] {
    --skeleton--radius: 0.375rem;

    width: 100%;
    height: 100%;
  }
  .skeleton:is([data-shape="circle"], [data-shape="block"]) {
    border-radius: var(--skeleton--radius);
    background-color: var(--skeleton--background);
  }

  /* Two pulses of 2 seconds, then it rests. Anything that moves for over 5 seconds beside
     other content needs a way to stop it. */
  @media (prefers-reduced-motion: no-preference) {
    .skeleton {
      animation: skeleton-pulse 2s ease-in-out 2;
    }
  }
  @keyframes skeleton-pulse {
    50% {
      opacity: 0.5;
    }
  }

  /* With more contrast, the fill has at least 3:1 and doesn't fade. */
  @media (prefers-contrast: more) {
    .skeleton {
      --skeleton--background: color-mix(in srgb, var(--color--neutral) 55%, transparent);

      animation: none;
    }
  }

  /* Forced colors mode drops every background but a system color. */
  @media (forced-colors: active) {
    .skeleton:is([data-shape="circle"], [data-shape="block"]),
    .skeleton > [data-slot="line"]::after {
      background-color: GrayText;
    }
  }
}
</style>
