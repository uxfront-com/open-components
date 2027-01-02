<script setup lang="ts">
export interface PlaceholderProps {
  /** What will go here, like "Hero image", when it's plain text. The default slot takes its place. */
  label?: string;
}

const { label } = defineProps<PlaceholderProps>();

defineSlots<{
  /** What will go here, when it's more than plain text. */
  default?: () => unknown;
}>();
</script>

<template>
  <!-- A plain <div> with no role, so screen readers read the label as text, and say nothing
       without one. The label's <span> is always there, so the markup has one shape. -->
  <div class="placeholder">
    <span data-slot="label"><slot>{{ label }}</slot></span>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The placeholder's styles go in `components`, so
   they win over the resets in `base`, and give way to utilities and to any style outside
   a layer, like a class of yours that sets its height. */
@layer theme, base, components, utilities;

@layer components {
  .placeholder {
    /* On all four sides, so the box is there with no label and no size. */
    --placeholder--padding: 1rem;
    --placeholder--radius: 0.375rem;
    /* At least 3:1 on a page and on a card, since an empty box has only its edge to show. */
    --placeholder--border-color: color-mix(in srgb, var(--color--neutral) 55%, transparent);
    /* Faint enough to keep the label's contrast. */
    --placeholder--pattern--color: color-mix(in srgb, var(--color--neutral) 6%, transparent);

    /* No overflow here: clipping would cut a long label, and stop a box with a ratio from
       growing with it. */
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: var(--placeholder--padding);
    border: 1px dashed var(--placeholder--border-color);
    border-radius: var(--placeholder--radius);
    background-image: repeating-linear-gradient(
      -45deg,
      transparent 0 7px,
      var(--placeholder--pattern--color) 7px 8px
    );
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    text-align: center;
    /* A long word, like a German compound, wraps rather than overflows. */
    overflow-wrap: anywhere;
  }

  /* Browsers print no backgrounds unless people ask for them, so a dark page's pale edge
     would be white on white. This gray has over 3:1 on white paper and on a dark page. */
  @media print {
    .placeholder {
      --placeholder--border-color: oklch(55.2% 0.016 285.938);
    }
  }
}
</style>
