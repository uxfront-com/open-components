<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-inline-example`: the panel in the page, and when each event fires. */
const theme = ref("#3b82f6");
const saved = ref("#3b82f6");
</script>

<template>
	<ColorPickerExample>
		<div class="flex max-w-xs flex-col gap-3">
			<Field id="theme" label="Theme color">
				<ColorPicker id="theme" v-model="theme" inline @commit="saved = $event" />
			</Field>
			<p>
				Now <code>{{ theme || "none" }}</code
				>, saved <code>{{ saved || "none" }}</code>
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
