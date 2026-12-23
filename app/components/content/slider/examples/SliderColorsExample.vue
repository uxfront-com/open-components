<script setup lang="ts">
import type { SliderProps } from "~/reference/slider/Slider.vue";
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-colors-example`: the nine colors, each with its name. */
const id = useId();
const colors: Array<NonNullable<SliderProps["color"]>> = [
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
	<SliderExample>
		<div v-for="color in colors" :key="color" class="flex items-center gap-3">
			<label :for="`${id}-${color}`" class="w-20 shrink-0">{{ color }}</label>
			<Slider :id="`${id}-${color}`" :color="color" :value="60" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
