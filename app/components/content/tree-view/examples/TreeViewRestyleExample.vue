<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-restyle-example`: a tree with deeper levels, rounder rows and a wider mark, from its variables. */
const files = [
	{
		id: "docs",
		label: "Documents",
		children: [
			{
				id: "work",
				label: "Work",
				children: [
					{ id: "plan", label: "Plan.md" },
					{ id: "budget", label: "Budget.csv" },
				],
			},
			{ id: "cv", label: "CV.pdf" },
		],
	},
	{ id: "readme", label: "Readme" },
];
const expanded = ref(["docs", "work"]);
const selected = ref(["plan"]);
</script>

<template>
	<TreeViewExample>
		<TreeView
			v-model:expanded="expanded"
			v-model:selected="selected"
			class="tree-view-restyle-example-roomy w-full max-w-xs"
			label="Files"
			:items="files"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>

<style scoped>
.tree-view-restyle-example-roomy {
	--tree-view--indent: 1.5rem;
	--tree-view--item--min-height: 2.25rem;
	--tree-view--item--radius: 0.5rem;
	--tree-view--mark--color: var(--color--secondary);
	--tree-view--item--selected--background: color-mix(
		in srgb,
		var(--color--secondary) 12%,
		transparent
	);
	--tree-view--guide--color: transparent;
}
</style>
