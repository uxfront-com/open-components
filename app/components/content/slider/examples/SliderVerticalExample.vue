<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-vertical-example`: two channels of a mixer, as tall as what holds them. */
const id = useId();
const channels = reactive([
	{ name: "Bass", level: 60 },
	{ name: "Treble", level: 35 },
]);
</script>

<template>
	<SliderExample>
		<div class="flex justify-center gap-10">
			<div
				v-for="channel in channels"
				:key="channel.name"
				class="flex flex-col items-center gap-1.5"
			>
				<span>{{ channel.level }}%</span>
				<div class="h-40">
					<Slider
						:id="`${id}-${channel.name}`"
						v-model:value="channel.level"
						orientation="vertical"
						:value-text="`${channel.level}%`"
					/>
				</div>
				<label :for="`${id}-${channel.name}`">{{ channel.name }}</label>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
