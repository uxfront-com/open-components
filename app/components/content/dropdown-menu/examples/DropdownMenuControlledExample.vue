<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import type { DropdownMenuCloseReason } from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/** `::dropdown-menu-controlled-example`: a menu with `open` bound, which shows whether it's open and why it last closed. */
const open = ref(false);
const reason = ref<DropdownMenuCloseReason>();
</script>

<template>
	<DropdownMenuExample>
		<div class="flex flex-col items-center gap-3">
			<Button popovertarget="document-actions" aria-haspopup="menu" variant="outline"
				>Actions</Button
			>
			<DropdownMenu id="document-actions" v-model:open="open" @close="reason = $event">
				<DropdownMenuItem shortcut="⌘E">Edit</DropdownMenuItem>
				<DropdownMenuItem>Duplicate</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem destructive>Delete file</DropdownMenuItem>
			</DropdownMenu>
			<p class="text-sm text-muted">
				open is {{ open }}, and it last closed with {{ reason ?? "nothing yet" }}
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
