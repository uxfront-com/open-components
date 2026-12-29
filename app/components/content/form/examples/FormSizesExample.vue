<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

/** `::form-sizes-example`: the space between the fields, in each size. */
const SIZES = ["sm", "md", "lg"] as const;
</script>

<template>
	<FormExample>
		<div class="grid gap-8 sm:grid-cols-3">
			<Form
				v-for="size in SIZES"
				:id="`size-${size}`"
				:key="size"
				:size="size"
				:aria-label="`Contact, ${size}`"
				@submit.prevent
			>
				<Field :id="`size-${size}-name`" label="Name">
					<Input name="name" autocomplete="name" />
				</Field>
				<Field :id="`size-${size}-company`" label="Company (optional)">
					<Input name="company" autocomplete="organization" />
				</Field>
				<Button type="submit">Save {{ size }}</Button>
			</Form>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
