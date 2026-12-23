<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";

/** `::field-group-text-example`: text before an Input, and a Badge after one. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup>
			<span data-slot="text">https://</span>
			<Input
				inputmode="url"
				aria-label="Site address, without https://"
				model-value="example.com"
			/>
		</FieldGroup>
		<FieldGroup>
			<Input aria-label="Project name, in beta" model-value="Atlas" />
			<Badge variant="subtle">Beta</Badge>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
