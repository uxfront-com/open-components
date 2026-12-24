<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import type { DateRange } from "~/reference/calendar/Calendar.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";

/** `::date-picker-presets-example`: buttons of the app's own that set a range, beside the Date Picker. */
const presets = [
	{ label: "Last 7 days", start: "2026-12-15", end: "2026-12-21" },
	{ label: "This month", start: "2026-12-01", end: "2026-12-21" },
	{ label: "Last quarter", start: "2026-07-01", end: "2026-09-30" },
];
const period = ref<DateRange>({ start: "2026-12-15", end: "2026-12-21" });
</script>

<template>
	<DatePickerExample>
		<div class="flex max-w-md flex-col gap-4">
			<div class="flex flex-wrap gap-2">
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
			<DatePicker
				id="period"
				v-model="period"
				aria-label="Report period"
				range
				today="2026-12-21"
				max="2026-12-21"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
