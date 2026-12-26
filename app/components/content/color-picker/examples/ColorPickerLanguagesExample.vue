<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

import { arabic, german } from "../labels";

/** `::color-picker-languages-example`: one color in German, and in Arabic from right to left. */
const pickers = [
	{ id: "color-de", locale: "de-DE", dir: "ltr", label: "Markenfarbe", labels: german },
	{ id: "color-ar", locale: "ar-EG", dir: "rtl", label: "لون العلامة التجارية", labels: arabic },
];
const color = ref("#3b82f6");
</script>

<template>
	<ColorPickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<div
				v-for="{ id, label, dir, locale, labels } in pickers"
				:key="id"
				:dir="dir"
				:lang="locale"
			>
				<Field :id="id" :label="label">
					<ColorPicker :id="id" v-model="color" :locale="locale" :labels="labels" />
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
