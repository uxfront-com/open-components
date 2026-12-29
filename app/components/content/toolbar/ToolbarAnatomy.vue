<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a toolbar, numbered on a reference Toolbar with a button and a toggle group.
 * The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::toolbar-anatomy
 * 1. **Toolbar** — The root, a `<div>`.
 * 2. **Tool** — Any control it supports, as it is.
 * ::
 * ```
 */
const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
];
</script>

<template>
	<figure class="toolbar-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-2 py-16" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Toolbar class="anatomy-bar" label="Text formatting">
					<Button class="anatomy-tool" size="sm" variant="outline">Undo</Button>
					<ToolbarSeparator />
					<ToggleGroup
						class="anatomy-group"
						:model-value="['bold']"
						multiple
						size="sm"
						:options="styles"
						label="Text style"
					/>
				</Toolbar>
				<span class="anatomy-marker anatomy-marker-bar">1</span>
				<span class="anatomy-marker anatomy-marker-tool">2</span>
				<span class="anatomy-marker anatomy-marker-separator">3</span>
				<span class="anatomy-marker anatomy-marker-group">4</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.toolbar-anatomy {
	color-scheme: light;
}
.dark .toolbar-anatomy {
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

/* Every number sits above or below what it names, and a line joins the two. The tools have a
   fixed width here, so each line knows where its part is. */
.anatomy-stage {
	/* How far a number sits from the toolbar. */
	--anatomy--distance: 1rem;
	--anatomy--padding: 0.5rem;
	--anatomy--tool: 4rem;
	--anatomy--gap: 0.5rem;
	/* Where the separator is, after the padding, the first tool and the gap. */
	--anatomy--separator: calc(var(--anatomy--padding) + var(--anatomy--tool) + var(--anatomy--gap));

	position: relative;
}
.anatomy-bar {
	flex-wrap: nowrap;
	padding: var(--anatomy--padding);
	outline: 1px dashed color-mix(in srgb, currentColor 50%, transparent);
}
.anatomy-tool,
.anatomy-group :deep([data-slot="item"]) {
	flex-shrink: 0;
	width: var(--anatomy--tool);
	min-width: 0;
	min-height: 2rem;
	padding-inline: 0;
}
.anatomy-group {
	flex-wrap: nowrap;
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: 3px;
}
.anatomy-marker {
	position: absolute;
	translate: -50% 0;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	left: 50%;
	width: 1px;
	background: var(--ui-bg-inverted);
}
/* The toolbar's number and the separator's sit below. */
.anatomy-marker-bar,
.anatomy-marker-separator {
	top: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-bar::before,
.anatomy-marker-separator::before {
	bottom: 100%;
	height: var(--anatomy--distance);
}
.anatomy-marker-bar {
	left: 1.25rem;
}
.anatomy-marker-separator {
	left: var(--anatomy--separator);
}
.anatomy-marker-separator::before {
	height: calc(var(--anatomy--distance) + var(--anatomy--padding));
}
/* The tool's and the group's sit above, and their lines cross the toolbar's edge. */
.anatomy-marker-tool,
.anatomy-marker-group {
	bottom: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-tool::before,
.anatomy-marker-group::before {
	top: 100%;
	height: calc(var(--anatomy--distance) + var(--anatomy--padding));
}
.anatomy-marker-tool {
	left: calc(var(--anatomy--padding) + var(--anatomy--tool) / 2);
}
.anatomy-marker-group {
	left: calc(var(--anatomy--separator) + var(--anatomy--gap) + var(--anatomy--tool) + 0.25rem);
}
.anatomy-marker-group::before {
	height: calc(var(--anatomy--distance) + var(--anatomy--padding) - 3px);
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
