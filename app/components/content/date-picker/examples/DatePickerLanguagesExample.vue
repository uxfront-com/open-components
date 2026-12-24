<script setup lang="ts">
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

import { german, persian } from "../labels";

/** `::date-picker-languages-example`: one date in British English, German and Persian, which has months of its own. */
const pickers = [
	{ id: "date-gb", locale: "en-GB", dir: "ltr", label: "Delivery date", labels: undefined },
	{ id: "date-de", locale: "de-DE", dir: "ltr", label: "Liefertermin", labels: german },
	{ id: "date-fa", locale: "fa-IR", dir: "rtl", label: "تاریخ تحویل", labels: persian },
];
const date = ref("2026-12-23");
</script>

<template>
	<DatePickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<div
				v-for="{ id, label, dir, locale, labels } in pickers"
				:key="id"
				:dir="dir"
				:lang="locale"
			>
				<Field :id="id" :label="label">
					<DatePicker
						:id="id"
						v-model="date"
						:locale="locale"
						:labels="labels"
						today="2026-12-21"
					/>
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
