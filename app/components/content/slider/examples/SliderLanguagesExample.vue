<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-languages-example`: a price range in Arabic, which mirrors. */
const id = useId();
const lowest = ref(20);
const highest = ref(80);
const format = new Intl.NumberFormat("ar-EG").format;
</script>

<template>
	<SliderExample>
		<div dir="rtl" lang="ar" class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="id">السعر</span>
				<span>من {{ format(lowest) }} إلى {{ format(highest) }} دولارًا</span>
			</div>
			<Slider
				v-model:start="lowest"
				v-model:end="highest"
				range
				:min-gap="10"
				:aria-labelledby="id"
				:labels="{ start: 'أدنى سعر', end: 'أعلى سعر' }"
				:value-text="{ start: `${format(lowest)} دولارًا`, end: `${format(highest)} دولارًا` }"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
