<script setup lang="ts">
import Skeleton from "~/reference/skeleton/Skeleton.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a skeleton, numbered on three lines of a reference Skeleton. The list the numbers point
 * to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::skeleton-anatomy
 * 1. **Root** — A `<span>` around the lines.
 * 2. **Line** — One line of text.
 * ::
 * ```
 */
</script>

<template>
	<figure class="skeleton-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-10 pb-10" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Skeleton :lines="3" class="anatomy-root" />
				<span class="anatomy-marker anatomy-marker-root">1</span>
				<span class="anatomy-marker anatomy-marker-line">2</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.skeleton-anatomy {
	color-scheme: light;
}
.dark .skeleton-anatomy {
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

/* Every number sits before what it names, and a line joins the two. */
.anatomy-stage {
	/* How far a number sits from what it names. */
	--anatomy--distance: 0.75rem;

	position: relative;
	width: 100%;
	max-width: 18rem;
	padding-inline: 2rem;
}
/* The root has nothing to see around its lines, so the diagram outlines it. */
.anatomy-root {
	padding: 0.5rem;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-marker {
	position: absolute;
	translate: 0 -50%;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	top: 50%;
	width: var(--anatomy--distance);
	height: 1px;
	background: var(--ui-bg-inverted);
}
.anatomy-marker-root {
	top: 50%;
	left: 0;
}
.anatomy-marker-root::before {
	left: 100%;
}
/* The first line, level with its middle. */
.anatomy-marker-line {
	top: 1.25rem;
	right: 0;
}
.anatomy-marker-line::before {
	right: 100%;
	/* Past the root's outline and padding, to the end of the line. */
	width: calc(var(--anatomy--distance) + 0.5rem);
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
