<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CheckboxGroup from "~/reference/checkbox-group/CheckboxGroup.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";
import Radio from "~/reference/radio-group/Radio.vue";
import RadioGroup from "~/reference/radio-group/RadioGroup.vue";
import Select from "~/reference/select/Select.vue";

import { checkEmail } from "../checks";
import { useExampleForm } from "../useExampleForm";

/** `::form-errors-example`: a failed submit, with a link to each kind of control. */
const { errors, status, errorFor, onCheck, onSubmit } = useExampleForm({
	prefix: "order",
	checks: () => ({
		email: (data) => checkEmail(String(data.get("email"))),
		delivery: (data) => (data.get("delivery") ? undefined : "Choose how you'd like it delivered"),
		extras: (data) => (data.getAll("extras").length ? undefined : "Choose at least one extra"),
		country: (data) => (data.get("country") ? undefined : "Choose a country"),
	}),
	sent: "Order placed",
});
const EXTRAS = [
	{ value: "card", label: "A card" },
	{ value: "wrapping", label: "Gift wrapping" },
];
const COUNTRIES = [
	{ value: "ie", label: "Ireland" },
	{ value: "pt", label: "Portugal" },
	{ value: "ro", label: "Romania" },
];
</script>

<template>
	<FormExample>
		<Form
			id="order"
			v-model:errors="errors"
			:status="status"
			:heading-level="4"
			@check="onCheck"
			@submit="onSubmit"
		>
			<Field id="order-email" label="Email address" :error="errorFor('email')" required>
				<Input name="email" type="email" autocomplete="email" />
			</Field>
			<RadioGroup
				id="order-delivery"
				name="delivery"
				legend="How would you like it delivered?"
				:error="errorFor('delivery')"
			>
				<Radio value="post">By post</Radio>
				<Radio value="pickup">Pick it up in the shop</Radio>
			</RadioGroup>
			<Field id="order-extras" hint="Choose at least one" :error="errorFor('extras')">
				<CheckboxGroup name="extras" :options="EXTRAS">What should we add?</CheckboxGroup>
			</Field>
			<Field id="order-country" label="Country" :error="errorFor('country')" required>
				<Select name="country" placeholder="Choose a country" :options="COUNTRIES" />
			</Field>
			<Button type="submit" color="primary">Place order</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
