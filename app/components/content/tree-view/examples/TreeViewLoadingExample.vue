<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";
import type { TreeViewItem } from "~/reference/tree-view/TreeView.vue";

/**
 * `::tree-view-loading-example`: three branches that load as they open. "Photos" gets its
 * items, "Videos" has none, and "Shared with me" fails, then loads on the next try.
 */
const folders = ref<Array<TreeViewItem>>([
	{ id: "photos", label: "Photos", lazy: true },
	{ id: "videos", label: "Videos", lazy: true },
	{ id: "shared", label: "Shared with me", lazy: true },
]);
const contents = new Map<string, Array<TreeViewItem>>([
	[
		"photos",
		[
			{ id: "cat", label: "Cat.jpg" },
			{ id: "dog", label: "Dog.jpg" },
		],
	],
	["videos", []],
	["shared", [{ id: "notes", label: "Notes.md" }]],
]);

const LOAD_TIME = 1200;
let failNext = true;
const timers = new Set<ReturnType<typeof setTimeout>>();

function change(id: string, next: Partial<TreeViewItem>) {
	folders.value = folders.value.map((folder) =>
		folder.id === id ? { ...folder, ...next } : folder,
	);
}
function load(id: string) {
	change(id, { failed: false });
	timers.add(
		setTimeout(() => {
			if (id === "shared" && failNext) {
				failNext = false;
				change(id, { failed: true });
			} else {
				change(id, { children: contents.get(id) ?? [] });
			}
		}, LOAD_TIME),
	);
}
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
	<TreeViewExample>
		<!-- Tall enough for every branch, so the page stays where it is as they load. -->
		<div class="min-h-56 w-full max-w-xs">
			<TreeView label="Drive" :items="folders" @load="load" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
