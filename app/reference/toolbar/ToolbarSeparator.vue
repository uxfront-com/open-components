<script setup lang="ts">
import { inject } from "vue";
import { toolbarOrientationKey } from "./Toolbar.vue";

const orientation = inject(toolbarOrientationKey, () => "horizontal" as const);
</script>

<template>
  <!-- A line between tools, across the way the toolbar runs. It never takes focus, so the arrow
       keys pass it by. A separator is horizontal unless it says otherwise, so in a column it
       says nothing. -->
  <div class="toolbar-separator" role="separator" :aria-orientation="orientation() === 'vertical' ? undefined : 'vertical'" data-slot="separator" />
</template>

<style scoped>
@layer theme, base, components, utilities;

@layer components {
  .toolbar-separator {
    --toolbar--separator--color: color-mix(in srgb, var(--color--neutral-text) 60%, transparent);
    --toolbar--separator--thickness: 1px;

    align-self: stretch;
    flex-shrink: 0;
    /* A border, since forced colors mode keeps borders and drops backgrounds. */
    border: 0 solid var(--toolbar--separator--color);
    border-block-start-width: var(--toolbar--separator--thickness);
  }
  .toolbar-separator[aria-orientation="vertical"] {
    border-block-start-width: 0;
    border-inline-start-width: var(--toolbar--separator--thickness);
  }
}
</style>
