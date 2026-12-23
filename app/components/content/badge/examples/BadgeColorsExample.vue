<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-colors-example`: the seven colors, each with a word that says its status, so none relies on its color. */
</script>

<template>
	<BadgeExample>
		<Badge color="primary" label="New" />
		<Badge color="secondary" label="Pro" />
		<Badge color="neutral" label="Draft" />
		<Badge color="success" label="Paid" />
		<Badge color="info" label="In review" />
		<Badge color="warning" label="Due soon" />
		<Badge color="error" label="Overdue" />
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
