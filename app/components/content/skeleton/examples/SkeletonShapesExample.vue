<script setup lang="ts">
import Skeleton from "~/reference/skeleton/Skeleton.vue";

/**
 * `::skeleton-shapes-example`: the three shapes, in a post that's loading. A class sets the
 * size of the circle and the height of the block.
 */
</script>

<template>
	<SkeletonExample>
		<p role="status">Loading the post</p>
		<div class="flex items-center gap-3">
			<Skeleton shape="circle" class="w-12" />
			<div class="grow"><Skeleton :lines="2" /></div>
		</div>
		<Skeleton shape="block" class="h-32" />
		<template v-if="$slots.default" #code><slot /></template>
	</SkeletonExample>
</template>
