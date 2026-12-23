<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Calendar from "~/reference/calendar/Calendar.vue";

/** `::calendar-presets-example`: buttons of the app's own that set a range, beside the Calendar. */
const presets = [
	{ label: "Last 7 days", start: "2026-12-15", end: "2026-12-21" },
	{ label: "This month", start: "2026-12-01", end: "2026-12-21" },
	{ label: "Last quarter", start: "2026-07-01", end: "2026-09-30" },
];
const period = ref({ start: "2026-12-15", end: "2026-12-21" });
const month = ref("2026-12-01");
</script>

<template>
	<CalendarExample>
		<div class="flex flex-wrap items-start gap-6">
			<div class="flex flex-wrap gap-2 sm:flex-col">
				<Button
					v-for="{ label, start, end } in presets"
					:key="label"
					variant="outline"
					color="neutral"
					size="sm"
					@click="period = { start, end }"
				>
					{{ label }}
				</Button>
			</div>
			<Calendar
				v-model="period"
				v-model:month="month"
				label="Report period"
				range
				today="2026-12-21"
				max="2026-12-21"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
