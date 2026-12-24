<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";
import type { NumberInputProps } from "~/reference/number-input/NumberInput.vue";

/** `::number-input-sizes-example`: the same number in the five sizes. */
const sizes: Array<NonNullable<NumberInputProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const quantity = ref<number | null>(2);
</script>

<template>
	<NumberInputExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field
				v-for="size in sizes"
				:id="`quantity-${size}`"
				:key="size"
				:label="`Quantity, ${size}`"
				:size="size"
			>
				<NumberInput :id="`quantity-${size}`" v-model="quantity" :min="1" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NumberInputExample>
</template>
