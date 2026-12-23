<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";
import Select from "~/reference/select/Select.vue";

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
	{ value: "gbp", label: "GBP" },
];
const fields = [
	{ id: "amount", value: "100" },
	{ id: "wrong-amount", value: "0", error: "Enter an amount of 1 or more" },
];

/** `::field-group-field-example`: a Field around a group, with a hint, and with an error. */
</script>

<template>
	<FieldGroupExample>
		<Field
			v-for="{ id, value, error } in fields"
			:id="id"
			:key="id"
			v-slot="control"
			label="Amount"
			hint="Between 1 and 10,000"
			:error="error"
		>
			<FieldGroup orientation="responsive" label="Convert money">
				<Select aria-label="Currency to convert from" :options="currencies" model-value="eur" />
				<Input inputmode="decimal" :model-value="value" v-bind="control" />
				<Button color="primary">Convert</Button>
			</FieldGroup>
		</Field>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
