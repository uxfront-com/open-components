<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Slider from "~/reference/slider/Slider.vue";

/** `::slider-form-example`: one value and a range, each in a Field, in a form that saves and resets. */
const id = useId();
const distance = ref(5);
const lowest = ref(20);
const highest = ref(80);
const saved = ref("");

function save(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	const [from, to] = data.getAll("price");
	saved.value = `Saved: up to ${String(data.get("distance"))} km, $${String(from)} to $${String(to)}`;
}
</script>

<template>
	<SliderExample>
		<form class="flex flex-col gap-5" @submit.prevent="save" @reset="saved = ''">
			<div class="flex items-start justify-between gap-3">
				<Field :id="`${id}-distance`" class="grow" label="Distance" hint="From where you are now">
					<Slider
						v-model:value="distance"
						name="distance"
						:min="1"
						:max="50"
						:value-text="`${distance} km`"
					/>
				</Field>
				<span class="w-20 shrink-0 text-end">{{ distance }} km</span>
			</div>
			<div class="flex items-start justify-between gap-3">
				<Field :id="`${id}-price`" class="grow" label="Price" hint="For one night">
					<Slider
						v-model:start="lowest"
						v-model:end="highest"
						range
						name="price"
						:min-gap="10"
						:aria-labelledby="`${id}-price-label`"
						:labels="{ start: 'Lowest price', end: 'Highest price' }"
						:value-text="{ start: `$${lowest}`, end: `$${highest}` }"
					/>
				</Field>
				<span class="w-20 shrink-0 text-end">${{ lowest }} to ${{ highest }}</span>
			</div>
			<div class="flex gap-3">
				<Button type="submit" color="primary">Save filters</Button>
				<Button type="reset" variant="outline">Reset</Button>
			</div>
			<p role="status">{{ saved }}</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</SliderExample>
</template>
