<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import Tooltip from "~/reference/tooltip/Tooltip.vue";

/**
 * A row in the examples' lists: one thing a Context Menu is for, with its name and the "More
 * actions" button that holds the same items, which are the `actions` slot.
 */
const { id, name, value } = defineProps<{
	/** The ID of its "More actions" menu. */
	id: string;
	/** What it's called, like "report.pdf". */
	name: string;
	/** Its `data-context-value`. */
	value: string;
}>();
</script>

<template>
	<li
		:data-context-value="value"
		class="flex min-h-11 items-center gap-3 rounded-md px-3 py-1 text-sm"
	>
		<slot>
			<span class="min-w-0 flex-1">{{ name }}</span>
		</slot>
		<Tooltip :label="`More actions for ${name}`" type="label">
			<template #default="{ trigger }">
				<Button
					v-bind="trigger"
					:popovertarget="id"
					aria-haspopup="menu"
					:label="`More actions for ${name}`"
					variant="ghost"
					size="sm"
					icon-only
				>
					<template #leading><UIcon name="i-lucide-ellipsis" mode="svg" /></template>
				</Button>
			</template>
		</Tooltip>
		<DropdownMenu :id="id"><slot name="actions" /></DropdownMenu>
	</li>
</template>
