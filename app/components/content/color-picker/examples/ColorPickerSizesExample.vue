<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import type { ColorPickerProps } from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-sizes-example`: the same color in the five sizes. */
const sizes: Array<NonNullable<ColorPickerProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const color = ref("#3b82f6");
</script>

<template>
	<ColorPickerExample>
		<div class="flex max-w-xs flex-col gap-5">
			<Field
				v-for="size in sizes"
				:id="`brand-${size}`"
				:key="size"
				:label="`Brand color, ${size}`"
				:size="size"
			>
				<ColorPicker :id="`brand-${size}`" v-model="color" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
