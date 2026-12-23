<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-names-example`: five levels, with a 60-character name in the last. */
const clients = [
	{
		id: "clients",
		label: "Clients",
		children: [
			{
				id: "northwind",
				label: "Northwind",
				children: [
					{
						id: "contracts",
						label: "Contracts",
						children: [
							{
								id: "2026",
								label: "2026",
								children: [
									{
										id: "agreement",
										label: "northwind-framework-agreement-signed-by-both-parties-v12.pdf",
									},
								],
							},
						],
					},
				],
			},
		],
	},
];
const expanded = ref(["clients", "northwind", "contracts", "2026"]);
</script>

<template>
	<TreeViewExample>
		<TreeView
			v-model:expanded="expanded"
			class="w-full max-w-64"
			label="Client files"
			:items="clients"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
