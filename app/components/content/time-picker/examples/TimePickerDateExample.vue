<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-date-example`: beside a Date Picker, with what their form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	sent.value = `date=${String(data.get("date"))}&time=${String(data.get("time"))}`;
}
</script>

<template>
	<TimePickerExample>
		<form class="flex max-w-md flex-col items-start gap-4" @submit.prevent="onSubmit">
			<fieldset class="w-full min-w-0" aria-describedby="appointment-zone">
				<legend class="font-medium">Appointment</legend>
				<p id="appointment-zone" class="mb-3">Times are in Berlin.</p>
				<div class="grid gap-4 sm:grid-cols-2">
					<Field id="appointment-date" label="Date">
						<DatePicker
							id="appointment-date"
							name="date"
							today="2026-12-21"
							min="2026-12-21"
							model-value="2026-12-31"
						/>
					</Field>
					<Field id="appointment-time" label="Time">
						<TimePicker id="appointment-time" name="time" model-value="21:30" />
					</Field>
				</div>
			</fieldset>
			<Button type="submit">Send</Button>
			<p role="status">
				<code v-if="sent">{{ sent }}</code>
			</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
