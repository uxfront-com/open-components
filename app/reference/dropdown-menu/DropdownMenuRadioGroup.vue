<script lang="ts">
import type { InjectionKey, Ref } from "vue";

/** The value its radio items check, and set. */
export const dropdownMenuRadioKey: InjectionKey<Ref<string | undefined>> = Symbol("DropdownMenuRadioGroup");
</script>

<script setup lang="ts">
import { provide } from "vue";
import DropdownMenuGroup from "./DropdownMenuGroup.vue";

export interface DropdownMenuRadioGroupProps {
  /** The heading shown over its items, like "Sort by", which names the group, so people hear what they're choosing. */
  label: string;
}

const { label } = defineProps<DropdownMenuRadioGroupProps>();

/** The checked item's value, which `v-model` binds. Without it, the group keeps its own. */
const value = defineModel<string>();

defineSlots<{
  /** Its radio items. */
  default: () => unknown;
}>();

provide(dropdownMenuRadioKey, value);
</script>

<template>
  <DropdownMenuGroup :label>
    <slot />
  </DropdownMenuGroup>
</template>
