<script setup lang="ts">
import type { ProgressProps } from "~/reference/progress/Progress.vue";
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-colors-example`: the nine colors, each with its name. */
const id = useId();
const colors: Array<NonNullable<ProgressProps["color"]>> = [
	"primary",
	"secondary",
	"success",
	"info",
	"warning",
	"error",
	"neutral",
	"light",
	"dark",
];
</script>

<template>
	<ProgressExample>
		<div v-for="color in colors" :key="color" class="flex items-center gap-3">
			<span :id="`${id}-${color}`" class="w-20 shrink-0">{{ color }}</span>
			<Progress :aria-labelledby="`${id}-${color}`" :color="color" :value="60" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
