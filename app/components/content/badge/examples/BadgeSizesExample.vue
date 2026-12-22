<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-sizes-example`: the five sizes, each the height of the Tag at that size. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
</script>

<template>
	<BadgeExample>
		<Badge v-for="size in sizes" :key="size" :size="size" label="New" />
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
