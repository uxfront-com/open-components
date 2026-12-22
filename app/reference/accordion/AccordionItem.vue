<script setup lang="ts">
import { inject, nextTick, onMounted, useTemplateRef } from "vue";
import { accordionKey } from "./Accordion.vue";

export interface AccordionItemProps {
  /** The section's heading, when it's plain text. The `headingContent` slot takes precedence. */
  heading?: string;
}

const { heading } = defineProps<AccordionItemProps>();

/** Whether the section is open, which `v-model:open` binds. Without it, the section keeps its own state, and `open` is where it starts. */
const open = defineModel<boolean>("open", { default: false });

defineSlots<{
  /** What the section holds, which shows while it's open. */
  default?: () => unknown;
  /** The heading, when it's more than plain text. Nothing people can press goes in it, since the whole header is one control. */
  headingContent?: () => unknown;
}>();

const accordion = inject(accordionKey, undefined);

const root = useTemplateRef<HTMLDetailsElement>("root");
const trigger = useTemplateRef<HTMLElement>("trigger");

// Opening a section closes the one with the same `name`. If that one was above, everything moves
// up, and the header people just pressed can be off the screen. By the next frame the browser has
// opened and closed both, and hasn't drawn them yet, so people never see the header leave.
// `nearest` scrolls only when it has to, and leaves room for `scroll-padding`, like under a
// sticky header. Enter and Space are clicks too. Find in page and links scroll on their own.
function onPress() {
  if (!accordion?.name) {
    return;
  }
  requestAnimationFrame(() => {
    if (root.value?.open) {
      trigger.value?.scrollIntoView({ block: "nearest" });
    }
  });
}

// The browser opens and closes the section, for a press, a key, find in page, a link to
// something inside it, or another section with the same `name`. It fires `toggle` for all of
// them, a moment later, so `open` follows whichever it was. The event can come after the section
// is gone from the page, so this reads the element from it.
async function onToggle(event: Event) {
  const details = event.currentTarget as HTMLDetailsElement;
  open.value = details.open;

  // An app that binds `open` can keep it as it was, and the section then goes back to it.
  await nextTick();
  details.open = open.value;
}

onMounted(() => {
  const details = root.value;
  // The section works before this script loads, so people may have opened or closed it already.
  open.value = details?.open ?? open.value;

  if (import.meta.env.DEV && !trigger.value?.textContent?.trim()) {
    console.warn("[AccordionItem] has no heading: give it one that says what's inside.", details);
  }
});
</script>

<template>
  <!-- <summary> has its role, its state and its keys from the browser. A `role` or an `aria-expanded`
       of ours could only disagree with them, so there's neither. The chevron repeats the state for
       the eye, so it's hidden from assistive technologies.

       `open` is bound as an object, since Vue sets a plain `:open` again as it hydrates the
       server's markup, and that would close a section people had already opened. -->
  <details ref="root" class="accordion-item" :name="accordion?.name" v-bind="{ open }" @toggle="onToggle">
    <summary ref="trigger" data-slot="trigger" @click="onPress">
      <component :is="`h${accordion?.headingLevel ?? 3}`" data-slot="heading">
        <slot name="headingContent">{{ heading }}</slot>
      </component>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </summary>
    <div data-slot="content">
      <div data-slot="body">
        <slot />
      </div>
    </div>
  </details>
</template>

<style>
/* These styles aren't scoped, since the Accordion's variables live here too, beside what reads
   them. The layers are in Tailwind CSS's order. The Accordion's styles go in `components`, so
   they win over the resets in `base`, and give way to utilities and to any style outside a
   layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  /* On the Accordion, so one class on it restyles every section, and on a section without one. */
  .accordion,
  .accordion-item:not(.accordion .accordion-item) {
    /* Decoration: the headings and the icons mark the sections, so it doesn't need 3:1. */
    --accordion--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --accordion--padding-inline: 0.5rem;
    /* As tall as a finger needs, with one line of text. */
    --accordion--trigger--min-height: 2.75rem;
    --accordion--trigger--padding-block: 0.75rem;
    --accordion--trigger--hover--background: color-mix(in srgb, currentColor 6%, transparent);
    --accordion--icon--size: 1rem;
    --accordion--body--padding-block: 0.25rem 1rem;
    --accordion--duration: 200ms;

    box-sizing: border-box;
    min-width: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  /* Borders, since forced colors mode keeps them and drops backgrounds and shadows. */
  .accordion-item + .accordion-item {
    border-block-start: 1px solid var(--accordion--border-color);
  }

  /* The header. All of it is the control, and it grows with its heading. */
  .accordion-item > [data-slot="trigger"] {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    min-height: var(--accordion--trigger--min-height);
    padding: var(--accordion--trigger--padding-block) var(--accordion--padding-inline);
    cursor: pointer;
    /* The browser's own marker, which the icon replaces. */
    list-style: none;
  }
  .accordion-item > [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  .accordion-item > [data-slot="trigger"] > [data-slot="heading"] {
    flex: 1;
    /* Long words wrap rather than push the icon out. */
    min-width: 0;
    margin: 0;
    color: inherit;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
    overflow-wrap: break-word;
  }
  .accordion-item > [data-slot="trigger"] > [data-slot="icon"] {
    flex-shrink: 0;
    width: var(--accordion--icon--size);
    height: var(--accordion--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .accordion-item > [data-slot="content"] {
    /* Clips the body while the height moves, in a row that can get shorter than it. */
    min-height: 0;
    overflow: hidden;
  }
  .accordion-item > [data-slot="content"] > [data-slot="body"] {
    /* Inside the clip, so there's room for the focus ring of a link at the edge. */
    padding-block: var(--accordion--body--padding-block);
    padding-inline: var(--accordion--padding-inline);
    overflow-wrap: break-word;
  }

  /* States, all of them read from the browser's own. Down is closed, and up is open. */
  .accordion-item[open] > [data-slot="trigger"] > [data-slot="icon"] {
    rotate: 180deg;
  }
  .accordion-item > [data-slot="trigger"]:focus-visible {
    /* Inside the header, so the sections around it never cover it. */
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .accordion-item > [data-slot="trigger"]:hover {
      background-color: var(--accordion--trigger--hover--background);
    }
  }

  /* The height, on the box the browser wraps the content in, whose one row goes from nothing to
     as tall as the content. A closed section stays `content-visibility: hidden`, which is what
     keeps it from focus and from screen readers. A browser without ::details-content leaves
     this out, and opens and closes with no animation. */
  .accordion-item::details-content {
    display: grid;
    grid-template-rows: 0fr;
  }
  .accordion-item[open]::details-content {
    grid-template-rows: 1fr;
  }
  @media screen and (prefers-reduced-motion: no-preference) {
    .accordion-item > [data-slot="trigger"] > [data-slot="icon"] {
      transition: rotate var(--accordion--duration);
    }
    /* Not with a `name`: the section closing above would keep moving the header people pressed. */
    .accordion-item:not([name], [open])::details-content {
      /* The content stays drawn until it has closed. */
      transition:
        grid-template-rows var(--accordion--duration),
        content-visibility var(--accordion--duration) allow-discrete;
    }
    /* It grows for a press, when its header has the pointer or the focus. For a link into it or
       for find in page it opens at once, since the browser scrolls to the content right away,
       and content that's still growing would leave people somewhere else. */
    .accordion-item[open]:not([name])::details-content {
      transition: grid-template-rows 0s;
    }
    .accordion-item[open]:not([name]):has(> [data-slot="trigger"]:is(:hover, :focus))::details-content {
      transition-duration: var(--accordion--duration);
    }
  }

  /* On paper nobody can open a section, so they all print. */
  @media print {
    .accordion-item::details-content {
      grid-template-rows: 1fr;
      content-visibility: visible;
    }
  }

  /* With more contrast, the dividers are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .accordion-item + .accordion-item {
      --accordion--border-color: currentColor;
    }
  }

  /* Forced colors mode draws the dividers and the icon in the system's own colors, and the
     focus ring in Highlight. */
  @media (forced-colors: active) {
    .accordion-item > [data-slot="trigger"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
