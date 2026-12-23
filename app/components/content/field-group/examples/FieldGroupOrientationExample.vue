<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";

const orientations = ["horizontal", "vertical"] as const;

/** `::field-group-orientation-example`: the same controls in a row and in a column. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup
			v-for="orientation in orientations"
			:key="orientation"
			:orientation="orientation"
			label="Convert euros to dollars"
		>
			<Input aria-label="Amount in euros" inputmode="decimal" model-value="100" />
			<Button color="primary">Convert</Button>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
