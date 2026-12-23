<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Progress from "~/reference/progress/Progress.vue";

/**
 * `::progress-region-example`: a region that's busy, and described by its bar, until it has
 * loaded. The status message that says so sits outside the region.
 */
const id = useId();
const loading = ref(true);
</script>

<template>
	<ProgressExample>
		<section
			class="flex min-h-24 flex-col justify-center gap-1.5 rounded-md border border-muted p-4"
			aria-label="Sales report"
			:aria-busy="loading"
			:aria-describedby="loading ? id : undefined"
		>
			<Progress v-if="loading" :id="id" label="Loading the sales report" :value="45" />
			<template v-else>
				<p class="font-medium">128 orders this week</p>
				<p class="text-muted">12 more than last week.</p>
			</template>
		</section>
		<p role="status">
			{{ loading ? "Loading the sales report" : "Sales report loaded" }}
		</p>
		<div>
			<Button size="sm" variant="outline" @click="loading = !loading">
				{{ loading ? "Finish loading" : "Load again" }}
			</Button>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
