<script setup lang="ts">
import Skeleton from "~/reference/skeleton/Skeleton.vue";

/**
 * `::skeleton-text-example`: one line at a heading's size, and three lines of a paragraph.
 * Each takes its height from the text it's in. The first is a `<p>` with a heading's look,
 * since a heading with nothing but a skeleton in it has no name.
 */
</script>

<template>
	<SkeletonExample>
		<p role="status">Loading the article</p>
		<div class="flex flex-col gap-2">
			<p class="text-2xl font-semibold"><Skeleton class="w-3/4" /></p>
			<p><Skeleton :lines="3" /></p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SkeletonExample>
</template>
