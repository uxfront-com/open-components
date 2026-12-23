<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-marks-example`: three text sizes, each with a mark and a label. */
const id = useId();
const sizes = ["Small", "Medium", "Large"];
const marks = sizes.map((label, value) => ({ value, label }));
const size = ref(1);
</script>

<template>
	<SliderExample>
		<div class="flex flex-col gap-1.5">
			<label :for="id">Text size</label>
			<Slider :id="id" v-model:value="size" :max="2" :marks="marks" :value-text="sizes[size]" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
