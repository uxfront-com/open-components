<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import type { FormError } from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { messageFor, recheck } from "../checks";
import { booking, errorsFrom } from "../schema";

/** `::form-schema-example`: checking with a Standard Schema. */
const errors = ref<Array<FormError>>([]);
const loading = ref(false);
const status = ref("");

async function findErrors() {
	const data = new FormData(document.getElementById("booking") as HTMLFormElement);
	const found = await errorsFrom(booking, data);
	return found.map((error) => ({ ...error, id: `booking-${error.name}` }));
}

async function check(name: string) {
	errors.value = recheck(errors.value, name, await findErrors(), ["guests", "date"]);
}

async function submit() {
	status.value = "";
	loading.value = true;
	errors.value = await findErrors();
	loading.value = false;
	if (!errors.value.length) {
		status.value = "Your table is booked";
	}
}
</script>

<template>
	<FormExample>
		<Form
			id="booking"
			v-model:errors="errors"
			:loading="loading"
			:status="status"
			:heading-level="4"
			@check="check"
			@submit.prevent="submit"
		>
			<Field
				id="booking-guests"
				label="Guests"
				hint="From 1 to 8"
				:error="messageFor(errors, 'guests')"
				required
			>
				<Input name="guests" inputmode="numeric" autocomplete="off" />
			</Field>
			<Field
				id="booking-date"
				label="Date"
				hint="Like 2027-03-14"
				:error="messageFor(errors, 'date')"
				required
			>
				<Input name="date" autocomplete="off" />
			</Field>
			<Button type="submit" color="primary" :loading="loading">Book a table</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
