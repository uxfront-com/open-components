<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-levels-example`: three levels, with every branch open. */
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
</script>

<template>
	<TreeViewExample>
		<TreeView v-model:expanded="expanded" class="w-full max-w-xs" label="Files" :items="files" />
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
