<script setup lang="ts">
import Button from "../button/Button.vue";

export interface PaginationItemProps {
  kind: "page" | "previous" | "next";
  /** The page a press goes to. */
  page: number;
  /** What people see: a page's number, or the words of Previous and Next. */
  label: string;
  /** The whole name, like "Page 3", when the label alone doesn't say enough. */
  ariaLabel?: string;
  /** Marks the current page, which can still be pressed. */
  current?: boolean;
  /** Stays in place and keeps its focus, and does nothing. */
  disabled?: boolean;
}

const { kind, page, label, ariaLabel, current = false, disabled = false } = defineProps<PaginationItemProps>();
</script>

<template>
  <!-- Focusable when disabled: people who press Next until the last page still have their focus on it. -->
  <Button
    variant="ghost"
    :disabled="disabled"
    focusable-when-disabled
    :label="label"
    :aria-label="ariaLabel"
    :aria-current="current ? 'page' : undefined"
    :data-kind="kind"
    :data-page="page"
  >
    <template v-if="kind === 'previous'" #leading>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m10 4-4 4 4 4" /></svg>
    </template>
    <template v-if="kind === 'next'" #trailing>
      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>
    </template>
  </Button>
</template>
