<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperStep } from "~/reference/stepper/Stepper.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a stepper, numbered on the reference implementation, with room for its names and
 * compact. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::stepper-anatomy
 * 1. **Container** — What holds it all.
 * 2. **Step** — A name and its mark.
 * …
 * ::
 * ```
 */
const steps: Array<StepperStep> = [
	{ value: "cart", label: "Cart", status: "done" },
	{ value: "address", label: "Address", reachable: true },
	{ value: "gift", label: "Gift note", optional: true },
];
</script>

<template>
	<figure class="stepper-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="grid gap-14 px-10 py-10" inert aria-hidden="true">
			<!-- Wider than a phone, so it scrolls there and keeps the wide layout. -->
			<div class="overflow-x-auto p-3">
				<div class="anatomy-stepper anatomy-stepper-wide">
					<Stepper :steps="steps" model-value="address" />
					<span class="anatomy-marker anatomy-marker-container">1</span>
					<span class="anatomy-marker anatomy-marker-step">2</span>
					<span class="anatomy-marker anatomy-marker-mark">3</span>
					<span class="anatomy-marker anatomy-marker-name">4</span>
					<span class="anatomy-marker anatomy-marker-note">5</span>
					<span class="anatomy-marker anatomy-marker-line">6</span>
				</div>
			</div>
			<div class="anatomy-stepper anatomy-stepper-compact">
				<Stepper :steps="steps" model-value="address" />
				<span class="anatomy-marker anatomy-marker-summary">7</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.stepper-anatomy {
	color-scheme: light;
}
:global(.dark .stepper-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the container draws nothing. */
.anatomy-stepper {
	position: relative;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-stepper-wide {
	width: 41rem;
}
.anatomy-stepper-compact {
	width: min(18rem, 100%);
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
/* Three equal steps, so the middle of each is at a sixth, a half and five sixths of the width. */
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-container {
	top: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-step {
	top: 1.875rem;
	left: calc(16.67% - 2.75rem);
}
.anatomy-marker-mark {
	top: 0.25rem;
	left: calc(50% + 1.25rem);
}
.anatomy-marker-name {
	top: 2.0625rem;
	left: calc(50% + 2rem);
}
.anatomy-marker-note {
	top: 3.375rem;
	left: calc(83.33% + 2rem);
}
.anatomy-marker-line {
	top: 0.25rem;
	left: calc(66.67% - 0.625rem);
}
.anatomy-marker-summary {
	top: 0.125rem;
	right: -1.75rem;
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
