<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import "~/reference/button/tokens.css";

import engine from "./examples/engine.svg?url";

/**
 * The parts of a page hero, numbered on a reference Page Hero, with a line from each number to
 * its part and a dashed line around the boxes that have no look of their own. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::page-hero-anatomy
 * 1. **Container** — The `<section>`, as wide as the page.
 * 2. **Content** — The column with all the text.
 * ::
 * ```
 */
</script>

<template>
	<figure class="page-hero-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="anatomy-stage" inert aria-hidden="true">
			<PageHero
				heading="Programs for the Analytical Engine"
				:heading-level="2"
				orientation="horizontal"
				size="sm"
				class="anatomy-hero"
			>
				<template #eyebrow>New</template>
				<p>Write a program on cards, and run it on the Engine.</p>
				<template #actions>
					<Button color="primary" href="#anatomy">Write a program</Button>
				</template>
				<template #media><img :src="engine" alt="" width="960" height="600" /></template>
			</PageHero>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.page-hero-anatomy {
	color-scheme: light;
}
.dark .page-hero-anatomy {
	color-scheme: dark;
}
</style>

<style scoped>
/* Every number sits outside the hero, and a line with a dot at its end joins it to its part. */
.anatomy-stage {
	/* From a number to the hero's edge. */
	--anatomy--distance: 0.75rem;

	padding: 2.75rem 2.75rem 1.5rem;
}
.anatomy-hero {
	--page-hero--column--min-width: 13rem;
	--page-hero--padding-block: 3rem;
	--page-hero--padding-inline: 2rem;
	--page-hero--heading--font-size: 1.75rem;
	--anatomy--content-offset: 1.25rem;
	--anatomy--headline-offset: 0.5rem;
}
.anatomy-hero,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="headline"])) {
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-hero :deep([data-slot="content"]) {
	outline-offset: var(--anatomy--content-offset);
}
.anatomy-hero :deep([data-slot="headline"]) {
	outline-offset: var(--anatomy--headline-offset);
}

/* Each part draws its own number in `::after` and its line in `::before`, so they stay with it
   when the text wraps. `--anatomy--line` is the line's length, from the number to the part. */
.anatomy-hero,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="media"], [data-slot="actions"])),
.anatomy-hero :deep(:is([data-slot="headline"], [data-slot="headline"] > *)) {
	position: relative;
}
.anatomy-hero::after,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="media"], [data-slot="actions"])::after),
.anatomy-hero :deep(:is([data-slot="headline"], [data-slot="headline"] > *)::after),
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
	text-indent: 0;
}
.anatomy-hero::after,
.anatomy-hero::before,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="media"], [data-slot="actions"])::after),
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="media"], [data-slot="actions"])::before),
.anatomy-hero :deep(:is([data-slot="headline"], [data-slot="headline"] > *)::after),
.anatomy-hero :deep(:is([data-slot="headline"], [data-slot="headline"] > *)::before) {
	position: absolute;
}
.anatomy-hero::before,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="media"], [data-slot="actions"])::before),
.anatomy-hero :deep(:is([data-slot="headline"], [data-slot="headline"] > *)::before) {
	content: "";
	background:
		radial-gradient(circle closest-side, var(--ui-bg-inverted) 90%, transparent)
			var(--anatomy--end) / 5px 5px no-repeat,
		linear-gradient(var(--ui-bg-inverted), var(--ui-bg-inverted)) center / var(--anatomy--stroke)
			no-repeat;
}

/* The boxes, from above: the line stops at the top edge of the box. */
.anatomy-hero,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="headline"])) {
	--anatomy--end: 50% 100%;
	--anatomy--stroke: 1px 100%;
}
.anatomy-hero::before,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="headline"])::before) {
	bottom: calc(100% + var(--anatomy--edge));
	left: var(--anatomy--at);
	width: 5px;
	height: var(--anatomy--line);
	translate: -50% 0;
}
.anatomy-hero::after,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="headline"])::after) {
	bottom: calc(100% + var(--anatomy--edge) + var(--anatomy--line));
	left: var(--anatomy--at);
	translate: -50% 0;
}
.anatomy-hero {
	--anatomy--at: 0.75rem;
	--anatomy--edge: 0px;
	--anatomy--line: var(--anatomy--distance);
}
.anatomy-hero :deep([data-slot="content"]) {
	--anatomy--at: 0.75rem;
	--anatomy--edge: var(--anatomy--content-offset);
	--anatomy--line: calc(
		var(--anatomy--distance) + var(--page-hero--padding-block) - var(--anatomy--edge)
	);
}
.anatomy-hero :deep([data-slot="headline"]) {
	--anatomy--at: 2.75rem;
	--anatomy--edge: var(--anatomy--headline-offset);
	--anatomy--line: calc(
		var(--anatomy--distance) + var(--page-hero--padding-block) - var(--anatomy--edge)
	);
}

/* What's in the boxes, from the side: the text and the actions from the left, the media from the right. */
.anatomy-hero :deep(:is([data-slot="headline"] > *, [data-slot="actions"], [data-slot="media"])) {
	--anatomy--end: 100% 50%;
	--anatomy--stroke: 100% 1px;
	/* Keeps the dot off the first letter. */
	--anatomy--edge: 0.1875rem;
	--anatomy--line: calc(
		var(--anatomy--distance) + var(--page-hero--padding-inline) - var(--anatomy--edge)
	);
}
.anatomy-hero
	:deep(:is([data-slot="headline"] > *, [data-slot="actions"], [data-slot="media"])::before) {
	top: 50%;
	right: calc(100% + var(--anatomy--edge));
	width: var(--anatomy--line);
	height: 5px;
	translate: 0 -50%;
}
.anatomy-hero
	:deep(:is([data-slot="headline"] > *, [data-slot="actions"], [data-slot="media"])::after) {
	top: 50%;
	right: calc(100% + var(--anatomy--edge) + var(--anatomy--line));
	translate: 0 -50%;
}
.anatomy-hero :deep([data-slot="media"]) {
	--anatomy--end: 0 50%;
}
.anatomy-hero :deep([data-slot="media"]::before) {
	right: auto;
	left: calc(100% + var(--anatomy--edge));
}
.anatomy-hero :deep([data-slot="media"]::after) {
	right: auto;
	left: calc(100% + var(--anatomy--edge) + var(--anatomy--line));
}

.anatomy-hero::after {
	content: "1";
}
.anatomy-hero :deep([data-slot="content"]::after) {
	content: "2";
}
.anatomy-hero :deep([data-slot="headline"]::after) {
	content: "3";
}
.anatomy-hero :deep([data-slot="eyebrow"]::after) {
	content: "4";
}
.anatomy-hero :deep([data-slot="heading"]::after) {
	content: "5";
}
.anatomy-hero :deep([data-slot="body"]::after) {
	content: "6";
}
.anatomy-hero :deep([data-slot="actions"]::after) {
	content: "7";
}
.anatomy-hero :deep([data-slot="media"]::after) {
	content: "8";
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
