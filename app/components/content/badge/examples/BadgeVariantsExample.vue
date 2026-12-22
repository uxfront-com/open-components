<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-variants-example`: the four variants, from the most emphasis to the least. */
</script>

<template>
	<BadgeExample>
		<Badge color="success" label="Solid" />
		<Badge color="success" variant="outline" label="Outline" />
		<Badge color="success" variant="soft" label="Soft" />
		<Badge color="success" variant="subtle" label="Subtle" />
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
