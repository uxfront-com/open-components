<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";

/** `::stepper-long-example`: eight steps with long names, with room for them and in a narrow column. */
const NAMES = [
	"Eligibility and residence",
	"Personal details and contacts",
	"The people in your household",
	"Jobs in the last five years",
	"Income, savings and investments",
	"Documents to upload",
	"Declarations and consent",
	"Check your answers",
];
const DONE = 3;

const step = ref("step-4");
const steps = NAMES.map((label, index) => ({
	value: `step-${index + 1}`,
	label,
	status: index < DONE ? ("done" as const) : undefined,
	// The furthest step people reached stays open to them once they go back.
	reachable: index <= DONE,
}));
</script>

<template>
	<StepperExample>
		<div class="grid gap-8">
			<Stepper v-model="step" :steps="steps" label="Application" />
			<Stepper
				v-model="step"
				class="max-w-72"
				:steps="steps"
				label="Application, in a narrow column"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>
