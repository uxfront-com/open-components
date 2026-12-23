<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";
import type { DateRange } from "~/reference/calendar/Calendar.vue";

/** `::calendar-range-example`: a stay over two months, from the first press to the second. */
const stay = ref<DateRange>({ start: "2026-12-28", end: "2027-01-03" });
const month = ref("2026-12-01");
</script>

<template>
	<CalendarExample>
		<div class="flex flex-col gap-3">
			<Calendar
				v-model="stay"
				v-model:month="month"
				label="Your stay"
				range
				:months="2"
				today="2026-12-21"
				min="2026-12-21"
			/>
			<p>From {{ stay.start }} to {{ stay.end }}</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
