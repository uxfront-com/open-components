<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-checkboxes-example`: several picked, so the branches around them are mixed. */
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
			class="w-full max-w-xs"
			label="Files to share"
			:items="files"
			selection="multiple"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
