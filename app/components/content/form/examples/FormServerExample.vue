<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { checkEmail, checkName } from "../checks";
import { useExampleForm } from "../useExampleForm";

/**
 * `::form-server-example`: a page that arrives with a server's errors. It opens on a button,
 * or the summary would take focus as people open the docs page.
 */
const arrived = ref(false);
const { errors, status, errorFor, onCheck, onSubmit } = useExampleForm({
	prefix: "workshop",
	checks: () => ({
		name: (data) => checkName(String(data.get("name"))),
		email: (data) => checkEmail(String(data.get("email"))),
	}),
	start: [
		{ message: "The morning workshop is full. Your place in the afternoon is free." },
		{
			name: "email",
			id: "workshop-email",
			message: "ada@example is missing its ending, like .com",
		},
	],
	sent: "You're on the list for the afternoon",
});
</script>

<template>
	<FormExample>
		<Button v-if="!arrived" variant="outline" @click="arrived = true">
			Open the page the server sent back
		</Button>
		<Form
			v-else
			id="workshop"
			v-model:errors="errors"
			:status="status"
			:heading-level="4"
			@check="onCheck"
			@submit="onSubmit"
		>
			<Field id="workshop-name" label="Name" :error="errorFor('name')" required>
				<Input name="name" autocomplete="name" value="Ada" />
			</Field>
			<Field id="workshop-email" label="Email address" :error="errorFor('email')" required>
				<Input name="email" type="email" autocomplete="email" value="ada@example" />
			</Field>
			<Button type="submit" color="primary">Book a place</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
