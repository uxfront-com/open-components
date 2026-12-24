<script setup lang="ts">
import type { DateRange } from "~/reference/calendar/Calendar.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";

/** `::date-picker-range-example`: a stay over two months, typed or picked. */
const stay = ref<DateRange>({ start: "2026-12-28", end: "2027-01-03" });
</script>

<template>
	<DatePickerExample>
		<div class="flex max-w-md flex-col gap-3">
			<DatePicker
				id="stay"
				v-model="stay"
				aria-label="Your stay"
				range
				:months="2"
				today="2026-12-21"
				min="2026-12-21"
			/>
			<p>
				<code>{{ stay }}</code>
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
