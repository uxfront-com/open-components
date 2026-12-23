<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/** `::field-group-sizes-example`: one group at each size. */
</script>

<template>
	<FieldGroupExample>
		<div class="flex min-w-0 max-w-full flex-col items-start gap-4">
			<FieldGroup v-for="size in sizes" :key="size">
				<Input :size="size" type="search" aria-label="Search" />
				<Button :size="size">Search</Button>
			</FieldGroup>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
