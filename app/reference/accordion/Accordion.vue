<script lang="ts">
import type { InjectionKey } from "vue";

export interface AccordionProps {
  /** The level of every section's heading, which fits the page's outline: 3 under a section's `<h2>`. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Opens one section at a time. The sections share it as their HTML `name`, so give each Accordion on a page its own. Leave it out, and people can open as many as they like. */
  name?: string;
}

/** What the Accordion shares with its sections, which they read from it rather than from props of their own. */
export interface AccordionContext {
  readonly headingLevel: NonNullable<AccordionProps["headingLevel"]>;
  readonly name: string | undefined;
}

export const accordionKey: InjectionKey<AccordionContext> = Symbol("Accordion");
</script>

<script setup lang="ts">
import { provide } from "vue";

const { headingLevel = 3, name } = defineProps<AccordionProps>();

defineSlots<{
  /** The sections, one AccordionItem for each. */
  default?: () => unknown;
}>();

// Getters, so the sections read the Accordion's props as they are on every render.
provide(accordionKey, {
  get headingLevel() {
    return headingLevel;
  },
  get name() {
    return name;
  },
});
</script>

<template>
  <div class="accordion">
    <slot />
  </div>
</template>
