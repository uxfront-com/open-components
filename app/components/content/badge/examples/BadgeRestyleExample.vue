<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-restyle-example`: a badge restyled by a class that sets its variables. No inline styles. */
</script>

<template>
	<BadgeExample>
		<Badge class="restyle-badge" label="Beta">
			<template #leading><UIcon name="i-lucide-flask-conical" mode="svg" /></template>
		</Badge>
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>

<style>
/* Sets the badge's variables from outside its layer. */
.restyle-badge {
	--badge--radius: 0.25rem;
	--badge--gap: 0.375rem;
	--badge--background: color-mix(in srgb, var(--color--primary) 12%, transparent);
	--badge--color: var(--color--primary-text);
	--badge--border-color: currentColor;
}
</style>
