<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";
import Tooltip from "~/reference/tooltip/Tooltip.vue";

/**
 * `::dropdown-menu-icon-example`: an icon-only "More actions" trigger, named by its hidden
 * label and showing it in a Tooltip with `type="label"`, which stays closed while the menu is open.
 */
</script>

<template>
	<DropdownMenuExample>
		<Tooltip label="More actions" type="label" v-slot="{ trigger }">
			<Button
				v-bind="trigger"
				popovertarget="more-actions"
				aria-haspopup="menu"
				label="More actions"
				variant="ghost"
				icon-only
			>
				<template #leading><UIcon name="i-lucide-ellipsis" mode="svg" /></template>
			</Button>
		</Tooltip>
		<DropdownMenu id="more-actions">
			<DropdownMenuItem>Rename</DropdownMenuItem>
			<DropdownMenuItem>Duplicate</DropdownMenuItem>
			<DropdownMenuItem>Move to…</DropdownMenuItem>
			<DropdownMenuSeparator />
			<DropdownMenuItem destructive>Delete file</DropdownMenuItem>
		</DropdownMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
