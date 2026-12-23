<script setup lang="ts">
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-values-example`: nothing done, some of it and all of it, each with a visible label and value. */
const id = useId();
const uploads = [
	{ name: "Documents", value: 0 },
	{ name: "Videos", value: 45 },
	{ name: "Photos", value: 100 },
];
</script>

<template>
	<ProgressExample>
		<div v-for="upload in uploads" :key="upload.name" class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="`${id}-${upload.name}`">{{ upload.name }}</span>
				<span class="tabular-nums">{{ upload.value }}%</span>
			</div>
			<Progress :aria-labelledby="`${id}-${upload.name}`" :value="upload.value" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
