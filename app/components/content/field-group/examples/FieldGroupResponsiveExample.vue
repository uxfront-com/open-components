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

/** `::field-group-responsive-example`: four controls with long German labels, stacked on a phone. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup orientation="responsive" label="Geld umrechnen" lang="de" class="max-sm:w-full">
			<Select aria-label="Ausgangswährung" :options="currencies" model-value="eur" />
			<Input aria-label="Umzurechnender Betrag" inputmode="decimal" model-value="100" />
			<Button variant="outline">Gebühren anzeigen</Button>
			<Button color="primary">Betrag umrechnen</Button>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
