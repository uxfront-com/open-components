<script setup lang="ts">
import Progress from "~/reference/progress/Progress.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a progress bar, numbered on a reference Progress. The list the numbers point
 * to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::progress-anatomy
 * 1. **Track** — The root, a `<div>`.
 * 2. **Fill** — How much is done.
 * ::
 * ```
 */
</script>

<template>
	<figure class="progress-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-16 pb-10" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Progress label="Uploading files" :value="50" size="xl" />
				<span class="anatomy-marker anatomy-marker-track">1</span>
				<span class="anatomy-marker anatomy-marker-fill">2</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.progress-anatomy {
	color-scheme: light;
}
.dark .progress-anatomy {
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

/* Every number sits above what it names, and a line joins the two. */
.anatomy-stage {
	/* How far a number sits from what it names. */
	--anatomy--distance: 0.75rem;

	position: relative;
	width: 100%;
	max-width: 20rem;
}
.anatomy-marker {
	position: absolute;
	bottom: calc(100% + var(--anatomy--distance));
	translate: -50% 0;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	top: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
	background: var(--ui-bg-inverted);
}
/* The fill is the first half, so the track shows in the second. */
.anatomy-marker-track {
	left: 75%;
}
.anatomy-marker-fill {
	left: 25%;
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
