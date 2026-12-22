<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

/** `::badge-languages-example`: a count in German, and a status in Arabic, which mirrors in a right-to-left layout. */
</script>

<template>
	<BadgeExample>
		<p lang="de">Posteingang <Badge label="3" accessible-label="3 ungelesene Nachrichten" /></p>
		<p dir="rtl" lang="ar">
			<Badge color="success" variant="soft" label="مدفوع">
				<template #leading><UIcon name="i-lucide-check" mode="svg" /></template>
			</Badge>
		</p>
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
