<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";

/** `::calendar-readonly-example`: dates people look at and can't change. */
const month = ref("2026-12-01");
</script>

<template>
	<CalendarExample>
		<Calendar
			v-model:month="month"
			label="Your booked stay"
			range
			readonly
			today="2026-12-21"
			:model-value="{ start: '2026-12-23', end: '2026-12-27' }"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
