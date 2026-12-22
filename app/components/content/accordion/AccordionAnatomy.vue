<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of an accordion, numbered on a reference Accordion with its first section
 * open. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::accordion-anatomy
 * 1. **Container** — The root, a `<div>`.
 * 2. **Header** — A `<summary>`.
 * ::
 * ```
 */
</script>

<template>
	<figure class="accordion-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 py-14" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Accordion class="anatomy-accordion">
					<AccordionItem heading="How long does delivery take?" open>
						Two to four working days. We'll email you a link to follow it.
					</AccordionItem>
					<AccordionItem heading="Can I return something?" />
				</Accordion>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-header">2</span>
				<span class="anatomy-marker anatomy-marker-heading">3</span>
				<span class="anatomy-marker anatomy-marker-icon">4</span>
				<span class="anatomy-marker anatomy-marker-content">5</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.accordion-anatomy {
	color-scheme: light;
}
.dark .accordion-anatomy {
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

/* Every number sits beside what it names, and a line joins the two. The accordion's sizes
   are fixed here, so each line knows where its part is. */
.anatomy-stage {
	/* How far a number sits from the accordion. */
	--anatomy--distance: 0.75rem;
	--anatomy--header: 2.75rem;

	position: relative;
	/* Room for the numbers on both sides, on the narrowest screens too. */
	width: min(20rem, 100% - 5rem);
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
.anatomy-accordion {
	outline: 1px solid color-mix(in srgb, currentColor 40%, transparent);
}
.anatomy-accordion :deep([data-slot="trigger"]) {
	/* One line of text, so the numbers above it line up. */
	height: var(--anatomy--header);
	white-space: nowrap;
}
.anatomy-accordion :deep(.accordion-item[open] > [data-slot="trigger"]),
.anatomy-accordion
	:deep(.accordion-item[open] :is([data-slot="heading"], [data-slot="icon"], [data-slot="body"])) {
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: -1px;
}
.anatomy-accordion :deep([data-slot="heading"]) {
	overflow: hidden;
	text-overflow: ellipsis;
}

/* The container's number sits below it. */
.anatomy-marker-container {
	top: calc(100% + var(--anatomy--distance));
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-container::before {
	bottom: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
}
/* The header's number and the content's sit before them. */
.anatomy-marker-header,
.anatomy-marker-content {
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-header {
	top: calc(var(--anatomy--header) / 2);
}
.anatomy-marker-content {
	top: calc(var(--anatomy--header) + 1.5rem);
}
.anatomy-marker-header::before,
.anatomy-marker-content::before {
	top: 50%;
	left: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
/* The heading's number and the icon's sit above them, and their lines cross the header's edge. */
.anatomy-marker-heading,
.anatomy-marker-icon {
	bottom: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-heading {
	left: 25%;
	translate: -50% 0;
}
.anatomy-marker-icon {
	/* The middle of the icon: the header's padding and half the icon. */
	right: 1rem;
	translate: 50% 0;
}
.anatomy-marker-heading::before,
.anatomy-marker-icon::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + 0.875rem);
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
