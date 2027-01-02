<script setup lang="ts">
import Chip from "~/reference/chip/Chip.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a chip, numbered on a reference Chip around a button. The wrapper can't be seen,
 * so it's drawn in a dashed outline. The list the numbers point to is the default slot, so the
 * page's markdown keeps it:
 *
 * ```md
 * ::chip-anatomy
 * 1. **Wrapper** — The root, a `<span>`.
 * 2. **What it marks** — Your own element.
 * ::
 * ```
 */
</script>

<template>
	<figure class="chip-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-16 pb-12" inert aria-hidden="true">
			<div class="anatomy-stage">
				<span class="anatomy-marker anatomy-marker-start">1</span>
				<Chip class="anatomy-chip" size="xl" color="error" label="5">
					<button type="button" class="anatomy-marked" aria-label="Notifications, 5 unread">
						<UIcon name="i-lucide-bell" mode="svg" class="size-8" />
					</button>
				</Chip>
				<span class="anatomy-marker anatomy-marker-end">2</span>
				<span class="anatomy-marker anatomy-marker-top">3</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.chip-anatomy {
	background: Canvas;
	color-scheme: light;
}
.dark .chip-anatomy {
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

/* Every number sits beside what it names, and a line joins the two. */
.anatomy-stage {
	/* How far a number sits from the wrapper. */
	--anatomy--distance: 1.5rem;

	position: relative;
	display: flex;
}
.anatomy-chip {
	outline: 1px dashed var(--ui-border-accented);
	outline-offset: 0.5rem;
}
.anatomy-marked {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 5rem;
	height: 5rem;
	border: 1px solid var(--ui-border-accented);
	border-radius: 0.5rem;
	color: var(--ui-text-highlighted);
}
.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}
/* The wrapper's line ends on its dashed outline. */
.anatomy-marker-start {
	top: 50%;
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-start::before {
	top: 50%;
	left: 100%;
	width: calc(var(--anatomy--distance) - 0.5rem);
	height: 1px;
}
/* The button's runs past the outline, to its edge. */
.anatomy-marker-end {
	top: 50%;
	left: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-end::before {
	top: 50%;
	right: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
/* The indicator's comes down on its middle, 3px in from the corner. */
.anatomy-marker-top {
	right: 0.1875rem;
	bottom: calc(100% + var(--anatomy--distance));
	translate: 50% 0;
}
.anatomy-marker-top::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) - 0.5625rem);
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
