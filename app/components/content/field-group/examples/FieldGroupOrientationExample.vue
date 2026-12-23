<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";
import Select from "~/reference/select/Select.vue";

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
	{ value: "gbp", label: "GBP" },
];
const orientations = ["horizontal", "vertical"] as const;

/** `::field-group-orientation-example`: the same controls in a row and in a column. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup
			v-for="orientation in orientations"
			:key="orientation"
			:orientation="orientation"
			label="Convert money"
		>
			<Select aria-label="Currency to convert from" :options="currencies" model-value="eur" />
			<Input aria-label="Amount to convert" inputmode="decimal" model-value="100" />
			<Button color="primary">Convert</Button>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
