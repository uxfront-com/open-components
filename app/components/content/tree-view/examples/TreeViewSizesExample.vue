<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";
import type { TreeViewProps } from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-sizes-example`: the same tree in each of the three sizes. */
const sizes: Array<NonNullable<TreeViewProps["size"]>> = ["sm", "md", "lg"];
const files = [
	{
		id: "docs",
		label: "Documents",
		children: [
			{ id: "plan", label: "Plan.md" },
			{ id: "cv", label: "CV.pdf" },
		],
	},
	{ id: "readme", label: "Readme" },
];
const expanded = ref({ sm: ["docs"], md: ["docs"], lg: ["docs"] });
</script>

<template>
	<TreeViewExample>
		<div class="grid w-full max-w-xl gap-6 sm:grid-cols-3">
			<TreeView
				v-for="size in sizes"
				:key="size"
				:label="`Files, ${size}`"
				:items="files"
				:expanded="expanded[size]"
				@update:expanded="expanded[size] = $event"
				:size="size"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
