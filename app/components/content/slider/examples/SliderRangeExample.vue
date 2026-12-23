<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-range-example`: a price range whose thumbs keep $10 between them, with both prices beside its name. */
const id = useId();
const lowest = ref(20);
const highest = ref(80);
const labels = { start: "Lowest price", end: "Highest price" };
</script>

<template>
	<SliderExample>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="id">Price</span>
				<span>${{ lowest }} to ${{ highest }}</span>
			</div>
			<Slider
				v-model:start="lowest"
				v-model:end="highest"
				range
				:min-gap="10"
				:aria-labelledby="id"
				:labels="labels"
				:value-text="{ start: `$${lowest}`, end: `$${highest}` }"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
