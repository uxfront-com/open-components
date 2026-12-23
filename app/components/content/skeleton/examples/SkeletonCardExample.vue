<script setup lang="ts">
import Skeleton from "~/reference/skeleton/Skeleton.vue";

/**
 * `::skeleton-card-example`: a card's image, title and text, at the sizes the Card gives
 * them. It isn't a Card, whose heading would have no name until it loads.
 */
</script>

<template>
	<SkeletonExample>
		<p role="status">Loading the project</p>
		<div class="flex flex-col gap-3 overflow-hidden rounded-xl border border-muted pb-5">
			<Skeleton shape="block" class="aspect-video rounded-none" />
			<p class="px-5 text-base font-semibold"><Skeleton class="w-1/2" /></p>
			<p class="px-5"><Skeleton :lines="2" /></p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SkeletonExample>
</template>
