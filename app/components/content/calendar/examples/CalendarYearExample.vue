<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";

/** `::calendar-year-example`: a select of months and one of years, for dates far from today. */
const date = ref("2019-06-14");
const month = ref("2019-06-01");
</script>

<template>
	<CalendarExample>
		<div class="flex flex-col gap-3">
			<Calendar
				v-model="date"
				v-model:month="month"
				label="Date of purchase"
				caption="select"
				today="2026-12-21"
				min="2010-01-01"
				max="2026-12-21"
			/>
			<p>{{ date }}</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
