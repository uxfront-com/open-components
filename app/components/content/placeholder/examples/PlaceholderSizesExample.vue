<script setup lang="ts">
import Placeholder from "~/reference/placeholder/Placeholder.vue";

/**
 * `::placeholder-sizes-example`: a ratio, a `min-height`, and no size at all. The last one has
 * no label either, and still shows.
 */
</script>

<template>
	<PlaceholderExample>
		<div class="flex w-full max-w-sm flex-col gap-5">
			<Placeholder label="Video, 16:9" class="aspect-video" />
			<Placeholder label="Map" class="min-h-24" />
			<Placeholder />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PlaceholderExample>
</template>
