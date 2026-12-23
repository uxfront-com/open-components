<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";
import type { TreeViewProps } from "~/reference/tree-view/TreeView.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size and how people pick items, then use the reference TreeView, and see its code, in
 * the framework picked in the Framework select. "Documents" starts open, and "Work" closed.
 *
 * ```md
 * ::tree-view-playground
 * ::
 * ```
 */
type Size = NonNullable<TreeViewProps["size"]>;
type Selection = NonNullable<TreeViewProps["selection"]>;

const size = ref<Size>("md");
const selection = ref<Selection>("single");
const sizes: Array<Size> = ["sm", "md", "lg"];
const selections: Array<Selection> = ["none", "single", "multiple"];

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
const selected = ref<Array<string>>([]);
// Neither way of picking reads the other's ids the same way, so a change starts over.
watch(selection, () => (selected.value = []));

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// The code's language, named the way the page's own examples for each framework name it.
const LANGUAGES = new Map<string, string>(
	Object.entries({
		react: "tsx",
		vue: "vue",
		svelte: "svelte",
		angular: "angular-html",
		solid: "tsx",
		astro: "astro",
		vanilla: "js",
	}),
);

// The TreeView with only the props that differ from the defaults, the way you'd write it in
// each framework.
const code = computed(() => {
	const changed = [
		{ name: "selection", value: selection.value, initial: "single" },
		{ name: "size", value: size.value, initial: "md" },
	].filter(({ value, initial }) => value !== initial);
	const props = changed.map(({ name, value }) => ` ${name}="${value}"`).join("");
	const picks = selection.value !== "none";
	const start = '<TreeView label="Files"';
	const jsx = (read: string) =>
		[
			`${start} items={files}${props}`,
			`  expanded={expanded${read}} onExpandedChange={setExpanded}`,
			...(picks ? [`  selected={selected${read}} onSelectedChange={setSelected}`] : []),
			"/>",
		].join("\n");
	const frameworks = new Map<string, string>(
		Object.entries({
			react: jsx(""),
			solid: jsx("()"),
			vue: `${start} :items="files"${props} v-model:expanded="expanded"${picks ? ' v-model:selected="selected"' : ""} />`,
			svelte: `${start} items={files}${props} bind:expanded${picks ? " bind:selected" : ""} />`,
			angular: `<div appTreeView label="Files" [items]="files"${props} [(expanded)]="expanded"${picks ? ' [(selected)]="selected"' : ""}></div>`,
			astro: `${start} items={files}${props} expanded={["docs"]} />`,
			vanilla: [
				'treeView(document.querySelector("#files"), {',
				'  label: "Files",',
				"  items: files,",
				...changed.map(({ name, value }) => `  ${name}: "${value}",`),
				'  expanded: ["docs"],',
				"});",
			].join("\n"),
		}),
	);
	return frameworks.get(framework.value) ?? "";
});
</script>

<template>
	<div class="tree-view-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Selection" size="sm">
				<USelect v-model="selection" :items="selections" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
		</div>

		<!-- Tall enough for every branch, so the page stays where it is as they open. -->
		<div class="flex min-h-72 justify-center p-6">
			<TreeView
				v-model:expanded="expanded"
				v-model:selected="selected"
				class="w-full max-w-xs"
				label="Files"
				:items="files"
				:selection="selection"
				:size="size"
			/>
		</div>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.tree-view-playground {
	color-scheme: light;
}
.dark .tree-view-playground {
	color-scheme: dark;
}
</style>
