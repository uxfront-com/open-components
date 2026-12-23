<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";
import type { CalendarProps } from "~/reference/calendar/Calendar.vue";

/** `::calendar-sizes-example`: the same month in the three sizes. */
const sizes: Array<NonNullable<CalendarProps["size"]>> = ["sm", "md", "lg"];
const date = ref("2026-12-23");
const month = ref("2026-12-01");
</script>

<template>
	<CalendarExample>
		<div class="flex flex-wrap items-start gap-8">
			<Calendar
				v-for="size in sizes"
				:key="size"
				v-model="date"
				v-model:month="month"
				:label="`Delivery date, ${size}`"
				:size="size"
				today="2026-12-21"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CalendarExample>
</template>
