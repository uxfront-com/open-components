<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";

/** `::number-input-form-example`: in a Field, with what its form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	sent.value = `quantity=${String(data.get("quantity"))}`;
}
</script>

<template>
	<NumberInputExample>
		<form class="flex max-w-xs flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field
				id="quantity"
				class="w-full"
				label="Quantity"
				hint="From 1 to 5,000. Boxes of 12 ship faster."
				required
			>
				<NumberInput id="quantity" name="quantity" :min="1" :max="5000" />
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
	</NumberInputExample>
</template>
