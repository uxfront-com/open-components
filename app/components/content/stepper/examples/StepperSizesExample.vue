<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperProps } from "~/reference/stepper/Stepper.vue";

/** `::stepper-sizes-example`: `sm`, `md` and `lg`. */
const sizes: Array<NonNullable<StepperProps["size"]>> = ["sm", "md", "lg"];
const steps: StepperProps["steps"] = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", reachable: true },
	{ value: "payment", label: "Payment" },
];
</script>

<template>
	<StepperExample>
		<div class="grid gap-8">
			<Stepper
				v-for="size in sizes"
				:key="size"
				model-value="address"
				:steps="steps"
				:size="size"
				:label="`Checkout, ${size}`"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>
