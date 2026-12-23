<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import Dialog from "~/reference/dialog/Dialog.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

/**
 * `::context-menu-dialog-example`: a list inside a Dialog, with its Context Menu inside it too.
 * The first `Escape` closes only the menu. The next one is for the Tooltip on the button that
 * gets focus back, and then the Dialog.
 */
const files = ["logo.svg", "cover.png"];
const open = ref(false);
const file = ref("");
const ran = ref("");
</script>

<template>
	<ContextMenuExample :ran="ran">
		<Button @click="open = true">Attached files</Button>
		<Dialog id="attached" title="Attached files" :open="open" @close="open = false">
			<ul id="attached-files">
				<ContextMenuRow
					v-for="(name, index) in files"
					:id="`attached-actions-${index}`"
					:key="name"
					:name="name"
					:value="name"
				>
					<template #actions>
						<DropdownMenuItem @select="ran = `Rename on ${name}`">Rename</DropdownMenuItem>
						<DropdownMenuItem @select="ran = `Replace on ${name}`">Replace</DropdownMenuItem>
					</template>
				</ContextMenuRow>
			</ul>
			<ContextMenu
				id="attached-menu"
				area="attached-files"
				label="File actions"
				@open="file = $event"
			>
				<DropdownMenuItem @select="ran = `Rename on ${file}`">Rename</DropdownMenuItem>
				<DropdownMenuItem @select="ran = `Replace on ${file}`">Replace</DropdownMenuItem>
			</ContextMenu>
			<template #actions>
				<Button @click="open = false">Done</Button>
			</template>
		</Dialog>
		<template v-if="$slots.default" #code><slot /></template>
	</ContextMenuExample>
</template>
