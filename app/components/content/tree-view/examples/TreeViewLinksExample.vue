<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-links-example`: items that are links, with the current one marked. */
const pages = [
	{
		id: "start",
		label: "Getting started",
		href: "#links",
		children: [
			{ id: "install", label: "Install", href: "#links" },
			{ id: "theming", label: "Theming", href: "#links" },
		],
	},
	{ id: "api", label: "API reference", href: "#links" },
];
const expanded = ref(["start"]);
const selected = ref(["install"]);
</script>

<template>
	<TreeViewExample>
		<TreeView
			v-model:expanded="expanded"
			v-model:selected="selected"
			class="w-full max-w-xs"
			label="Manual"
			:items="pages"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
