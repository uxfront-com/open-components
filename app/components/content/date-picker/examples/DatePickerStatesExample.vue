<script setup lang="ts">
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::date-picker-states-example`: a date past its limit, a disabled one and one people can only read. */
const invalid = ref("2027-01-15");
</script>

<template>
	<DatePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field id="state-invalid" label="Delivery date">
				<DatePicker id="state-invalid" v-model="invalid" today="2026-12-21" max="2026-12-31" />
			</Field>
			<Field id="state-disabled" label="Return date" disabled>
				<DatePicker id="state-disabled" model-value="2027-01-15" today="2026-12-21" />
			</Field>
			<Field id="state-readonly" label="Order date">
				<DatePicker id="state-readonly" model-value="2026-12-21" today="2026-12-21" readonly />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
