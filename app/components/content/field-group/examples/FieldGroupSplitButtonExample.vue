<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";

const variants = ["solid", "outline"] as const;

/** `::field-group-split-button-example`: Save, with a menu of more ways to save, solid and outline. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup v-for="variant in variants" :key="variant" label="Save">
			<Button :variant="variant">Save</Button>
			<Button
				:variant="variant"
				icon-only
				label="More ways to save"
				:popovertarget="`save-${variant}`"
				aria-haspopup="menu"
			>
				<template #leading><UIcon name="i-lucide-chevron-down" mode="svg" /></template>
			</Button>
			<DropdownMenu :id="`save-${variant}`">
				<DropdownMenuItem>Save a copy</DropdownMenuItem>
				<DropdownMenuItem>Save as a template</DropdownMenuItem>
			</DropdownMenu>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
