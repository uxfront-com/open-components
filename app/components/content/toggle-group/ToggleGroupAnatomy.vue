<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a toggle group, numbered on a reference ToggleGroup with its first item on.
 * The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::toggle-group-anatomy
 * 1. **Group** — The root, a `<div>`.
 * 2. **Item** — A `<label>` or a `<button>`.
 * ::
 * ```
 */
const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];
const icons = new Map([
	["list", "i-lucide-list"],
	["board", "i-lucide-columns-3"],
	["map", "i-lucide-map"],
]);
</script>

<template>
	<figure
		class="toggle-group-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-2 py-16" inert aria-hidden="true">
			<div class="anatomy-stage">
				<ToggleGroup
					class="anatomy-group"
					model-value="list"
					size="sm"
					:options="views"
					label="View"
				>
					<template #leading="{ option }"
						><UIcon :name="icons.get(option.value)!" mode="svg"
					/></template>
				</ToggleGroup>
				<span class="anatomy-marker anatomy-marker-group">1</span>
				<span class="anatomy-marker anatomy-marker-item">2</span>
				<span class="anatomy-marker anatomy-marker-control">3</span>
				<span class="anatomy-marker anatomy-marker-leading">4</span>
				<span class="anatomy-marker anatomy-marker-label">5</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.toggle-group-anatomy {
	color-scheme: light;
}
.dark .toggle-group-anatomy {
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

/* Every number sits above or below what it names, and a line joins the two. The items have a
   fixed width here, so each line knows where its part is. */
.anatomy-stage {
	/* How far a number sits from the group. */
	--anatomy--distance: 1rem;
	--anatomy--item: 5.25rem;
	--anatomy--gap: 0.375rem;
	/* Where each item starts, after the group's padding and the items before it. */
	--anatomy--second: calc(var(--anatomy--gap) * 2 + var(--anatomy--item));
	--anatomy--third: calc(var(--anatomy--gap) * 3 + var(--anatomy--item) * 2);

	position: relative;
}
.anatomy-group {
	flex-wrap: nowrap;
	padding: var(--anatomy--gap);
	outline: 1px dashed color-mix(in srgb, currentColor 50%, transparent);
}
.anatomy-group :deep([data-slot="item"]) {
	flex-shrink: 0;
	width: var(--anatomy--item);
	min-width: 0;
	min-height: 2rem;
	padding-inline: 0;
}
/* The control can't be seen, so the second item shows where it is. */
.anatomy-group :deep([data-slot="item"]:nth-of-type(2) [data-slot="control"]) {
	opacity: 1;
	outline: 1px dashed var(--color--focus);
	outline-offset: -4px;
}
.anatomy-group
	:deep([data-slot="item"]:nth-of-type(3) :is([data-slot="leading"], [data-slot="label"])) {
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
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
/* The group's number and the control's sit below. */
.anatomy-marker-group,
.anatomy-marker-control {
	top: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-group::before,
.anatomy-marker-control::before {
	bottom: 100%;
	height: var(--anatomy--distance);
}
.anatomy-marker-group {
	left: 1.25rem;
}
.anatomy-marker-control {
	left: calc(var(--anatomy--second) + var(--anatomy--item) / 2);
}
.anatomy-marker-control::before {
	height: calc(var(--anatomy--distance) + var(--anatomy--gap) + 4px);
}
/* The item's, the icon's and the label's sit above, and their lines cross the group's edge. */
.anatomy-marker-item,
.anatomy-marker-leading,
.anatomy-marker-label {
	bottom: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-item::before,
.anatomy-marker-leading::before,
.anatomy-marker-label::before {
	top: 100%;
	height: calc(var(--anatomy--distance) + var(--anatomy--gap));
}
.anatomy-marker-leading::before,
.anatomy-marker-label::before {
	height: calc(var(--anatomy--distance) + var(--anatomy--gap) + 0.5rem);
}
.anatomy-marker-item {
	left: calc(var(--anatomy--gap) + var(--anatomy--item) / 2);
}
.anatomy-marker-leading {
	left: calc(var(--anatomy--third) + 1.375rem);
}
.anatomy-marker-label {
	left: calc(var(--anatomy--third) + 3.375rem);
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
