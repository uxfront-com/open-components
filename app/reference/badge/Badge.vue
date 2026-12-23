<script setup lang="ts">
import { onMounted, useSlots, useTemplateRef } from "vue";

export interface BadgeProps {
  /** The visible text, when it's plain text. The default slot takes precedence. */
  label?: string;
  /** What screen readers read in place of the visible text, as a whole phrase, like "3 unread messages" for a "3". */
  accessibleLabel?: string;
  /** Shows only the leading icon. The label is hidden, but screen readers still read it. */
  iconOnly?: boolean;
  /** What the status means. The text has to say it too. */
  color?: "primary" | "secondary" | "neutral" | "success" | "info" | "warning" | "error";
  /** How much the badge stands out. */
  variant?: "solid" | "outline" | "soft" | "subtle";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const {
  label,
  accessibleLabel,
  iconOnly = false,
  color = "neutral",
  variant = "solid",
  size = "md",
} = defineProps<BadgeProps>();

defineSlots<{
  /** The visible text, when it's more than plain text. */
  default?: () => unknown;
  /** An icon before the text, hidden from assistive technologies. */
  leading?: () => unknown;
}>();

const slots = useSlots();
const root = useTemplateRef<HTMLElement>("root");

onMounted(() => {
  const el = root.value;
  if (import.meta.env.DEV && el) {
    const text = [...el.querySelectorAll(":scope > :not([data-slot='leading'])")].map((part) => part.textContent).join("");
    if (!text.trim()) {
      console.warn("[Badge] has no text, so screen readers can't say what it means: give it a label, even when it only shows an icon.", el);
    }
    if (iconOnly && !slots.leading) {
      console.warn("[Badge] is iconOnly without an icon, so it shows nothing: give it one in the leading slot.", el);
    }
  }
});
</script>

<template>
  <!-- A plain <span>, with no role, so it's read as part of what holds it, and it's valid in a
       button, a heading and a paragraph. It isn't a live region: the page announces changes. -->
  <span
    ref="root"
    class="badge"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    :data-icon-only="iconOnly ? '' : undefined"
  >
    <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
      <slot name="leading" />
    </span>
    <span data-slot="label" :aria-hidden="accessibleLabel ? 'true' : undefined">
      <slot>{{ label }}</slot>
    </span>
    <!-- Hidden text and not an aria-label, which a <span> with no role isn't allowed to have. -->
    <span v-if="accessibleLabel" data-slot="accessible-label">{{ accessibleLabel }}</span>
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The badge's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .badge {
    /* Set per size. */
    --badge--height: 1.5rem;
    --badge--padding: 0.5rem;
    --badge--gap: 0.25rem;
    --badge--font-size: 0.75rem;
    --badge--radius: 999px;
    --badge--icon--size: 0.875rem;
    /* Set per color, from the theme tokens. */
    --badge--fill: var(--color--neutral);
    --badge--fill-contrast: var(--color--neutral-contrast);
    --badge--text: var(--color--neutral-text);
    /* Set per variant, from the three above. */
    --badge--background: transparent;
    --badge--color: var(--badge--text);
    /* Transparent, until forced colors mode draws it as the badge's edge. */
    --badge--border-color: transparent;

    /* The containing block of the hidden text. */
    position: relative;
    /* inline-flex rather than inline, so a button's name doesn't run "Inbox" and "3" together. */
    display: inline-flex;
    /* In a row that's too narrow, the text around it gives way, so its own is never cut off. */
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: var(--badge--gap);
    box-sizing: border-box;
    /* A min-height in rem rather than a height, so the badge grows with larger text. As wide as
       it's tall at least, so a single digit is round. */
    min-height: var(--badge--height);
    min-width: var(--badge--height);
    padding-inline: var(--badge--padding);
    border: 1px solid var(--badge--border-color);
    border-radius: var(--badge--radius);
    background-color: var(--badge--background);
    color: var(--badge--color);
    font-family: inherit;
    font-size: var(--badge--font-size);
    font-weight: 500;
    /* Every digit is as wide, so a count that changes doesn't move what's next to it. */
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    white-space: nowrap;
    vertical-align: middle;
  }

  /* Sizes */
  .badge[data-size="xs"] {
    --badge--height: 1.125rem;
    --badge--padding: 0.25rem;
    --badge--font-size: 0.6875rem;
    --badge--icon--size: 0.75rem;
  }
  .badge[data-size="sm"] {
    --badge--height: 1.25rem;
    --badge--padding: 0.375rem;
    --badge--icon--size: 0.75rem;
  }
  .badge[data-size="lg"] {
    --badge--height: 1.75rem;
    --badge--padding: 0.5rem;
    --badge--font-size: 0.875rem;
    --badge--icon--size: 1rem;
  }
  .badge[data-size="xl"] {
    --badge--height: 2rem;
    --badge--padding: 0.625rem;
    --badge--font-size: 0.875rem;
    --badge--icon--size: 1rem;
  }

  /* Colors */
  .badge[data-color="primary"] {
    --badge--fill: var(--color--primary);
    --badge--fill-contrast: var(--color--primary-contrast);
    --badge--text: var(--color--primary-text);
  }
  .badge[data-color="secondary"] {
    --badge--fill: var(--color--secondary);
    --badge--fill-contrast: var(--color--secondary-contrast);
    --badge--text: var(--color--secondary-text);
  }
  .badge[data-color="success"] {
    --badge--fill: var(--color--success);
    --badge--fill-contrast: var(--color--success-contrast);
    --badge--text: var(--color--success-text);
  }
  .badge[data-color="info"] {
    --badge--fill: var(--color--info);
    --badge--fill-contrast: var(--color--info-contrast);
    --badge--text: var(--color--info-text);
  }
  .badge[data-color="warning"] {
    --badge--fill: var(--color--warning);
    --badge--fill-contrast: var(--color--warning-contrast);
    --badge--text: var(--color--warning-text);
  }
  .badge[data-color="error"] {
    --badge--fill: var(--color--error);
    --badge--fill-contrast: var(--color--error-contrast);
    --badge--text: var(--color--error-text);
  }

  /* Variants, from the most emphasis to the least */
  .badge[data-variant="solid"] {
    --badge--background: var(--badge--fill);
    --badge--color: var(--badge--fill-contrast);
  }
  .badge[data-variant="outline"] {
    --badge--border-color: color-mix(in srgb, currentColor 40%, transparent);
  }
  .badge[data-variant="soft"],
  .badge[data-variant="subtle"] {
    --badge--background: color-mix(in srgb, var(--badge--fill) 12%, transparent);
  }
  .badge[data-variant="subtle"] {
    --badge--border-color: color-mix(in srgb, currentColor 25%, transparent);
  }

  /* Parts */
  .badge > [data-slot="leading"] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--badge--icon--size);
    height: var(--badge--icon--size);
  }
  .badge > [data-slot="leading"] > :slotted(*) {
    width: 100%;
    height: 100%;
  }
  .badge[data-icon-only] {
    padding-inline: 0;
  }

  /* The accessible label, and an icon-only badge's label, are visually hidden, and still read. */
  .badge > [data-slot="accessible-label"],
  .badge[data-icon-only] > [data-slot="label"] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* With more contrast, borders are drawn in the text's color at full strength. */
  @media (prefers-contrast: more) {
    .badge[data-variant="outline"],
    .badge[data-variant="subtle"] {
      --badge--border-color: currentColor;
    }
  }

  /* Forced colors mode drops the background, so every badge keeps its edge in a system color. */
  @media (forced-colors: active) {
    .badge {
      --badge--border-color: CanvasText;
    }
  }
}
</style>
