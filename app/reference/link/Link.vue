<script setup lang="ts">
export interface LinkProps {
  /** The text, when it's plain text. The default slot takes precedence. */
  label?: string;
  /** Where the link goes. Without one, it's HTML's placeholder for a link: plain text that takes no focus. */
  href?: string;
  /** Only the browser's own keywords, since a window's name could open a new tab with no warning. */
  target?: "_self" | "_blank" | "_parent" | "_top";
  /** The words that end a link with `target="_blank"`, for another language. */
  newTabLabel?: string;
  /** `inline` sits in a sentence, underlined. `standalone` is for a place that already shows it's a link, like a menu. */
  variant?: "inline" | "standalone";
  /** `neutral` takes the color of the text around it. */
  color?: "primary" | "neutral";
}

const {
  label,
  href,
  target,
  newTabLabel = "(opens in new tab)",
  variant = "inline",
  color = "primary",
} = defineProps<LinkProps>();

defineSlots<{
  /** The label, when it's more than plain text. */
  default?: () => unknown;
  /** An icon before the label, hidden from assistive technologies. */
  leading?: () => unknown;
  /** An icon after the label, hidden from assistive technologies. */
  trailing?: () => unknown;
}>();
</script>

<template>
  <!-- `rel`, `download`, `hreflang`, `aria-current` and every listener land on the <a> as they are.
       It adds no `rel`, since browsers already give a new tab no opener. -->
  <a class="link" :href="href" :target="target" :data-variant="variant" :data-color="color">
    <span v-if="$slots.leading" data-slot="leading" aria-hidden="true">
      <slot name="leading" />
    </span>
    <span data-slot="label">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="$slots.trailing" data-slot="trailing" aria-hidden="true">
      <slot name="trailing" />
    </span>
    <!-- Visible words, so voice control users can say the whole name. The space before them is
         inside the string, where the template's formatting can't drop it. -->
    <span v-if="href !== undefined && target === '_blank'" data-slot="new-tab">{{ ` ${newTabLabel}` }}</span>
  </a>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The link's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .link {
    --link--color: var(--color--primary-text);
    --link--gap: 0.25em;
    --link--icon--size: 1em;
    --link--underline--thickness: 1px;
    --link--underline--offset: 0.2em;
    --link--hover--underline--thickness: 2px;
    --link--current--underline--thickness: 3px;

    /* It stays `display: inline`, so it wraps with its sentence, and its outline
       follows every line. A long address breaks where it has to. */
    overflow-wrap: break-word;
    border-radius: 0.125rem;
    color: var(--link--color);
    font: inherit;
    text-decoration: underline;
    text-decoration-thickness: var(--link--underline--thickness);
    text-underline-offset: var(--link--underline--offset);
  }
  .link[data-color="neutral"] {
    --link--color: currentColor;
  }

  /* On its own, so it has no sentence to be exempt in: at least 24 × 24px to press. The padding
     makes up what its line is missing, so a second line keeps the text's own spacing. */
  .link[data-variant="standalone"] {
    --link--height: 1.5rem;
    --link--hover--underline--thickness: 1px;

    display: inline-block;
    box-sizing: border-box;
    min-width: var(--link--height);
    max-width: 100%;
    padding-block: max(0px, (var(--link--height) - 1lh) / 2);
    text-decoration-line: none;
  }

  /* Parts */
  .link > [data-slot="leading"] {
    margin-inline-end: var(--link--gap);
  }
  .link > [data-slot="trailing"] {
    margin-inline-start: var(--link--gap);
  }
  .link > [data-slot="leading"] > :slotted(svg),
  .link > [data-slot="trailing"] > :slotted(svg) {
    display: inline-block;
    width: var(--link--icon--size);
    height: var(--link--icon--size);
    vertical-align: -0.125em;
  }

  /* States. An underline and an outline take no room, so none of them moves anything. */
  @media (hover: hover) {
    .link:hover {
      text-decoration-line: underline;
      text-decoration-thickness: var(--link--hover--underline--thickness);
    }
  }
  .link:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  /* After hover, so the current page keeps the thickest underline under the pointer too. */
  .link[aria-current]:not([aria-current="false"], [aria-current=""]) {
    text-decoration-line: underline;
    text-decoration-thickness: var(--link--current--underline--thickness);
  }
  /* Without an href, it isn't a link, so it doesn't look like one. */
  .link:not([href]) {
    color: inherit;
    text-decoration-line: none;
  }

  /* Forced colors mode keeps underlines, and draws links in LinkText. Focus is drawn in Highlight. */
  @media (forced-colors: active) {
    .link:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
