<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-becomes-known-example`: a button that finds out how much there is to do, so the same bar shows a value. */
const id = useId();
const counted = ref(false);
const text = computed(() => (counted.value ? "12 of 40 files" : "Counting your files"));
</script>

<template>
	<ProgressExample>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="id">Preparing your export</span>
				<span>{{ text }}</span>
			</div>
			<Progress :aria-labelledby="id" :value="counted ? 12 : null" :max="40" :value-text="text" />
		</div>
		<div>
			<Button size="sm" variant="outline" @click="counted = !counted">
				{{ counted ? "Start over" : "Finish counting" }}
			</Button>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
