<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-states-example`: a time past its limit, a disabled one and one people can only read. */
const invalid = ref("18:30");
</script>

<template>
	<TimePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field id="state-invalid" label="Pickup time">
				<TimePicker id="state-invalid" v-model="invalid" min="09:00" max="17:00" />
			</Field>
			<Field id="state-disabled" label="Return time" disabled>
				<TimePicker id="state-disabled" model-value="16:00" />
			</Field>
			<Field id="state-readonly" label="Opening time">
				<TimePicker id="state-readonly" model-value="09:00" readonly />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
