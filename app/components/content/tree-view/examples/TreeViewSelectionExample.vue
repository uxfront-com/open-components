<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-selection-example`: one file picked, with its name shown beside the tree. */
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
const names = new Map([
	["docs", "Documents"],
	["work", "Work"],
	["plan", "Plan.md"],
	["budget", "Budget.csv"],
	["cv", "CV.pdf"],
	["readme", "Readme"],
]);
const expanded = ref(["docs", "work"]);
const selected = ref(["plan"]);
</script>

<template>
	<TreeViewExample>
		<div class="grid w-full max-w-xl gap-6 sm:grid-cols-2">
			<TreeView
				v-model:expanded="expanded"
				v-model:selected="selected"
				label="Files"
				:items="files"
			/>
			<p class="text-sm">Picked: {{ names.get(selected[0] ?? "") }}</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
