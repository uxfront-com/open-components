<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-words-example`: a time of day, which is a number of minutes for the page and a time for people. */
const id = useId();
const minutes = ref(1170);
const time = computed(() => {
	const hours = Math.floor(minutes.value / 60);
	const rest = String(minutes.value % 60).padStart(2, "0");
	return `${hours % 12 || 12}:${rest} ${hours < 12 ? "AM" : "PM"}`;
});
</script>

<template>
	<SliderExample>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<label :for="id">Reminder</label>
				<span>{{ time }}</span>
			</div>
			<Slider
				:id="id"
				v-model:value="minutes"
				:min="480"
				:max="1320"
				:step="30"
				:value-text="time"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
