<script setup lang="ts">
import type { ProgressProps } from "~/reference/progress/Progress.vue";
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-sizes-example`: the five sizes, each with its name. */
const id = useId();
const sizes: Array<NonNullable<ProgressProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
</script>

<template>
	<ProgressExample>
		<div v-for="size in sizes" :key="size" class="flex items-center gap-3">
			<span :id="`${id}-${size}`" class="w-8 shrink-0">{{ size }}</span>
			<Progress :aria-labelledby="`${id}-${size}`" :size="size" :value="60" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
