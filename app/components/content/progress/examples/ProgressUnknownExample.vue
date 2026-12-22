<script setup lang="ts">
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-unknown-example`: a long wait nobody can measure, with words that say what's happening and that people can leave. */
const id = useId();
</script>

<template>
	<ProgressExample>
		<div class="flex flex-col gap-1.5">
			<span :id="id">Preparing your export</span>
			<Progress :aria-labelledby="id" />
			<p class="text-muted">
				Collecting your files. You can close this page, and we'll email you when it's ready.
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
