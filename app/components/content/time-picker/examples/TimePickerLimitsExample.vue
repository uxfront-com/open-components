<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";
import type { UnavailableTimes } from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-limits-example`: opening hours, and taken times with their reasons. */
const time = ref("");
const taken: Array<UnavailableTimes> = [
	{ start: "10:00", end: "11:00", reason: "Fully booked" },
	{ start: "12:00", end: "13:00", reason: "Closed for lunch" },
];
</script>

<template>
	<TimePickerExample>
		<div class="max-w-xs">
			<Field id="limits" label="Pickup time" hint="We're open from 9 AM to 5 PM.">
				<TimePicker id="limits" v-model="time" min="09:00" max="17:00" :unavailable="taken" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
