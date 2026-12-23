<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

/**
 * `::context-menu-nested-example`: cards on a board, where the board is one area and its list
 * of cards another inside it. The innermost one's menu opens.
 */
const cards = ["Write the brief", "Draw the icons", "Test on a phone"];
const card = ref("");
const ran = ref("");
</script>

<template>
	<ContextMenuExample :ran="ran">
		<section
			id="board"
			data-context-value="Launch"
			aria-labelledby="board-title"
			class="w-full max-w-md rounded-md bg-muted p-4"
		>
			<header class="mb-3 flex items-center justify-between">
				<p id="board-title" class="font-semibold">Launch</p>
				<div>
					<Button popovertarget="board-actions" aria-haspopup="menu" variant="outline" size="sm"
						>Board actions</Button
					>
					<DropdownMenu id="board-actions">
						<DropdownMenuItem @select="ran = 'Add card on Launch'">Add card</DropdownMenuItem>
						<DropdownMenuItem @select="ran = 'Rename board on Launch'"
							>Rename board</DropdownMenuItem
						>
					</DropdownMenu>
				</div>
			</header>
			<ul id="board-cards" class="grid gap-2">
				<ContextMenuRow
					v-for="(name, index) in cards"
					:id="`card-actions-${index}`"
					:key="name"
					:name="name"
					:value="name"
					class="border border-muted bg-default"
				>
					<template #actions>
						<DropdownMenuItem @select="ran = `Edit card on ${name}`">Edit card</DropdownMenuItem>
						<DropdownMenuItem @select="ran = `Archive card on ${name}`"
							>Archive card</DropdownMenuItem
						>
					</template>
				</ContextMenuRow>
			</ul>
		</section>
		<ContextMenu id="board-menu" area="board" label="Board actions">
			<DropdownMenuItem @select="ran = 'Add card on Launch'">Add card</DropdownMenuItem>
			<DropdownMenuItem @select="ran = 'Rename board on Launch'">Rename board</DropdownMenuItem>
		</ContextMenu>
		<ContextMenu id="card-menu" area="board-cards" label="Card actions" @open="card = $event">
			<DropdownMenuItem @select="ran = `Edit card on ${card}`">Edit card</DropdownMenuItem>
			<DropdownMenuItem @select="ran = `Archive card on ${card}`">Archive card</DropdownMenuItem>
		</ContextMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</ContextMenuExample>
</template>
