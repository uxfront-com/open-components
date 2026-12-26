<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-states-example`: an empty one, one the app refuses, a disabled one and one people can only read. */
const invalid = ref("#fde047");
const error = computed(() =>
	invalid.value === "#fde047" ? "Too light to read on white, so pick a darker one" : "",
);
</script>

<template>
	<ColorPickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field id="state-empty" label="Accent color">
				<ColorPicker id="state-empty" />
			</Field>
			<Field id="state-invalid" label="Text color" :error="error">
				<ColorPicker id="state-invalid" v-model="invalid" />
			</Field>
			<Field id="state-disabled" label="Border color" disabled>
				<ColorPicker id="state-disabled" model-value="#a1a1aa" />
			</Field>
			<Field id="state-readonly" label="Brand color">
				<ColorPicker id="state-readonly" model-value="#3b82f6" readonly />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
