<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";
import type { UnavailableDates } from "~/reference/calendar/Calendar.vue";

/** `::calendar-unavailable-example`: closed days and booked ones, each with its reason. */
const stay = ref();
const month = ref("2026-12-01");
const unavailable: Array<UnavailableDates> = [
	{ start: "2026-12-10", end: "2026-12-12", reason: "Fully booked", booked: true },
	{ start: "2026-12-24", end: "2026-12-26", reason: "Closed for the holidays" },
];
</script>

<template>
	<CalendarExample>
		<Calendar
			v-model="stay"
			v-model:month="month"
			label="Your stay"
			range
			today="2026-12-04"
			min="2026-12-04"
			:unavailable="unavailable"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
