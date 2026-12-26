<script setup lang="ts">
// Nuxt imports these too. The reference's tests mount this example without Nuxt.
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";

import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";
import Stepper from "~/reference/stepper/Stepper.vue";

import StepperExample from "./StepperExample.vue";

/**
 * Three steps that change on one page, for the reference's tests. The docs show Inkline's version.
 * Focus goes to the new step's heading, the answers stay filled in, and the furthest step stays
 * within reach. Your page changes its title too, and this one leaves that out, since it's only part
 * of a page.
 */
const NAMES = ["Your details", "Address", "Check your answers"];

const step = ref("step-1");
const furthest = ref(0);
const name = ref("");
const address = ref("");
const error = ref("");
const sent = ref(false);
const heading = useTemplateRef<HTMLElement>("heading");

const at = computed(() => Number(step.value.split("-")[1]) - 1);
const answers = computed(() => [name.value, address.value]);
const isMissing = (index: number) => index < NAMES.length - 1 && !answers.value[index]?.trim();
const steps = computed(() =>
	NAMES.map((label, index) => ({
		value: `step-${index + 1}`,
		label,
		status:
			index < furthest.value
				? isMissing(index)
					? ("error" as const)
					: ("done" as const)
				: undefined,
		reachable: index <= furthest.value,
	})),
);

// Back, Continue and the Stepper all end up here.
watch(step, async () => {
	error.value = "";
	sent.value = false;
	await nextTick();
	heading.value?.focus();
});

function go(index: number) {
	step.value = `step-${index + 1}`;
}
async function next() {
	const missing =
		at.value === NAMES.length - 1 ? answers.value.findIndex((_, index) => isMissing(index)) : -1;
	if (missing !== -1) {
		go(missing);
	} else if (isMissing(at.value)) {
		error.value = at.value === 0 ? "Enter your full name" : "Enter your address";
		await nextTick();
		heading.value?.parentElement?.querySelector("input")?.focus();
	} else if (at.value === NAMES.length - 1) {
		sent.value = true;
	} else {
		furthest.value = Math.max(furthest.value, at.value + 1);
		go(at.value + 1);
	}
}
</script>

<template>
	<StepperExample>
		<Stepper v-model="step" :steps="steps" label="Sign up" />
		<form class="mt-6 grid max-w-sm gap-4" novalidate @submit.prevent="next">
			<h3 ref="heading" class="stepper-in-place-heading font-semibold" tabindex="-1">
				{{ NAMES[at] }}
			</h3>
			<Field v-if="at === 0" id="stepper-name" label="Full name" :error="error || undefined">
				<Input id="stepper-name" v-model="name" autocomplete="off" />
			</Field>
			<Field
				v-else-if="at === 1"
				id="stepper-address"
				label="Street and number"
				:error="error || undefined"
			>
				<Input id="stepper-address" v-model="address" autocomplete="off" />
			</Field>
			<dl v-else class="grid grid-cols-2 gap-2">
				<template v-for="(answer, index) in answers" :key="index">
					<dt>{{ index === 0 ? "Full name" : "Street and number" }}</dt>
					<dd class="wrap-anywhere">{{ answer || "Missing" }}</dd>
				</template>
			</dl>
			<div class="flex gap-2">
				<Button v-if="at > 0" type="button" variant="outline" @click="go(at - 1)">Back</Button>
				<Button type="submit">{{ at === NAMES.length - 1 ? "Sign up" : "Continue" }}</Button>
			</div>
			<p role="status">{{ sent ? "You're signed up." : "" }}</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>

<style scoped>
.stepper-in-place-heading:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
