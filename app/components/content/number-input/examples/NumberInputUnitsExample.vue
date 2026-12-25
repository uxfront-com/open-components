<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";

/** `::number-input-units-example`: a price, a weight and a percentage, each with its unit beside it and in its label. */
const price = ref<number | null>(1234.5);
const weight = ref<number | null>(2.4);
const discount = ref<number | null>(45);
</script>

<template>
	<NumberInputExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field id="price" label="Price, in US dollars">
				<NumberInput
					id="price"
					v-model="price"
					:min="0"
					:step="0.01"
					:decimals="2"
					:steppers="false"
				>
					<template #leading>$</template>
				</NumberInput>
			</Field>
			<Field id="weight" label="Weight, in kilograms">
				<NumberInput id="weight" v-model="weight" :min="0" :step="0.1">
					<template #trailing>kg</template>
				</NumberInput>
			</Field>
			<Field id="discount" label="Discount, in percent">
				<NumberInput id="discount" v-model="discount" :min="0" :max="100" :large-step="25">
					<template #trailing>%</template>
				</NumberInput>
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NumberInputExample>
</template>
