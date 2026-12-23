<script setup lang="ts">
import Input from "~/reference/input/Input.vue";
import Slider from "~/reference/slider/Slider.vue";

/**
 * `::slider-exact-example`: a slider for a rough budget, and an Input for an exact one. The
 * slider moves as people drag. A typed amount counts once they leave the Input.
 */
const id = useId();
const MAX = 1000;
const budget = ref(400);
const typed = ref("400");
watch(budget, (amount) => {
	typed.value = String(amount);
});

function take() {
	const amount = Number(typed.value.trim() || Number.NaN);
	if (Number.isFinite(amount)) {
		budget.value = Math.min(MAX, Math.max(0, Math.round(amount)));
	}
	typed.value = String(budget.value);
}
</script>

<template>
	<SliderExample>
		<div class="flex flex-col gap-1.5">
			<label :for="id">Budget, up to $1,000</label>
			<div class="flex items-center gap-4">
				<Slider v-model:value="budget" aria-label="Budget" :max="MAX" :value-text="`$${budget}`" />
				<Input :id="id" v-model="typed" class="w-28 shrink-0" inputmode="numeric" @change="take">
					<template #leading>$</template>
				</Input>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
