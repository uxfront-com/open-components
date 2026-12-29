<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";
import Radio from "~/reference/radio-group/Radio.vue";
import RadioGroup from "~/reference/radio-group/RadioGroup.vue";

import type { Check } from "../checks";
import { useExampleForm } from "../useExampleForm";

/** `::form-fields-example`: guests people add and remove, and a question that shows once it applies. */
const guests = ref([1]);
let last = 1;
const allergy = ref<string>();

const { errors, status, errorFor, onCheck, onSubmit } = useExampleForm({
	prefix: "guests",
	checks: () => {
		const names = guests.value.map((guest, index): [string, Check] => [
			`guest-${guest}`,
			(data) => (data.get(`guest-${guest}`) ? undefined : `Enter guest ${index + 1}'s name`),
		]);
		return {
			...Object.fromEntries(names),
			allergy: (data) => (data.get("allergy") ? undefined : "Say if anyone has a food allergy"),
			...(allergy.value === "yes" && {
				foods: (data: FormData) =>
					data.get("foods") ? undefined : "Enter the foods to leave out, like peanuts",
			}),
		};
	},
	sent: "Your guests are on the list",
});

async function focusGuest(guest?: number) {
	await nextTick();
	document.getElementById(`guests-guest-${guest}`)?.focus();
}

function add() {
	last += 1;
	guests.value.push(last);
	void focusGuest(last);
}

function remove(index: number) {
	guests.value.splice(index, 1);
	void focusGuest(guests.value[index - 1] ?? guests.value[index]);
}
</script>

<template>
	<FormExample>
		<Form
			id="guests"
			v-model:errors="errors"
			:status="status"
			:heading-level="4"
			@check="onCheck"
			@submit="onSubmit"
		>
			<fieldset class="form-guests">
				<legend>Who's coming?</legend>
				<div v-for="(guest, index) in guests" :key="guest" class="form-guest">
					<Field
						:id="`guests-guest-${guest}`"
						:label="`Guest ${index + 1}`"
						:error="errorFor(`guest-${guest}`)"
						required
					>
						<Input :name="`guest-${guest}`" autocomplete="off" />
					</Field>
					<Button v-if="guests.length > 1" variant="ghost" @click="remove(index)">
						Remove<span class="sr-only"> guest {{ index + 1 }}</span>
					</Button>
				</div>
				<Button variant="outline" size="sm" @click="add">Add a guest</Button>
			</fieldset>
			<RadioGroup
				id="guests-allergy"
				v-model="allergy"
				name="allergy"
				legend="Does anyone have a food allergy?"
				orientation="horizontal"
				:error="errorFor('allergy')"
			>
				<Radio value="yes">Yes</Radio>
				<Radio value="no">No</Radio>
			</RadioGroup>
			<Field
				v-if="allergy === 'yes'"
				id="guests-foods"
				label="Which foods should we leave out?"
				:error="errorFor('foods')"
				required
			>
				<Input name="foods" autocomplete="off" />
			</Field>
			<Button type="submit" color="primary">Save guests</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>

<style>
.form-guests {
	display: grid;
	justify-items: start;
	gap: 0.75rem;
	min-width: 0;
	font-size: 0.875rem;
}
.form-guests legend {
	margin-block-end: 0.75rem;
	font-weight: 500;
}
.form-guest {
	display: flex;
	flex-wrap: wrap;
	align-items: end;
	gap: 0.5rem;
	width: 100%;
}
.form-guest .field {
	flex: 1 1 12rem;
}
</style>
