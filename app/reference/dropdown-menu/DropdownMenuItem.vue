<script setup lang="ts">
import { inject, useAttrs } from "vue";
import { dropdownMenuKey } from "./DropdownMenu.vue";

export interface DropdownMenuItemProps {
  /** Keeps it in the menu, where arrows and typing still reach it, but it does nothing. */
  disabled?: boolean;
  /** Marks an action that deletes or overwrites, like "Delete file", which is drawn in red. */
  destructive?: boolean;
  /**
   * The keyboard shortcut that does the same on the page, like "⌘E", shown at its end and read
   * as its description. The menu doesn't listen for it: the page does.
   */
  shortcut?: string;
}

const { disabled = false, destructive = false, shortcut } = defineProps<DropdownMenuItemProps>();

const emit = defineEmits<{
  /** It ran, from a click, a tap, `Enter` or `Space`. Never while it's disabled. */
  select: [];
}>();

defineSlots<{
  /** Its label, which is its whole name, like "Edit". */
  default: () => unknown;
  /** An icon before the label, hidden from assistive technologies, since the label says it all. */
  leading?: () => unknown;
}>();

const menu = inject(dropdownMenuKey);
const shortcutId = shortcut ? menu?.partId("shortcut") : undefined;

// The checkbox and radio items set their own role, which keeps the menu open as they change.
const attrs = useAttrs();
const checkable = () => attrs.role === "menuitemcheckbox" || attrs.role === "menuitemradio";

// Every way of running it comes here: a click, a tap, and Enter and Space, which a <button>
// turns into a click. A plain item gives focus to the trigger and closes first, then fires.
function onClick() {
  if (disabled) {
    return;
  }
  if (!checkable()) {
    menu?.close("select");
  }
  emit("select");
}

// Enter runs a checkbox or radio item and closes the menu, while Space and a click keep it
// open, so people can change several.
function onKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && checkable()) {
    event.preventDefault();
    if (!disabled) {
      emit("select");
      menu?.close("select");
    }
  }
}

// A mouse moving over an item focuses it, as in a native menu. Touch and a pen don't, since
// their pointer only passes over on its way to a tap.
function onPointermove(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  if (event.pointerType === "mouse" && document.activeElement !== el) {
    el.focus();
  }
}
</script>

<template>
  <!-- A <button>, so Enter and Space click it, and tabindex="-1", so only the trigger is in the
       tab order and the arrows move between items. Disabled with aria-disabled, never
       disabled, so it stays focusable and screen readers say it's there. -->
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    data-slot="item"
    :aria-disabled="disabled || undefined"
    :aria-describedby="shortcutId"
    :data-destructive="destructive || undefined"
    @click="onClick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
  >
    <span data-slot="mark" aria-hidden="true" />
    <span v-if="$slots.leading" data-slot="icon" aria-hidden="true"><slot name="leading" /></span>
    <span data-slot="label"><slot /></span>
    <!-- Hidden, so it isn't part of the name, which voice control users say, but read as the
         description, which aria-describedby takes from hidden text too. -->
    <kbd v-if="shortcut" :id="shortcutId" data-slot="shortcut" aria-hidden="true">{{ shortcut }}</kbd>
  </button>
</template>
