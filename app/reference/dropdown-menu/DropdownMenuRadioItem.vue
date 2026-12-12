<script setup lang="ts">
import { computed, inject } from "vue";
import DropdownMenuItem from "./DropdownMenuItem.vue";
import { dropdownMenuRadioKey } from "./DropdownMenuRadioGroup.vue";

export interface DropdownMenuRadioItemProps {
  /** The value its group takes when it's checked. */
  value: string;
  /** Keeps it in the menu, where arrows and typing still reach it, but it can't be checked. */
  disabled?: boolean;
}

const { value, disabled = false } = defineProps<DropdownMenuRadioItemProps>();

const emit = defineEmits<{
  /** It was checked, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

defineSlots<{
  /** Its label, which is its whole name, like "Name". */
  default: () => unknown;
}>();

const group = inject(dropdownMenuRadioKey);
const checked = computed(() => group?.value === value);

function check() {
  if (group) {
    group.value = value;
  }
  emit("select");
}
</script>

<template>
  <DropdownMenuItem role="menuitemradio" :aria-checked="String(checked)" :disabled @select="check">
    <slot />
  </DropdownMenuItem>
</template>
