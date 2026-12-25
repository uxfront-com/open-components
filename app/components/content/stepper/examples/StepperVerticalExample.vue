<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperStep } from "~/reference/stepper/Stepper.vue";

/** `::stepper-vertical-example`: top to bottom, in a narrow column where the names wrap. */
const step = ref("income");
const steps: Array<StepperStep> = [
	{ value: "about", label: "About you and the people you live with", status: "done" },
	{ value: "address", label: "Where you've lived in the last three years", status: "error" },
	{ value: "income", label: "Income, savings and investments", reachable: true },
	{ value: "documents", label: "Documents to upload", optional: true },
	{ value: "check", label: "Check your answers" },
];
</script>

<template>
	<StepperExample>
		<Stepper
			v-model="step"
			class="max-w-56"
			orientation="vertical"
			:steps="steps"
			label="Application"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>
