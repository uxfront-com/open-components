<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import type { ColorSwatch } from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-swatches-example`: a brand's own colors under the panel, by name. */
const brand: Array<ColorSwatch> = [
	{ value: "#3b82f6", label: "Sky" },
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
	{ value: "#9333ea", label: "Plum" },
	{ value: "#18181b", label: "Ink" },
	{ value: "#ffffff", label: "Paper" },
];
const accent = ref("#16a34a");
</script>

<template>
	<ColorPickerExample>
		<div class="max-w-xs">
			<Field id="accent" label="Accent color">
				<ColorPicker id="accent" v-model="accent" :swatches="brand" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
