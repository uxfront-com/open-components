<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";

/** `::number-input-states-example`: a number past its limit, a disabled one and one people can only read. */
const seats = ref<number | null>(12);
</script>

<template>
	<NumberInputExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field id="state-invalid" label="Seats">
				<NumberInput id="state-invalid" v-model="seats" :min="1" :max="8" />
			</Field>
			<Field id="state-disabled" label="Guests" disabled>
				<NumberInput id="state-disabled" :model-value="2" />
			</Field>
			<Field id="state-readonly" label="Tickets left">
				<NumberInput id="state-readonly" :model-value="1250" readonly />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NumberInputExample>
</template>
