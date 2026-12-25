<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperStep } from "~/reference/stepper/Stepper.vue";

/** `::stepper-states-example`: done, failed, current, optional and not done yet, side by side. */
const step = ref("delivery");
const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", status: "error" },
	{ value: "delivery", label: "Delivery", reachable: true },
	{ value: "gift", label: "Gift note", optional: true },
	{ value: "payment", label: "Payment" },
];
</script>

<template>
	<StepperExample>
		<Stepper v-model="step" :steps="steps" label="Checkout" />
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>
