<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/**
 * `::dropdown-menu-items-example`: items with icons and shortcuts, and a destructive item
 * last, after a separator. The items run nothing here, and neither do their shortcuts.
 */
</script>

<template>
	<DropdownMenuExample>
		<div class="py-8">
			<Button popovertarget="file-actions" aria-haspopup="menu" variant="outline">File</Button>
			<DropdownMenu id="file-actions">
				<DropdownMenuItem shortcut="⌘E">
					<template #leading><UIcon name="i-lucide-pencil" mode="svg" /></template>
					Edit
				</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">
					<template #leading><UIcon name="i-lucide-copy" mode="svg" /></template>
					Duplicate
				</DropdownMenuItem>
				<DropdownMenuItem>
					<template #leading><UIcon name="i-lucide-archive" mode="svg" /></template>
					Archive
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem destructive>
					<template #leading><UIcon name="i-lucide-trash-2" mode="svg" /></template>
					Delete file
				</DropdownMenuItem>
			</DropdownMenu>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
