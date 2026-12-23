<script setup lang="ts">
import type { SliderProps } from "~/reference/slider/Slider.vue";
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-sizes-example`: the five sizes, each with its name. */
const id = useId();
const sizes: Array<NonNullable<SliderProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
</script>

<template>
	<SliderExample>
		<div v-for="size in sizes" :key="size" class="flex items-center gap-3">
			<label :for="`${id}-${size}`" class="w-8 shrink-0">{{ size }}</label>
			<Slider :id="`${id}-${size}`" :size="size" :value="60" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
