<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::color-picker-form-example`: in a Field, with what its form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	sent.value = `brand=${String(data.get("brand"))}`;
}
</script>

<template>
	<ColorPickerExample>
		<form class="flex max-w-xs flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field
				id="brand"
				class="w-full"
				label="Brand color"
				hint="We use it for your buttons and links."
				required
			>
				<ColorPicker id="brand" name="brand" model-value="#3b82f6" />
			</Field>
			<div class="flex gap-2">
				<Button type="submit">Save</Button>
				<Button type="reset" variant="outline" color="neutral">Reset</Button>
			</div>
			<p role="status">
				<code v-if="sent">{{ sent }}</code>
			</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</ColorPickerExample>
</template>
