<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import CarouselRoom from "./examples/CarouselRoom.vue";
import { roomOf, roomSlides } from "./rooms";

import "~/reference/button/tokens.css";

/**
 * The parts of a carousel, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::carousel-anatomy
 * 1. **Container** — What holds it all.
 * 2. **Heading** — What the slides are of.
 * …
 * ::
 * ```
 */
const slides = roomSlides();
</script>

<template>
	<figure class="carousel-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="px-8 py-10" inert aria-hidden="true">
			<div class="anatomy-carousel mx-auto max-w-md">
				<Carousel label="Photos of the flat" :slides="slides">
					<template #heading><p class="font-semibold">Photos of the flat</p></template>
					<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
				</Carousel>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-heading">2</span>
				<span class="anatomy-marker anatomy-marker-count">3</span>
				<span class="anatomy-marker anatomy-marker-previous">4</span>
				<span class="anatomy-marker anatomy-marker-next">5</span>
				<span class="anatomy-marker anatomy-marker-list">6</span>
				<span class="anatomy-marker anatomy-marker-slide">7</span>
				<span class="anatomy-marker anatomy-marker-more">8</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.carousel-anatomy {
	color-scheme: light;
}
:global(.dark .carousel-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the container draws nothing. */
.anatomy-carousel {
	position: relative;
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
/* Each marker sits above or below its part. */
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-container {
	top: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-heading {
	top: -1.625rem;
	left: 2.5rem;
}
.anatomy-marker-count {
	top: -1.625rem;
	right: 6.375rem;
}
.anatomy-marker-previous {
	top: -1.625rem;
	right: 3.25rem;
}
.anatomy-marker-next {
	top: -1.625rem;
	right: 0.5rem;
}
.anatomy-marker-list {
	bottom: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-slide {
	bottom: -1.625rem;
	left: 40%;
}
.anatomy-marker-more {
	right: -0.625rem;
	bottom: 40%;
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
