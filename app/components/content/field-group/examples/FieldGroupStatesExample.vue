<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";

/** `::field-group-states-example`: an error, and a disabled control in the middle. */
</script>

<template>
	<FieldGroupExample>
		<div class="max-w-full">
			<FieldGroup>
				<Input
					aria-label="Discount code"
					aria-invalid="true"
					aria-describedby="discount-error"
					model-value="SUMMER"
				/>
				<Button color="primary">Apply</Button>
			</FieldGroup>
			<p id="discount-error" class="states-error">That code ended on June 30. Try another one.</p>
		</div>
		<FieldGroup label="Page actions">
			<Button variant="outline">Edit</Button>
			<Button variant="outline" disabled>Publish</Button>
			<Button variant="outline">Share</Button>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>

<style scoped>
.states-error {
	margin-top: 0.25rem;
	color: var(--color--error-text);
	font-size: 0.875rem;
}
</style>
