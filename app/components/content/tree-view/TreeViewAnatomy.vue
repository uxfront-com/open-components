<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a tree, numbered on a reference TreeView with one branch open. The list the
 * numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::tree-view-anatomy
 * 1. **Container** — The root, a `<div>` with the `tree` role.
 * 2. **Item** — A row.
 * ::
 * ```
 */
const files = [
	{ id: "docs", label: "Documents", children: [{ id: "plan", label: "Plan.md" }] },
	{ id: "photos", label: "Photos", lazy: true },
];
</script>

<template>
	<figure class="tree-view-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-14 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<TreeView
					class="anatomy-tree"
					label="Files"
					:items="files"
					:expanded="['docs', 'photos']"
					selection="multiple"
				>
					<template #icon="{ item }">
						<UIcon
							:name="item.children || item.lazy ? 'i-lucide-folder-open' : 'i-lucide-file-text'"
							class="size-4"
						/>
					</template>
				</TreeView>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-item">2</span>
				<span class="anatomy-marker anatomy-marker-guide">3</span>
				<span class="anatomy-marker anatomy-marker-toggle">4</span>
				<span class="anatomy-marker anatomy-marker-check">5</span>
				<span class="anatomy-marker anatomy-marker-icon">6</span>
				<span class="anatomy-marker anatomy-marker-label">7</span>
				<span class="anatomy-marker anatomy-marker-status">8</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.tree-view-anatomy {
	color-scheme: light;
}
.dark .tree-view-anatomy {
	color-scheme: dark;
}
</style>

<style scoped>
.anatomy-marker,
.anatomy-parts :deep(li)::before {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 999px;
	background: var(--ui-bg-inverted);
	color: var(--ui-bg);
	font-size: 0.6875rem;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	line-height: 1;
}

/* Every number sits beside what it names, and a line joins the two. The tree's sizes are
   fixed here, so each line knows where its part is. */
.anatomy-stage {
	--anatomy--distance: 0.75rem;
	--anatomy--row: 2.25rem;

	position: relative;
	/* Room for the numbers on both sides, on the narrowest screens too. */
	width: min(20rem, 100% - 5rem);
}
.anatomy-tree {
	--tree-view--item--min-height: var(--anatomy--row);
	--tree-view--indent: 1.5rem;

	outline: 1px solid color-mix(in srgb, currentColor 40%, transparent);
}
/* The first branch's parts, outlined, with the guide below them and the message at the end. */
.anatomy-tree :deep([data-key="item:docs"]),
.anatomy-tree :deep([data-key="item:docs"] > *),
.anatomy-tree :deep([data-key="item:plan"] > [data-slot="guide"]),
.anatomy-tree :deep([data-key="status:photos"]) {
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: -1px;
}

.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}
/* Above the first row: the chevron, the box, the icon and the name. */
.anatomy-marker-toggle,
.anatomy-marker-check,
.anatomy-marker-icon,
.anatomy-marker-label {
	bottom: calc(100% + var(--anatomy--distance));
	translate: -50% 0;
}
.anatomy-marker-toggle::before,
.anatomy-marker-check::before,
.anatomy-marker-icon::before,
.anatomy-marker-label::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + 0.375rem);
}
/* The middle of each part: the padding, the parts before it with their gaps, and half of it. */
.anatomy-marker-toggle {
	left: 1rem;
}
.anatomy-marker-check {
	left: 2.75rem;
}
.anatomy-marker-icon {
	left: 4.25rem;
}
.anatomy-marker-label {
	left: 7rem;
}
/* Before the tree: the item, the guide and the message. After it: the container. */
.anatomy-marker-item,
.anatomy-marker-guide,
.anatomy-marker-status {
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-item::before,
.anatomy-marker-guide::before,
.anatomy-marker-status::before {
	top: 50%;
	left: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
.anatomy-marker-item {
	top: calc(var(--anatomy--row) / 2);
}
.anatomy-marker-guide {
	top: calc(var(--anatomy--row) * 1.5);
}
.anatomy-marker-guide::before {
	width: calc(var(--anatomy--distance) + 0.5rem);
}
.anatomy-marker-status {
	top: calc(var(--anatomy--row) * 3.5);
}
.anatomy-marker-container {
	top: calc(var(--anatomy--row) * 2);
	left: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-container::before {
	top: 50%;
	right: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}

/* The list from the markdown, numbered with the same markers. */
.anatomy-parts :deep(ol) {
	display: grid;
	gap: 0.5rem;
	margin: 0;
	padding: 0;
	list-style: none;
	counter-reset: part;
}
.anatomy-parts :deep(li) {
	position: relative;
	margin: 0;
	padding-left: 2rem;
	color: var(--ui-text-muted);
	line-height: 1.25rem;
	counter-increment: part;
}
.anatomy-parts :deep(li)::before {
	content: counter(part);
	position: absolute;
	top: 0;
	left: 0;
}
.anatomy-parts :deep(strong) {
	color: var(--ui-text-highlighted);
	font-weight: 600;
}
/* Small enough to keep the lines evenly spaced. */
.anatomy-parts :deep(code) {
	padding: 0 0.25rem;
	font-size: 0.75rem;
	line-height: 1rem;
}
</style>
