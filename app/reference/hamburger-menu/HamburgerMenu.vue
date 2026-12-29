<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";

export interface HamburgerMenuProps {
  /** The button's name. It's the same open and closed, since `aria-expanded` already says which one it is. */
  label?: string;
  /** Shows the name beside the bars. People find the button more easily with the word on it. */
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  /** `light` is for a light background and `dark` for a dark one, in every theme. `neutral` follows the theme. */
  color?: "light" | "dark" | "neutral";
}

const { label = "Menu", showLabel = false, size = "md", color = "neutral" } = defineProps<HamburgerMenuProps>();

/** Whether what it opens is open. With a popover, set it from the popover's `toggle` event. */
const open = defineModel<boolean>("open", { default: false });

const root = useTemplateRef<HTMLButtonElement>("root");

function onClick() {
  // Safari doesn't focus a button on a click, and what opens gives focus back to whatever had it.
  root.value?.focus({ preventScroll: true });
  open.value = !open.value;
}

onMounted(() => {
  if (import.meta.env.DEV) {
    const el = root.value;
    const named = el?.textContent?.trim() || el?.getAttribute("aria-label")?.trim() || el?.hasAttribute("aria-labelledby");
    if (el && !named) {
      console.warn("[HamburgerMenu] has no accessible name: give it a label, even when it only shows the bars.", el);
    }
  }
});
</script>

<!-- Every other attribute lands on the button: `popovertarget` and `aria-controls` for a list
     in place, and `aria-haspopup="dialog"` for a Drawer. -->
<template>
  <button
    ref="root"
    type="button"
    class="hamburger-menu"
    :aria-label="showLabel ? undefined : label"
    :aria-expanded="open"
    :data-size="size"
    :data-color="color"
    @click="onClick"
  >
    <span class="hamburger-menu-inner" aria-hidden="true" />
    <!-- The visible word is the name, so there's no `aria-label` to drift away from it. -->
    <span v-if="showLabel" data-slot="label">{{ label }}</span>
  </button>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The button's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .hamburger-menu {
    /* Set per size. The heights are the Button's, so the two line up in a header. */
    --hamburger-menu--height: 2.25rem;
    --hamburger-menu--padding: 0.4375rem;
    --hamburger-menu--font-size: 0.875rem;
    --hamburger-menu--bars--width: 1.25rem;
    --hamburger-menu--bars--gap: 0.375rem;

    --hamburger-menu--color: var(--color--neutral-text);
    --hamburger-menu--gap: 0.5rem;
    --hamburger-menu--radius: 0.375rem;
    --hamburger-menu--bars--thickness: 0.125rem;
    --hamburger-menu--bars--duration: 200ms;
    --hamburger-menu--hover--background: color-mix(in srgb, currentColor 8%, transparent);
    --hamburger-menu--active--background: color-mix(in srgb, currentColor 12%, transparent);

    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--hamburger-menu--gap);
    box-sizing: border-box;
    /* The least it can be, so it grows with larger text and never cuts the word off. */
    min-width: var(--hamburger-menu--height);
    min-height: var(--hamburger-menu--height);
    margin: 0;
    padding: 0.125rem var(--hamburger-menu--padding);
    /* Transparent, until forced colors mode draws it as the button's outline. */
    border: 1px solid transparent;
    border-radius: var(--hamburger-menu--radius);
    background-color: transparent;
    color: var(--hamburger-menu--color);
    font-family: inherit;
    font-size: var(--hamburger-menu--font-size);
    font-weight: 500;
    line-height: 1.25;
    vertical-align: middle;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  /* Sizes */
  .hamburger-menu[data-size="sm"] {
    --hamburger-menu--height: 2rem;
    --hamburger-menu--font-size: 0.75rem;
    --hamburger-menu--bars--width: 1rem;
    --hamburger-menu--bars--gap: 0.3125rem;
  }
  .hamburger-menu[data-size="lg"] {
    --hamburger-menu--height: 2.5rem;
    --hamburger-menu--font-size: 1rem;
    --hamburger-menu--bars--width: 1.5rem;
    --hamburger-menu--bars--gap: 0.4375rem;
  }

  /* Colors. The tokens follow `color-scheme`, so this fixes them all, the focus ring's too. */
  .hamburger-menu[data-color="light"] {
    color-scheme: light;
  }
  .hamburger-menu[data-color="dark"] {
    color-scheme: dark;
  }

  /* The bars: one element is the middle one, and draws the other two above and below it. */
  .hamburger-menu-inner,
  .hamburger-menu-inner::before,
  .hamburger-menu-inner::after {
    width: var(--hamburger-menu--bars--width);
    height: var(--hamburger-menu--bars--thickness);
    border-radius: 1px;
    background-color: currentColor;
    transition:
      transform var(--hamburger-menu--bars--duration) ease,
      opacity var(--hamburger-menu--bars--duration) ease;
  }
  .hamburger-menu-inner {
    position: relative;
    flex: none;
    /* The room the outer bars take, so they stay inside the button at every size. */
    margin-block: var(--hamburger-menu--bars--gap);
  }
  .hamburger-menu-inner::before,
  .hamburger-menu-inner::after {
    content: "";
    position: absolute;
    inset: 0 auto auto 0;
  }
  .hamburger-menu-inner::before {
    transform: translateY(calc(-1 * var(--hamburger-menu--bars--gap)));
  }
  .hamburger-menu-inner::after {
    transform: translateY(var(--hamburger-menu--bars--gap));
  }

  /* Open, the middle bar and the last one cross. The shape reads the attribute that exposes the
     state, so what people see and what screen readers say can't drift apart. */
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner {
    transform: rotate(45deg);
  }
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner::before {
    opacity: 0;
    transform: none;
  }
  .hamburger-menu[aria-expanded="true"] > .hamburger-menu-inner::after {
    transform: rotate(-90deg);
  }

  /* States. They change what's behind the bars and never fade the button, which would fade its
     focus ring too. */
  @media (hover: hover) {
    .hamburger-menu:hover:enabled {
      background-color: var(--hamburger-menu--hover--background);
    }
  }
  .hamburger-menu:active:enabled {
    background-color: var(--hamburger-menu--active--background);
  }
  .hamburger-menu:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .hamburger-menu:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* On touch screens, every size gets a hit area of at least 44 × 44px. */
  @media (any-pointer: coarse) {
    .hamburger-menu::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: max(100%, 2.75rem);
      height: max(100%, 2.75rem);
      translate: -50% -50%;
    }
  }

  /* The shape still changes, at once. */
  @media (prefers-reduced-motion: reduce) {
    .hamburger-menu-inner,
    .hamburger-menu-inner::before,
    .hamburger-menu-inner::after {
      transition: none;
    }
  }

  /* Forced colors mode takes backgrounds away, and the bars are one, so they opt out and use the
     system's own color for a button's text. */
  @media (forced-colors: active) {
    .hamburger-menu-inner,
    .hamburger-menu-inner::before,
    .hamburger-menu-inner::after {
      forced-color-adjust: none;
      background-color: ButtonText;
    }
    .hamburger-menu:disabled > .hamburger-menu-inner,
    .hamburger-menu:disabled > .hamburger-menu-inner::before,
    .hamburger-menu:disabled > .hamburger-menu-inner::after {
      background-color: GrayText;
    }
    .hamburger-menu:disabled {
      opacity: 1;
    }
    .hamburger-menu:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
