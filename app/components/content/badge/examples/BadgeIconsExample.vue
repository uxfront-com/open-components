<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-icons-example`: an icon with text, and an icon only, which keeps its label as hidden text. Each name is written out, so the icons are in the static build. */
</script>

<template>
	<BadgeExample>
		<Badge color="success" variant="soft" label="Paid">
			<template #leading><UIcon name="i-lucide-check" mode="svg" /></template>
		</Badge>
		<Badge color="error" variant="soft" label="Overdue">
			<template #leading><UIcon name="i-lucide-triangle-alert" mode="svg" /></template>
		</Badge>
		<Badge color="info" label="Verified" icon-only>
			<template #leading><UIcon name="i-lucide-badge-check" mode="svg" /></template>
		</Badge>
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
