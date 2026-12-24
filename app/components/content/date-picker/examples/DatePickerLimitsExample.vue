<script setup lang="ts">
import type { UnavailableDates } from "~/reference/calendar/Calendar.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::date-picker-limits-example`: a first and a last date, and closed days with their reasons. */
const date = ref("");
const closed: Array<UnavailableDates> = [
	{ weekdays: [7], reason: "No deliveries on Sundays" },
	{ start: "2026-12-25", end: "2026-12-26", reason: "Closed for the holidays" },
];
</script>

<template>
	<DatePickerExample>
		<div class="max-w-xs">
			<Field id="limits" label="Delivery date" hint="We deliver from December 22 to January 15.">
				<DatePicker
					id="limits"
					v-model="date"
					today="2026-12-21"
					min="2026-12-22"
					max="2027-01-15"
					:unavailable="closed"
				/>
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
