<script setup lang="ts">
import Link from "../link/Link.vue";
import type { PaginationItemProps } from "./PaginationButton.vue";

export interface PaginationLinkProps extends PaginationItemProps {
  /** The page's address. */
  href: string;
}

const { kind, page, label, ariaLabel, href, current = false, disabled = false } = defineProps<PaginationLinkProps>();
</script>

<template>
  <!-- A disabled link has no href, which is how HTML turns one off. The role and the tabindex keep
       it a link that can hold focus, so people who follow Next to the last page don't lose their place. -->
  <Link
    variant="standalone"
    color="neutral"
    :href="disabled ? undefined : href"
    :role="disabled ? 'link' : undefined"
    :tabindex="disabled ? 0 : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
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
  </Link>
</template>
