<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

/** `::date-picker-form-example`: in a Field, with what its form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	sent.value = `delivery=${String(data.get("delivery"))}`;
}
</script>

<template>
	<DatePickerExample>
		<form class="flex max-w-xs flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field
				id="delivery"
				class="w-full"
				label="Delivery date"
				hint="We'll text you an hour before."
				required
			>
				<DatePicker id="delivery" name="delivery" today="2026-12-21" min="2026-12-21" />
			</Field>
			<div class="flex gap-2">
				<Button type="submit">Send</Button>
				<Button type="reset" variant="outline" color="neutral">Reset</Button>
			</div>
			<p role="status">
				<code v-if="sent">{{ sent }}</code>
			</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</DatePickerExample>
</template>
