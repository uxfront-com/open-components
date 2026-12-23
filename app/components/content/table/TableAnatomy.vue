<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a table, numbered on a reference Table with a sorted column and a row
 * selected. The list the numbers point to is the default slot, so the page's markdown
 * keeps it:
 *
 * ```md
 * ::table-anatomy
 * 1. **Caption** — The table's name.
 * 2. **Header** — A `<th>` for each column.
 * ::
 * ```
 */
const columns: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "role", label: "Role" },
];
// Short names, so they fit between the numbers on the narrowest screens.
const rows = [
	{ id: "ada", name: "Ada", role: "Owner" },
	{ id: "grace", name: "Grace", role: "Admin" },
];
</script>

<template>
	<figure class="table-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-4 py-12" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Table
					id="anatomy"
					class="anatomy-table"
					caption="Team"
					size="sm"
					:columns="columns"
					:rows="rows"
					:sort="{ key: 'name', direction: 'ascending' }"
					:selected="['ada']"
					selectable
				/>
				<span class="anatomy-marker anatomy-marker-region">1</span>
				<span class="anatomy-marker anatomy-marker-caption">2</span>
				<span class="anatomy-marker anatomy-marker-header">3</span>
				<span class="anatomy-marker anatomy-marker-sort">4</span>
				<span class="anatomy-marker anatomy-marker-check">5</span>
				<span class="anatomy-marker anatomy-marker-name">6</span>
				<span class="anatomy-marker anatomy-marker-cell">7</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.table-anatomy {
	color-scheme: light;
}
.dark .table-anatomy {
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

/* Every number sits beside what it names, and a line joins the two. The table's sizes are
   fixed here, so each line knows where its part is. */
.anatomy-stage {
	/* How far a number sits from the table. */
	--anatomy--distance: 0.75rem;
	--anatomy--row: 2.75rem;
	/* The caption, then the header, then the two rows. */
	--anatomy--caption: 2.25rem;

	position: relative;
	/* Room for the numbers on both sides, on the narrowest screens too. */
	width: min(20rem, 100% - 4.5rem);
}
.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}

/* The parts, outlined. */
.anatomy-table {
	--table--background: var(--ui-bg);
	outline: 1px solid color-mix(in srgb, currentColor 40%, transparent);
}
.anatomy-table :deep([data-slot="table"]) {
	table-layout: fixed;
}
.anatomy-table :deep([data-slot="caption"]) {
	box-sizing: border-box;
	height: var(--anatomy--caption);
	padding-block: 0.375rem;
}
.anatomy-table :deep(tr) {
	height: var(--anatomy--row);
	white-space: nowrap;
}
.anatomy-table :deep([data-slot="head"] [data-slot="check"]) {
	width: 2.5rem;
}
.anatomy-table :deep(:is([data-slot="caption"], [data-slot="column"], [data-slot="arrow"])),
.anatomy-table :deep([data-slot="row"]:first-child :is([data-slot="check"], [data-slot="cell"])),
.anatomy-table :deep([data-slot="row"]:last-child [data-slot="name"]) {
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: -2px;
}

/* The region's number and the last name's sit below them. */
.anatomy-marker-region,
.anatomy-marker-name {
	top: calc(100% + var(--anatomy--distance));
	translate: -50% 0;
}
.anatomy-marker-region {
	left: 75%;
}
.anatomy-marker-name {
	/* Past the checkbox's column, near the start of the name. */
	left: 4rem;
}
.anatomy-marker-region::before,
.anatomy-marker-name::before {
	bottom: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
}
/* The caption's number and the first checkbox's sit before them. */
.anatomy-marker-caption,
.anatomy-marker-check {
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-caption {
	top: calc(var(--anatomy--caption) / 2);
}
.anatomy-marker-check {
	top: calc(var(--anatomy--caption) + 1.5 * var(--anatomy--row));
}
/* The last header's number and the first row's last cell's sit after them. */
.anatomy-marker-header,
.anatomy-marker-cell {
	left: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-header {
	top: calc(var(--anatomy--caption) + 0.5 * var(--anatomy--row));
}
.anatomy-marker-cell {
	top: calc(var(--anatomy--caption) + 1.5 * var(--anatomy--row));
}
.anatomy-marker:is(.anatomy-marker-caption, .anatomy-marker-check)::before {
	top: 50%;
	left: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
.anatomy-marker:is(.anatomy-marker-header, .anatomy-marker-cell)::before {
	top: 50%;
	right: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
/* The sort button's number sits above it, and its line crosses the caption to reach the arrow. */
.anatomy-marker-sort {
	bottom: calc(100% + var(--anatomy--distance));
	/* The middle of the arrow: the checkbox's column, the header's padding, its label and half the icon. */
	left: 6rem;
	translate: -50% 0;
}
.anatomy-marker-sort::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + var(--anatomy--caption) + 0.75rem);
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
