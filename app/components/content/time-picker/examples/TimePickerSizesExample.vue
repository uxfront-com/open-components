<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";
import type { TimePickerProps } from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-sizes-example`: the same time in the five sizes. */
const sizes: Array<NonNullable<TimePickerProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const time = ref("09:30");
</script>

<template>
	<TimePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field
				v-for="size in sizes"
				:id="`meeting-${size}`"
				:key="size"
				:label="`Meeting time, ${size}`"
				:size="size"
			>
				<TimePicker :id="`meeting-${size}`" v-model="time" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
