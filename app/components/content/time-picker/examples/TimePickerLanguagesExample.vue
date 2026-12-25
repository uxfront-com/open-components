<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";

import { german, persian } from "../labels";

/** `::time-picker-languages-example`: one time in American English, German and Persian. */
const pickers = [
	{ id: "time-us", locale: "en-US", dir: "ltr", label: "Meeting time", labels: undefined },
	{ id: "time-de", locale: "de-DE", dir: "ltr", label: "Uhrzeit", labels: german },
	{ id: "time-fa", locale: "fa-IR", dir: "rtl", label: "ساعت جلسه", labels: persian },
];
const time = ref("21:30");
</script>

<template>
	<TimePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<div
				v-for="{ id, label, dir, locale, labels } in pickers"
				:key="id"
				:dir="dir"
				:lang="locale"
			>
				<Field :id="id" :label="label">
					<TimePicker :id="id" v-model="time" :locale="locale" :labels="labels" />
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TimePickerExample>
</template>
