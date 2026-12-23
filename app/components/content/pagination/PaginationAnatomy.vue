<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a pagination, numbered on a reference Pagination on page 2 of 10. The list the
 * numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::pagination-anatomy
 * 1. **Container** — A `<nav>` with a name.
 * 2. **List** — A `<ul>` around the controls.
 * ::
 * ```
 */
// The markers that sit below the row, in the order of its items: Previous, a page, the current
// page, the ellipsis and Next.
const markers = [3, 4, 5, 6, 7];
</script>

<template>
	<figure class="pagination-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-2 pt-12 pb-6" inert aria-hidden="true">
			<div class="anatomy-stage">
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-list">2</span>
				<Pagination class="anatomy-row" :page="2" :pages="10" :siblings="0" size="sm" />
				<span
					v-for="part in markers"
					:key="part"
					class="anatomy-marker anatomy-marker-item"
					:data-marker="part"
					>{{ part }}</span
				>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.pagination-anatomy {
	color-scheme: light;
}
.dark .pagination-anatomy {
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

/* The row's items and the numbers below them share one grid, so each number is level with its item. */
.anatomy-stage {
	/* How far a number sits from what it names. */
	--anatomy--distance: 0.75rem;

	position: relative;
	display: grid;
	grid-template-columns: repeat(7, auto);
	row-gap: var(--anatomy--distance);
	justify-items: center;
}
/* The row and its list are in the grid too, so both are drawn as outlines around it. */
.anatomy-row,
.anatomy-row :deep([data-slot="list"]) {
	display: grid;
	grid-column: 1 / -1;
	grid-template-columns: subgrid;
	column-gap: 0.25rem;
}
.anatomy-row {
	padding: 0.5rem;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-row :deep([data-slot="list"]) {
	padding: 0.25rem;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-marker {
	position: relative;
}
/* Under the row's seven items: Previous, 1, 2, 3, the ellipsis, 10 and Next. */
.anatomy-marker[data-marker="6"] {
	grid-column: 5;
}
.anatomy-marker[data-marker="7"] {
	grid-column: 7;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	bottom: 100%;
	left: 50%;
	width: 1px;
	/* Past the two outlines' padding, to the edge of the item. */
	height: calc(var(--anatomy--distance) + 0.75rem);
	background: var(--ui-bg-inverted);
}
/* These two sit above the outlines they name. */
.anatomy-marker-container,
.anatomy-marker-list {
	position: absolute;
	bottom: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-container {
	left: 1rem;
}
.anatomy-marker-list {
	left: 3.5rem;
}
.anatomy-marker-container::before,
.anatomy-marker-list::before {
	top: 100%;
	bottom: auto;
	height: var(--anatomy--distance);
}
.anatomy-marker-list::before {
	height: calc(var(--anatomy--distance) + 0.5rem);
}

/* The list from the markdown, numbered with the same markers. */
.anatomy-parts :deep(ol) {
	display: grid;
	gap: 0.5rem 1.5rem;
	margin: 0;
	padding: 0;
	list-style: none;
	counter-reset: part;
}
@media (min-width: 40rem) {
	.anatomy-parts :deep(ol) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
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
