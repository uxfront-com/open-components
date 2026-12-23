<script setup lang="ts">
import { computed, onMounted, useTemplateRef, watch } from "vue";

export interface ProgressProps {
  /** How much is done, in your own unit, like 3 files. Leave it out, or pass null, while nobody knows. */
  value?: number | null;
  /** How much there is to do, in the same unit, like 10 files. */
  max?: number;
  /** The value in words, when they say more than the percentage, like "3 of 10 files". */
  valueText?: string;
  /** Names the bar for screen readers. It isn't shown, so point `aria-labelledby` at visible text when there is some. */
  label?: string;
  color?: "primary" | "secondary" | "success" | "info" | "warning" | "error" | "neutral" | "light" | "dark";
  /** How tall the bar is. It's as wide as what holds it. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const { value, max = 100, valueText, label, color = "primary", size = "md" } = defineProps<ProgressProps>();

// The whole percentage that's done, or null while nobody knows. It's rounded down, so it says
// 100 only once the task is done. Multiplying first keeps 29 of 100 at 29, and rounding to 6
// decimals does the same for 0.29 of 1, which is 28.999999999999996 in floating point.
const percentage = computed(() => {
  if (typeof value !== "number" || !Number.isFinite(value) || !Number.isFinite(max) || max <= 0) {
    return null;
  }
  if (value >= max) {
    return 100;
  }
  const done = Math.floor(Number(((value * 100) / max).toFixed(6)));
  return Math.min(Math.max(done, 0), 99);
});

const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  if (!import.meta.env.DEV) {
    return;
  }
  const el = root.value;
  if (!el?.getAttribute("aria-label") && !el?.getAttribute("aria-labelledby")) {
    console.warn("[Progress] has no name, so screen readers can't say what's in progress: point aria-labelledby at visible text, or give it a label.", el);
  }
  watch(
    () => max,
    () => {
      if (!Number.isFinite(max) || max <= 0) {
        console.warn(`[Progress] has a max of ${max}, so it can't show a value: give it a number above 0.`, el);
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <!-- A <div> with the role, since a restyled <progress> lost its name or its value in several
       screen readers. It isn't a live region: the page says what starts, and how it ends. -->
  <div
    ref="root"
    class="progress"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percentage ?? undefined"
    :aria-valuetext="percentage === null ? undefined : valueText"
    :data-indeterminate="percentage === null ? '' : undefined"
    :data-color="color"
    :data-size="size"
    :style="percentage === null ? undefined : { '--progress--value': `${percentage}%` }"
  >
    <div class="progress-bar" data-slot="indicator" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The bar's styles go in `components`, so they win
   over the resets in `base`, and give way to utilities and to any style outside a layer,
   like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .progress {
    --progress--height: 0.5rem;
    --progress--radius: 999px;
    --progress--background: color-mix(in srgb, var(--color--neutral) 12%, transparent);
    --progress--indicator--background: var(--color--primary);

    /* As wide as what holds it, so a parent that shrinks to its content needs a width. */
    position: relative;
    box-sizing: border-box;
    width: 100%;
    height: var(--progress--height);
    overflow: hidden;
    border-radius: var(--progress--radius);
    background-color: var(--progress--background);
  }
  .progress > [data-slot="indicator"] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--progress--value);
    border-radius: inherit;
    background-color: var(--progress--indicator--background);
  }

  /* Sizes */
  .progress[data-size="xs"] {
    --progress--height: 0.25rem;
  }
  .progress[data-size="sm"] {
    --progress--height: 0.375rem;
  }
  .progress[data-size="lg"] {
    --progress--height: 0.75rem;
  }
  .progress[data-size="xl"] {
    --progress--height: 1rem;
  }

  /* Colors, each with 3:1 against the track in light and dark mode */
  .progress[data-color="secondary"] {
    --progress--indicator--background: var(--color--secondary);
  }
  .progress[data-color="success"] {
    --progress--indicator--background: var(--color--success);
  }
  .progress[data-color="info"] {
    --progress--indicator--background: var(--color--info);
  }
  /* The theme's amber is too faint on a light track, so light mode takes its text shade. */
  .progress[data-color="warning"] {
    --progress--indicator--background: light-dark(var(--color--warning-text), var(--color--warning));
  }
  .progress[data-color="error"] {
    --progress--indicator--background: var(--color--error);
  }
  .progress[data-color="neutral"] {
    --progress--indicator--background: var(--color--neutral);
  }
  /* Two grays, one lighter than the other, that work on both tracks. */
  .progress[data-color="light"] {
    --progress--indicator--background: light-dark(oklch(55.2% 0.016 285.938), oklch(77% 0.012 286));
  }
  .progress[data-color="dark"] {
    --progress--indicator--background: light-dark(oklch(37% 0.013 285.805), oklch(62% 0.015 286));
  }

  /* With no value, half a bar moves along the track. It moves by its logical start, so it
     mirrors in right-to-left layouts wherever the direction is set. */
  .progress[data-indeterminate] > [data-slot="indicator"] {
    inline-size: 50%;
    animation: progress-travel 1.5s linear infinite;
  }
  @keyframes progress-travel {
    from {
      inset-inline-start: -50%;
    }
    to {
      inset-inline-start: 100%;
    }
  }
  @keyframes progress-fade {
    50% {
      opacity: 0.4;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .progress:not([data-indeterminate]) > [data-slot="indicator"] {
      transition: inline-size 300ms ease-in-out;
    }
  }
  /* With reduced motion nothing travels. A bar standing still partway would look like a
     value, so it fills the track and fades in place. */
  @media (prefers-reduced-motion: reduce) {
    .progress[data-indeterminate] > [data-slot="indicator"] {
      inline-size: 100%;
      animation: progress-fade 1.6s ease-in-out infinite;
    }
  }

  /* Forced colors mode drops both backgrounds, so the track gets an outline and the fill a
     system color. */
  @media (forced-colors: active) {
    .progress {
      outline: 1px solid CanvasText;
    }
    .progress > [data-slot="indicator"] {
      background-color: Highlight;
    }
  }
}
</style>
