<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Dialog from "~/reference/dialog/Dialog.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

/**
 * `::dropdown-menu-dialog-example`: a Dropdown Menu inside a Dialog, where the first `Escape`
 * closes only the menu and the second closes the Dialog.
 */
const open = ref(false);
</script>

<template>
	<DropdownMenuExample>
		<Button @click="open = true">Edit post</Button>
		<Dialog id="edit-post" title="Edit post" :open="open" @close="open = false">
			<p class="mb-3">Add a block after the last paragraph.</p>
			<Button popovertarget="insert-block" aria-haspopup="menu" variant="outline">Insert</Button>
			<DropdownMenu id="insert-block">
				<DropdownMenuItem>Image</DropdownMenuItem>
				<DropdownMenuItem>Table</DropdownMenuItem>
				<DropdownMenuItem>Code block</DropdownMenuItem>
			</DropdownMenu>
			<template #actions>
				<Button @click="open = false">Done</Button>
			</template>
		</Dialog>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
