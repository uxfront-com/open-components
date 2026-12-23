<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Skeleton from "~/reference/skeleton/Skeleton.vue";

/**
 * `::skeleton-swap-example`: two lines of a skeleton that give way to two lines of text. The
 * button below the region doesn't move, and keeps its focus. The text is short enough to
 * take two lines on a phone and on a desktop.
 */
const loading = ref(true);
</script>

<template>
	<SkeletonExample>
		<section class="flex flex-col gap-1" aria-label="Your next trip" :aria-busy="loading">
			<p class="font-semibold">Your next trip</p>
			<p>
				<Skeleton v-if="loading" :lines="2" />
				<template v-else>
					Your train to Lisbon leaves on Friday at 9:40, from platform 4.
				</template>
			</p>
		</section>
		<p role="status">{{ loading ? "Loading your trip" : "Trip loaded" }}</p>
		<div>
			<Button size="sm" variant="outline" @click="loading = !loading">
				{{ loading ? "Finish loading" : "Load again" }}
			</Button>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SkeletonExample>
</template>
