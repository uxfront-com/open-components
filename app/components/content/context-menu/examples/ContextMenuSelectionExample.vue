<script setup lang="ts">
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/**
 * `::context-menu-selection-example`: four files, three of them selected. The menu acts on all
 * three when it's opened on one of them, and on one file anywhere else.
 */
const files = ["report.pdf", "budget.xlsx", "photo.jpg", "notes.txt"];
const selected = ref(files.slice(0, 3));
const opened = ref("");
const ran = ref("");

/** What a file's menu acts on: the whole selection when the file is part of it. */
const targets = (file: string) => (selected.value.includes(file) ? selected.value : [file]);
const count = (file: string) => {
	const { length } = targets(file);
	return length === 1 ? "file" : `${length} files`;
};
const run = (action: string, file: string) => {
	ran.value = `${action} on ${targets(file).join(", ")}`;
};
</script>

<template>
	<ContextMenuExample :ran="ran">
		<ul id="selection-files" class="w-full max-w-sm">
			<ContextMenuRow
				v-for="(file, index) in files"
				:id="`selection-actions-${index}`"
				:key="file"
				:name="file"
				:value="file"
			>
				<label class="flex min-w-0 flex-1 items-center gap-3">
					<input v-model="selected" type="checkbox" :value="file" class="size-4" />
					{{ file }}
				</label>
				<template #actions>
					<DropdownMenuItem @select="run('Move', file)">Move {{ count(file) }}</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem destructive @select="run('Delete', file)"
						>Delete {{ count(file) }}</DropdownMenuItem
					>
				</template>
			</ContextMenuRow>
		</ul>
		<ContextMenu
			id="selection-menu"
			area="selection-files"
			label="File actions"
			@open="opened = $event"
		>
			<DropdownMenuItem @select="run('Move', opened)">Move {{ count(opened) }}</DropdownMenuItem>
			<DropdownMenuSeparator />
			<DropdownMenuItem destructive @select="run('Delete', opened)"
				>Delete {{ count(opened) }}</DropdownMenuItem
			>
		</ContextMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</ContextMenuExample>
</template>
