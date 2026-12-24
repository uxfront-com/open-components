<script setup lang="ts">
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import type { DatePickerProps } from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::date-picker-sizes-example`: the same date in the five sizes. */
const sizes: Array<NonNullable<DatePickerProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const date = ref("2026-12-31");
</script>

<template>
	<DatePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field
				v-for="size in sizes"
				:id="`delivery-${size}`"
				:key="size"
				:label="`Delivery date, ${size}`"
				:size="size"
			>
				<DatePicker :id="`delivery-${size}`" v-model="date" today="2026-12-21" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
