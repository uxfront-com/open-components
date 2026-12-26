<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-range-example`: a night shift, in two Time Pickers. The app says which day it ends on. */
const start = ref("22:00");
const end = ref("06:00");
const note = computed(() => {
	if (!start.value || !end.value) {
		return "";
	}
	return end.value > start.value ? "Ends the same day" : "Ends the next day";
});
</script>

<template>
	<TimePickerExample>
		<fieldset class="max-w-md min-w-0" aria-describedby="shift-note">
			<legend class="mb-3 font-medium">Shift</legend>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field id="shift-start" label="Start time">
					<TimePicker id="shift-start" v-model="start" name="start" />
				</Field>
				<Field id="shift-end" label="End time">
					<TimePicker id="shift-end" v-model="end" name="end" />
				</Field>
			</div>
			<p id="shift-note" class="mt-3">{{ note }}</p>
		</fieldset>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
