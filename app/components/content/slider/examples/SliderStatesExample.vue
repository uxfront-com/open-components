<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-states-example`: a disabled slider, and one that's invalid with its message until the value is low enough. */
const id = useId();
const LIMIT = 80;
const load = ref(95);
const invalid = computed(() => load.value > LIMIT);
</script>

<template>
	<SliderExample>
		<div class="flex flex-col gap-1.5">
			<label :for="`${id}-brightness`">Brightness</label>
			<Slider :id="`${id}-brightness`" :value="40" value-text="40%" disabled />
			<p class="text-muted">Your screen sets it, from the light in the room.</p>
		</div>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<label :for="`${id}-load`">Battery limit</label>
				<span>{{ load }}%</span>
			</div>
			<Slider
				:id="`${id}-load`"
				v-model:value="load"
				:value-text="`${load}%`"
				:aria-invalid="invalid ? 'true' : undefined"
				:aria-describedby="invalid ? `${id}-error` : undefined"
			/>
			<p v-if="invalid" :id="`${id}-error`" class="text-(--color--error-text)">
				Pick {{ LIMIT }}% or less
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
