<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";

import { arabic, german, persian } from "../labels";

/** `::calendar-languages-example`: the same date in German, in Arabic and in Persian, which has months of its own. */
const calendars = [
	{ locale: "de-DE", dir: "ltr", label: "Liefertermin", labels: german },
	{ locale: "ar-EG", dir: "rtl", label: "تاريخ التسليم", labels: arabic },
	{ locale: "fa-IR", dir: "rtl", label: "تاریخ تحویل", labels: persian },
];
const date = ref("2026-12-23");
// Their months start on different days, so each has its own.
const months = ref<Record<string, string>>({});
</script>

<template>
	<CalendarExample>
		<div class="flex flex-wrap items-start gap-8">
			<Calendar
				v-for="calendar in calendars"
				:key="calendar.locale"
				v-model="date"
				v-model:month="months[calendar.locale]"
				v-bind="calendar"
				today="2026-12-21"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
