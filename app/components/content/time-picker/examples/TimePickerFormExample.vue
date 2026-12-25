<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";

/** `::time-picker-form-example`: in a Field, required, with what its form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	sent.value = `meeting=${String(data.get("meeting"))}`;
}
</script>

<template>
	<TimePickerExample>
		<form class="flex max-w-xs flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field
				id="meeting"
				class="w-full"
				label="Meeting time"
				hint="We'll call you at that time."
				required
			>
				<TimePicker id="meeting" name="meeting" />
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
	</TimePickerExample>
</template>
