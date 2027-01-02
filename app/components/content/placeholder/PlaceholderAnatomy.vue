<script setup lang="ts">
import Placeholder from "~/reference/placeholder/Placeholder.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a placeholder, numbered on a reference Placeholder. The list the numbers point
 * to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::placeholder-anatomy
 * 1. **Box** — A plain `<div>`.
 * 2. **Label** — What will go there.
 * ::
 * ```
 */
</script>

<template>
	<figure class="placeholder-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-10 pb-10" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Placeholder label="Hero image" class="min-h-32" />
				<span class="anatomy-marker anatomy-marker-box">1</span>
				<span class="anatomy-marker anatomy-marker-label">2</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.placeholder-anatomy {
	color-scheme: light;
}
.dark .placeholder-anatomy {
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
	container-type: inline-size;
	width: 100%;
	max-width: 18rem;
	padding-inline: 2rem;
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
.anatomy-marker-box {
	top: 50%;
	left: 0;
}
.anatomy-marker-box::before {
	left: 100%;
}
.anatomy-marker-label {
	top: 50%;
	right: 0;
}
.anatomy-marker-label::before {
	right: 100%;
	/* Past the box's edge, to the end of the label in the middle. */
	width: calc(50cqi + 2rem - 1.25rem - 2.5rem);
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
