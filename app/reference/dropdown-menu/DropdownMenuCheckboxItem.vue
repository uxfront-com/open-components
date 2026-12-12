<script setup lang="ts">
import DropdownMenuItem from "./DropdownMenuItem.vue";

export interface DropdownMenuCheckboxItemProps {
  /** Keeps it in the menu, where arrows and typing still reach it, but it can't change. */
  disabled?: boolean;
  /** The shortcut that toggles it on the page, like "⌘H", read as its description. */
  shortcut?: string;
}

const { disabled = false, shortcut } = defineProps<DropdownMenuCheckboxItemProps>();

const emit = defineEmits<{
  /** It toggled, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

/** Whether it's checked, which `v-model:checked` binds. Without it, the item keeps its own. */
const checked = defineModel<boolean>("checked", { default: false });

defineSlots<{
  /** Its label, which is its whole name, like "Show archived". */
  default: () => unknown;
}>();

function toggle() {
  checked.value = !checked.value;
  emit("select");
}
</script>

<template>
  <!-- aria-checked is always "true" or "false", since a checkbox item with none is read as unchecked by some screen readers and as nothing by others. -->
  <DropdownMenuItem role="menuitemcheckbox" :aria-checked="String(checked)" :disabled :shortcut @select="toggle">
    <slot />
  </DropdownMenuItem>
</template>
