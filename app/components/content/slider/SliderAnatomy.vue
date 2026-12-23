<script setup lang="ts">
import Slider from "~/reference/slider/Slider.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a slider, numbered on a reference Slider. The list the numbers point to is the
 * default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::slider-anatomy
 * 1. **Control** — The native input.
 * 2. **Track** — The whole scale.
 * ::
 * ```
 */
const marks = [
	{ value: 0, label: "$0" },
	{ value: 50, label: "$50" },
	{ value: 100, label: "$100" },
];
</script>

<template>
	<figure class="slider-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-16 pb-16" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Slider aria-label="Price" :value="50" :marks="marks" size="lg" />
				<!-- The native input is invisible, so its outline stands for it. -->
				<span class="anatomy-control" />
				<span class="anatomy-marker anatomy-marker-control">1</span>
				<span class="anatomy-marker anatomy-marker-track">2</span>
				<span class="anatomy-marker anatomy-marker-fill">3</span>
				<span class="anatomy-marker anatomy-marker-thumb">4</span>
				<span class="anatomy-marker anatomy-marker-marks">5</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.slider-anatomy {
	color-scheme: light;
}
.dark .slider-anatomy {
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
/* The input covers the slider's first 24px, over the track and the thumb. */
.anatomy-control {
	position: absolute;
	inset: 0 0 auto;
	height: 1.5rem;
	border: 1px dashed var(--ui-text-muted);
	border-radius: 0.25rem;
}
.anatomy-marker-control {
	left: 6%;
}
.anatomy-marker-track {
	left: 75%;
}
.anatomy-marker-fill {
	left: 27%;
}
.anatomy-marker-thumb {
	left: 50%;
}
/* The input's line stops at its edge, and the others go on to the part they name. */
.anatomy-marker-track::before,
.anatomy-marker-fill::before {
	height: calc(var(--anatomy--distance) + 0.5rem);
}
/* The marks are under the track, so their number is under them. */
.anatomy-marker-marks {
	top: calc(100% + var(--anatomy--distance));
	bottom: auto;
	left: 50%;
}
.anatomy-marker-marks::before {
	top: auto;
	bottom: 100%;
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
