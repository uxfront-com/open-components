<script lang="ts">
/** The controls whose name a chip inside them is part of. */
const CONTROLS = "a, button, summary, [role='button'], [role='link'], [role='tab'], [role^='menuitem']";

/** What a screen reader gets from a node, close enough to look for a count in it. */
function spoken(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  const element = node as Element;
  if (node.nodeType !== Node.ELEMENT_NODE || element.getAttribute("aria-hidden") === "true") {
    return "";
  }
  // These replace everything inside the element.
  const label = element.getAttribute("aria-label") || element.getAttribute("alt");
  return label || [...element.childNodes].map(spoken).join(" ").trim() || (element.getAttribute("title") ?? "");
}

/** Whether what the chip marks, or the control around it, says the count in its name. */
function says(root: Element, count: string) {
  const scope = root.closest(CONTROLS) ?? root;
  // These take their name from elsewhere on the page, so there's nothing here to compare.
  if (scope.matches("[aria-labelledby]") || scope.querySelector("[aria-labelledby]")) {
    return true;
  }
  // As a whole number, so "5" isn't found in "15 unread", "1.5" or "5+".
  const text = count.trim().replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(`(?<!\\p{N}|\\p{N}[.,])${text}(?![\\p{N}+]|[.,]\\p{N})`, "iu").test(spoken(scope));
}
</script>

<script setup lang="ts">
import { onMounted, useTemplateRef, watch } from "vue";

export interface ChipProps {
  /** What the indicator shows, like "5" or "99+". Without it or `dot`, there's no indicator. */
  label?: string;
  /** Shows a dot when there's no `label`. */
  dot?: boolean;
  /** The corner it sits on. The start and the end follow the text's direction. */
  position?: "top-start" | "top-end" | "bottom-start" | "bottom-end";
  /** What it means. The name of what it marks has to say it too. */
  color?: "primary" | "secondary" | "neutral" | "success" | "info" | "warning" | "error";
  /** How much it stands out. */
  variant?: "solid" | "soft";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** The shape of what it marks, so the indicator sits on its edge. */
  shape?: "square" | "circle";
  /** Keeps the indicator inside the corner, for a parent that cuts off what overflows. */
  inset?: boolean;
}

const {
  label,
  dot = false,
  position = "top-end",
  color = "primary",
  variant = "solid",
  size = "md",
  shape = "square",
  inset = false,
} = defineProps<ChipProps>();

defineSlots<{
  /** What it marks, like a button. Its name says the count, or what the dot means. */
  default?: () => unknown;
}>();

if (import.meta.env.DEV) {
  const root = useTemplateRef<HTMLElement>("root");
  const check = () => {
    if (root.value && label && !says(root.value, label)) {
      console.warn(
        `[Chip] shows "${label}" and what it marks doesn't say it, so screen reader users miss it: put it in that element's name, like "Notifications, 5 unread".`,
        root.value,
      );
    }
  };
  onMounted(check);
  // Once the page shows the new count, so the new name is there to read.
  watch(() => label, check, { flush: "post" });
}
</script>

<template>
  <!-- Only spans, with no role, so it's valid around a button and around an icon inside one. It
       stays when there's nothing to show, so what it marks is never rebuilt and keeps its focus. -->
  <span ref="root" class="chip">
    <slot />
    <!-- Hidden, since what it marks says the count in its own name. It isn't a live region: the
         page announces changes. -->
    <span
      v-if="label || dot"
      data-slot="indicator"
      :data-position="position"
      :data-dot="label ? undefined : ''"
      :data-color="color"
      :data-variant="variant"
      :data-size="size"
      :data-shape="shape"
      :data-inset="inset ? '' : undefined"
      aria-hidden="true"
      >{{ label }}</span
    >
  </span>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The chip's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style of yours outside a layer. */
@layer theme, base, components, utilities;

@layer components {
  .chip {
    /* What the corners are measured from, as large as what it marks. It clips nothing. */
    position: relative;
    display: inline-flex;
    vertical-align: middle;
  }

  .chip > [data-slot="indicator"] {
    position: absolute;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border: 1px solid;
    border-radius: 999px;
    /* A ring in the page's color, so its edge has one color to contrast with, whatever it marks. */
    box-shadow: 0 0 0 2px Canvas;
    font-family: inherit;
    font-weight: 600;
    font-style: normal;
    font-variant-numeric: tabular-nums;
    letter-spacing: normal;
    line-height: 1;
    text-transform: none;
    white-space: nowrap;
    /* Presses go to what it marks. */
    pointer-events: none;
    user-select: none;
  }

  /* Sizes. Each height is a minimum in rem, so the indicator grows with larger text. The negative
     margin is half of it, which puts the indicator's middle, and not its edge, on the corner's
     point below. Only the two sides by the corner have an inset, so the other two do nothing. */
  .chip > [data-size="xs"] {
    min-width: 0.75rem;
    min-height: 0.75rem;
    margin: -0.375rem;
    padding-inline: 0.125rem;
    font-size: 0.5625rem;
  }
  .chip > [data-size="sm"] {
    min-width: 0.875rem;
    min-height: 0.875rem;
    margin: -0.4375rem;
    padding-inline: 0.125rem;
    font-size: 0.625rem;
  }
  .chip > [data-size="md"] {
    min-width: 1rem;
    min-height: 1rem;
    margin: -0.5rem;
    padding-inline: 0.1875rem;
    font-size: 0.6875rem;
  }
  .chip > [data-size="lg"] {
    min-width: 1.25rem;
    min-height: 1.25rem;
    margin: -0.625rem;
    padding-inline: 0.25rem;
    font-size: 0.75rem;
  }
  .chip > [data-size="xl"] {
    min-width: 1.5rem;
    min-height: 1.5rem;
    margin: -0.75rem;
    padding-inline: 0.3125rem;
    font-size: 0.875rem;
  }

  /* A dot has no text, so it's smaller than a count of the same size. */
  .chip > [data-dot] {
    padding: 0;
  }
  .chip > [data-dot][data-size="xs"] {
    min-width: 0.375rem;
    min-height: 0.375rem;
    margin: -0.1875rem;
  }
  .chip > [data-dot][data-size="sm"] {
    min-width: 0.5rem;
    min-height: 0.5rem;
    margin: -0.25rem;
  }
  .chip > [data-dot][data-size="md"] {
    min-width: 0.625rem;
    min-height: 0.625rem;
    margin: -0.3125rem;
  }
  .chip > [data-dot][data-size="lg"] {
    min-width: 0.75rem;
    min-height: 0.75rem;
    margin: -0.375rem;
  }
  .chip > [data-dot][data-size="xl"] {
    min-width: 0.875rem;
    min-height: 0.875rem;
    margin: -0.4375rem;
  }

  /* Corners. Each holds the indicator by its two outer sides, so a longer count grows inward. The
     point is 4px in from a square's corner, past the curve of the roundest Button's, which is 3.5px
     in, so a press in the middle lands on what it marks. */
  .chip > [data-position="top-start"] {
    inset-block-start: 0.25rem;
    inset-inline-start: 0.25rem;
  }
  .chip > [data-position="top-end"] {
    inset-block-start: 0.25rem;
    inset-inline-end: 0.25rem;
  }
  .chip > [data-position="bottom-start"] {
    inset-block-end: 0.25rem;
    inset-inline-start: 0.25rem;
  }
  .chip > [data-position="bottom-end"] {
    inset-block-end: 0.25rem;
    inset-inline-end: 0.25rem;
  }

  /* The corner of a circle's box is outside the circle. Its edge is 14.65% in from both sides, and
     the point is 1px further, so a press there can't round to the outside. */
  .chip > [data-shape="circle"][data-position="top-start"] {
    inset-block-start: calc(14.65% + 0.0625rem);
    inset-inline-start: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="top-end"] {
    inset-block-start: calc(14.65% + 0.0625rem);
    inset-inline-end: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="bottom-start"] {
    inset-block-end: calc(14.65% + 0.0625rem);
    inset-inline-start: calc(14.65% + 0.0625rem);
  }
  .chip > [data-shape="circle"][data-position="bottom-end"] {
    inset-block-end: calc(14.65% + 0.0625rem);
    inset-inline-end: calc(14.65% + 0.0625rem);
  }

  /* With no margin, all of it is inside what it marks, and 4px leaves room for the ring. */
  .chip > [data-slot="indicator"][data-size][data-inset] {
    margin: 0;
  }

  /* Colors. The fill is the color's own on `solid`, and a tint of it on `soft`, which is opaque,
     since a chip sits on other things. The edge takes the shade for text in both, since a fill
     like the warning's yellow is too light to see on white. */
  .chip > [data-variant="solid"][data-color="primary"] {
    border-color: var(--color--primary-text);
    background-color: var(--color--primary);
    color: var(--color--primary-contrast);
  }
  .chip > [data-variant="solid"][data-color="secondary"] {
    border-color: var(--color--secondary-text);
    background-color: var(--color--secondary);
    color: var(--color--secondary-contrast);
  }
  .chip > [data-variant="solid"][data-color="neutral"] {
    border-color: var(--color--neutral-text);
    background-color: var(--color--neutral);
    color: var(--color--neutral-contrast);
  }
  .chip > [data-variant="solid"][data-color="success"] {
    border-color: var(--color--success-text);
    background-color: var(--color--success);
    color: var(--color--success-contrast);
  }
  .chip > [data-variant="solid"][data-color="info"] {
    border-color: var(--color--info-text);
    background-color: var(--color--info);
    color: var(--color--info-contrast);
  }
  .chip > [data-variant="solid"][data-color="warning"] {
    border-color: var(--color--warning-text);
    background-color: var(--color--warning);
    color: var(--color--warning-contrast);
  }
  .chip > [data-variant="solid"][data-color="error"] {
    border-color: var(--color--error-text);
    background-color: var(--color--error);
    color: var(--color--error-contrast);
  }
  .chip > [data-variant="soft"][data-color="primary"] {
    background-color: color-mix(in srgb, var(--color--primary) 12%, Canvas);
    color: var(--color--primary-text);
  }
  .chip > [data-variant="soft"][data-color="secondary"] {
    background-color: color-mix(in srgb, var(--color--secondary) 12%, Canvas);
    color: var(--color--secondary-text);
  }
  .chip > [data-variant="soft"][data-color="neutral"] {
    background-color: color-mix(in srgb, var(--color--neutral) 12%, Canvas);
    color: var(--color--neutral-text);
  }
  .chip > [data-variant="soft"][data-color="success"] {
    background-color: color-mix(in srgb, var(--color--success) 12%, Canvas);
    color: var(--color--success-text);
  }
  .chip > [data-variant="soft"][data-color="info"] {
    background-color: color-mix(in srgb, var(--color--info) 12%, Canvas);
    color: var(--color--info-text);
  }
  .chip > [data-variant="soft"][data-color="warning"] {
    background-color: color-mix(in srgb, var(--color--warning) 12%, Canvas);
    color: var(--color--warning-text);
  }
  .chip > [data-variant="soft"][data-color="error"] {
    background-color: color-mix(in srgb, var(--color--error) 12%, Canvas);
    color: var(--color--error-text);
  }

  /* Forced colors mode drops the fill and the ring, and keeps the edge. A dot is filled in a
     system color, or it would be an empty ring. */
  @media (forced-colors: active) {
    .chip > [data-slot="indicator"][data-variant] {
      border-color: CanvasText;
    }
    .chip > [data-dot][data-variant][data-color] {
      background-color: CanvasText;
    }
  }
}
</style>
