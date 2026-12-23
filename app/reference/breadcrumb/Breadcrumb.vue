<script setup lang="ts">
import { computed } from "vue";
import Link from "../link/Link.vue";
import type { LinkProps } from "../link/Link.vue";

export interface BreadcrumbItem {
  /** The step's name. We recommend its page's own title. */
  label: string;
  /** The step's page, unique in the trail. Every step has one, the current page too. */
  href: string;
}

export interface BreadcrumbProps {
  /** The steps, from the top of the site down. The last one is the current page. */
  items: Array<BreadcrumbItem>;
  /** The navigation's name, for screen readers. They add the word "navigation" themselves. */
  label?: string;
  /** How many steps show before the ones after the first collapse. Two at the least, and all of them without it. */
  maxItems?: number;
  /** The name of the button for the collapsed steps. It says what's inside, since it's the same open and closed. */
  moreLabel?: string;
  size?: "sm" | "md" | "lg";
  /** The color of the steps, passed on to each Link. */
  color?: LinkProps["color"];
}

const {
  items,
  label = "Breadcrumb",
  maxItems = Number.POSITIVE_INFINITY,
  moreLabel = "More pages",
  size = "md",
  color = "primary",
} = defineProps<BreadcrumbProps>();

defineSlots<{
  /** A step's link, when it's your router's. Set `aria-current="page"` on it when `current` is true. */
  item?: (props: { item: BreadcrumbItem; current: boolean }) => unknown;
  /** What's between two steps, in place of the chevron. It's hidden from assistive technologies. */
  separator?: () => unknown;
}>();

// The first step always shows, then the button for the collapsed ones, then the last steps.
const trail = computed(() => {
  const hidden = items.length - Math.max(2, maxItems);
  const collapses = hidden > 0;
  return {
    first: items.slice(0, 1),
    collapsed: collapses ? items.slice(1, 1 + hidden) : [],
    last: items.slice(collapses ? 1 + hidden : 1),
  };
});
const isCurrent = (item: BreadcrumbItem) => item === items.at(-1);
</script>

<template>
  <nav class="breadcrumb" :aria-label="label" :data-size="size" :data-color="color">
    <!-- An ordered list, so screen readers say how many steps there are. role="list" keeps it
         a list in Safari, which drops the role from a list without markers. -->
    <ol data-slot="list" role="list">
      <li v-for="item in trail.first" :key="item.href" data-slot="item">
        <slot name="item" :item="item" :current="isCurrent(item)">
          <Link
            variant="standalone"
            :label="item.label"
            :href="item.href"
            :color="color"
            :aria-current="isCurrent(item) ? 'page' : undefined"
          />
        </slot>
      </li>
      <!-- Native, so the browser opens it with any input, and before any script runs. -->
      <li v-if="trail.collapsed.length" data-slot="item">
        <span data-slot="separator" aria-hidden="true">
          <slot name="separator">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
          </slot>
        </span>
        <details data-slot="more">
          <summary data-slot="trigger" :aria-label="moreLabel">…</summary>
          <ol data-slot="list" role="list">
            <li v-for="item in trail.collapsed" :key="item.href" data-slot="item">
              <span data-slot="separator" aria-hidden="true">
                <slot name="separator">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
                </slot>
              </span>
              <slot name="item" :item="item" :current="false">
                <Link variant="standalone" :label="item.label" :href="item.href" :color="color" />
              </slot>
            </li>
          </ol>
        </details>
      </li>
      <li v-for="item in trail.last" :key="item.href" data-slot="item">
        <span data-slot="separator" aria-hidden="true">
          <slot name="separator">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="m6 4 4 4-4 4" /></svg>
          </slot>
        </span>
        <slot name="item" :item="item" :current="isCurrent(item)">
          <Link
            variant="standalone"
            :label="item.label"
            :href="item.href"
            :color="color"
            :aria-current="isCurrent(item) ? 'page' : undefined"
          />
        </slot>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The breadcrumb's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .breadcrumb {
    --breadcrumb--font-size: 0.875rem;
    --breadcrumb--line-height: 1.25rem;
    /* The least height of a step and of the button, so each is at least 24px to press. */
    --breadcrumb--item--height: 1.5rem;
    /* The space on each side of a separator. */
    --breadcrumb--gap: 0.25rem;
    --breadcrumb--separator--size: 1rem;
    --breadcrumb--separator--color: color-mix(in srgb, currentColor 60%, transparent);
    --breadcrumb--trigger--color: var(--color--primary-text);
    --breadcrumb--current--color: currentColor;
    --breadcrumb--current--font-weight: 600;

    font-size: var(--breadcrumb--font-size);
    line-height: var(--breadcrumb--line-height);
  }
  .breadcrumb[data-color="neutral"] {
    --breadcrumb--trigger--color: currentColor;
  }
  .breadcrumb[data-size="sm"] {
    --breadcrumb--font-size: 0.75rem;
    --breadcrumb--line-height: 1rem;
    --breadcrumb--separator--size: 0.875rem;
  }
  .breadcrumb[data-size="lg"] {
    --breadcrumb--font-size: 1rem;
    --breadcrumb--line-height: 1.5rem;
    --breadcrumb--separator--size: 1.125rem;
  }

  /* The steps are boxes in a line of text, so the trail wraps between them, and the
     collapsed ones can join the same line once they're open. */
  .breadcrumb [data-slot="list"] {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* A long name wraps inside its step, beside its separator. The Link's own least width lets it
     shrink that far, and keeps a short name 24px wide, so nothing here sets another. */
  .breadcrumb [data-slot="item"] {
    display: inline-flex;
    align-items: flex-start;
    max-width: 100%;
    margin: 0;
    padding: 0;
    vertical-align: top;
  }

  /* As tall as a step's first line, and mirrored in right-to-left, whatever is in it. */
  .breadcrumb [data-slot="separator"] {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: var(--breadcrumb--separator--size);
    height: max(var(--breadcrumb--item--height), var(--breadcrumb--line-height));
    margin-inline: var(--breadcrumb--gap);
    color: var(--breadcrumb--separator--color);
    vertical-align: top;
  }
  .breadcrumb [data-slot="separator"]:dir(rtl) {
    scale: -1 1;
  }
  .breadcrumb [data-slot="separator"] > :deep(svg) {
    width: var(--breadcrumb--separator--size);
    height: var(--breadcrumb--separator--size);
  }

  /* The collapsed steps. The separator stays on the same line as their button. */
  .breadcrumb [data-slot="item"]:has(> [data-slot="more"]) {
    display: inline;
    white-space: nowrap;
  }
  /* Closed, it's a box as small as its button, since what it hides is still a block that
     would break the line. */
  .breadcrumb [data-slot="more"] {
    display: inline-block;
    vertical-align: top;
    white-space: normal;
  }
  /* Open, everything around the steps is inline, so they go on in the same line. */
  .breadcrumb [data-slot="more"][open],
  .breadcrumb [data-slot="more"] > [data-slot="list"] {
    display: inline;
  }
  /* A rule of its own, since a browser that doesn't know ::details-content drops the whole rule.
     It then shows the steps on a line of their own. */
  .breadcrumb [data-slot="more"][open]::details-content {
    display: inline;
  }
  .breadcrumb [data-slot="trigger"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: 1.5rem;
    height: max(var(--breadcrumb--item--height), var(--breadcrumb--line-height));
    border-radius: 0.125rem;
    color: var(--breadcrumb--trigger--color);
    vertical-align: top;
    list-style: none;
    cursor: pointer;
  }
  .breadcrumb [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  .breadcrumb [data-slot="trigger"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .breadcrumb [data-slot="trigger"]:hover {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  }

  /* The Link's own variables, set from the trail's. These selectors outrank the Link's,
     so they hold whichever stylesheet loads first. */
  .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep(.link) {
    --link--height: var(--breadcrumb--item--height);
  }
  /* The current page: heavier, in the color of the text around it, and with no underline until
     hover. It's the last step, so its heavier text moves nothing after it. */
  .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep([aria-current="page"]) {
    --link--color: var(--breadcrumb--current--color);
    --link--current--underline--thickness: 1px;

    font-weight: var(--breadcrumb--current--font-weight);
    text-decoration-line: none;
  }
  @media (hover: hover) {
    .breadcrumb [data-slot="list"] > [data-slot="item"] > :deep([aria-current="page"]:hover) {
      text-decoration-line: underline;
    }
  }

  @media (forced-colors: active) {
    .breadcrumb [data-slot="separator"] {
      color: CanvasText;
    }
    .breadcrumb [data-slot="trigger"] {
      color: LinkText;
    }
    .breadcrumb [data-slot="trigger"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
