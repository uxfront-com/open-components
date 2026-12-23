<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-icons-example`: a folder that opens with its branch, and file icons. */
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
const expanded = ref(["docs"]);
</script>

<template>
	<TreeViewExample>
		<TreeView v-model:expanded="expanded" class="w-full max-w-xs" label="Files" :items="files">
			<template #icon="{ item, open }">
				<UIcon
					:name="
						item.children
							? open
								? `i-lucide-folder-open`
								: `i-lucide-folder`
							: `i-lucide-file-text`
					"
					class="size-4"
				/>
			</template>
		</TreeView>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
