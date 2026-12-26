<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-alpha-example`: a color with opacity, on a track of its own. */
const overlay = ref("#0f172a99");
</script>

<template>
	<ColorPickerExample>
		<div class="flex max-w-xs flex-col gap-3">
			<Field id="overlay" label="Overlay color">
				<ColorPicker id="overlay" v-model="overlay" alpha />
			</Field>
			<p>
				<code>{{ overlay }}</code>
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
