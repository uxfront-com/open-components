<script setup lang="ts">
import { inject } from "vue";
import { dropdownMenuKey } from "./DropdownMenu.vue";

export interface DropdownMenuGroupProps {
  /** The heading shown over its items, like "Sort by", which names the group. */
  label?: string;
}

const { label } = defineProps<DropdownMenuGroupProps>();

defineSlots<{
  /** Its items. */
  default: () => unknown;
}>();

const labelId = label ? inject(dropdownMenuKey)?.partId("group") : undefined;
</script>

<template>
  <div role="group" data-slot="group" :aria-labelledby="labelId">
    <!-- Shown, and named the group with, but hidden from assistive technologies, which would
         read it twice: once as text and again as the group's name. -->
    <div v-if="label" :id="labelId" data-slot="group-label" aria-hidden="true">{{ label }}</div>
    <slot />
  </div>
</template>
