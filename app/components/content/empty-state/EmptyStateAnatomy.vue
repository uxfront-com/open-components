<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./examples/EmptyStatePicture.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of an empty state, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::empty-state-anatomy
 * 1. **Container** — What holds it all.
 * 2. **Picture** — Decoration.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure class="empty-state-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 py-10" inert aria-hidden="true">
			<div class="anatomy-empty-state">
				<EmptyState heading="No projects yet">
					<template #media><EmptyStatePicture name="folder" /></template>
					Projects hold your team's work.
					<template #actions><Button>Add project</Button></template>
				</EmptyState>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-picture">2</span>
				<span class="anatomy-marker anatomy-marker-heading">3</span>
				<span class="anatomy-marker anatomy-marker-text">4</span>
				<span class="anatomy-marker anatomy-marker-actions">5</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.empty-state-anatomy {
	color-scheme: light;
}
:global(.dark .empty-state-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the container draws nothing. */
.anatomy-empty-state {
	position: relative;
	width: min(20rem, 100%);
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-marker,
.anatomy-parts :deep(li)::before {
	display: inline-flex;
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
/* Each marker sits beside the empty state, level with its part. */
.anatomy-marker {
	position: absolute;
	right: -1.75rem;
}
.anatomy-marker-container {
	top: -0.625rem;
	right: auto;
	left: -0.625rem;
}
.anatomy-marker-picture {
	top: 2.875rem;
}
.anatomy-marker-heading {
	top: 6.0625rem;
}
.anatomy-marker-text {
	top: 7.8125rem;
}
.anatomy-marker-actions {
	bottom: 2.625rem;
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
