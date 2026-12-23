<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";
import Link from "~/reference/link/Link.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a breadcrumb, numbered on a collapsed reference Breadcrumb whose parent step
 * has its focus ring. The list the numbers point to is the default slot, so the page's
 * markdown keeps it:
 *
 * ```md
 * ::breadcrumb-anatomy
 * 1. **Container** — The root, a `<nav>`.
 * 2. **List** — An ordered list.
 * ::
 * ```
 */
// Short names, so the whole trail fits on one line on a phone.
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Audio", href: "#audio" },
	{ label: "Radios", href: "#radios" },
	{ label: "Solo", href: "#solo" },
];
</script>

<template>
	<figure class="breadcrumb-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center overflow-hidden py-16 pr-3 pl-10" inert aria-hidden="true">
			<div class="anatomy-stage">
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-list">2</span>
				<Breadcrumb class="anatomy-breadcrumb" label="Anatomy" :max-items="3" :items="items">
					<template #item="{ item, current }">
						<Link
							variant="standalone"
							:class="{ 'anatomy-focused': item.href === '#radios' }"
							:href="item.href"
							:aria-current="current ? 'page' : undefined"
						>
							{{ item.label
							}}<span v-if="item.href === '#home'" class="anatomy-marker anatomy-marker-above"
								>3</span
							><span v-if="current" class="anatomy-marker anatomy-marker-above">6</span
							><span
								v-if="item.href === '#radios'"
								class="anatomy-marker anatomy-marker-below anatomy-marker-focus"
								>7</span
							>
						</Link>
					</template>
				</Breadcrumb>
				<!-- The separator and the button are the Breadcrumb's own, so their numbers are placed over them. -->
				<span class="anatomy-marker anatomy-marker-below anatomy-marker-separator">4</span>
				<span class="anatomy-marker anatomy-marker-above anatomy-marker-trigger">5</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.breadcrumb-anatomy {
	color-scheme: light;
}
.dark .breadcrumb-anatomy {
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
	text-decoration: none;
}

/* Every number sits above or below what it names, and a line joins the two. */
.anatomy-stage {
	/* How far a number sits from what it names. */
	--anatomy--distance: 1.25rem;
	--anatomy--padding: 0.5rem;

	position: relative;
	padding: var(--anatomy--padding);
	border: 1px dashed var(--ui-border-accented);
	white-space: nowrap;
}
.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	left: 50%;
	width: 1px;
	background: var(--ui-bg-inverted);
}
.anatomy-marker-above {
	bottom: calc(100% + var(--anatomy--distance));
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-above::before {
	top: 100%;
	height: var(--anatomy--distance);
}
.anatomy-marker-below {
	top: calc(100% + var(--anatomy--distance));
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-below::before {
	bottom: 100%;
	height: var(--anatomy--distance);
}

/* These two are placed from the stage's edges, over the first separator and the button. */
.anatomy-marker-separator {
	top: calc(100% + var(--anatomy--distance) - var(--anatomy--padding));
	left: 3.65rem;
}
.anatomy-marker-trigger {
	bottom: calc(100% + var(--anatomy--distance) - var(--anatomy--padding));
	left: 5.15rem;
}
.anatomy-marker-separator::before,
.anatomy-marker-trigger::before {
	height: calc(var(--anatomy--distance) + 0.25rem);
}
/* The ring reaches 4px past its step, so its line stops there. */
.anatomy-marker-focus::before {
	height: calc(var(--anatomy--distance) - 4px);
}

/* The container is the dashed line, and the list is what's inside it, so their numbers sit on
   the left, and their lines end on each one's edge. */
.anatomy-marker-container,
.anatomy-marker-list {
	right: calc(100% + 0.75rem);
}
.anatomy-marker-container {
	top: 0;
	translate: 0 -50%;
}
.anatomy-marker-list {
	top: 50%;
	translate: 0 -50%;
}
.anatomy-marker-container::before,
.anatomy-marker-list::before {
	top: 50%;
	left: 100%;
	height: 1px;
}
.anatomy-marker-container::before {
	width: 0.75rem;
}
.anatomy-marker-list::before {
	width: calc(0.75rem + var(--anatomy--padding));
}

.anatomy-breadcrumb :deep(:is([data-slot="item"] > *, [data-slot="trigger"])) {
	position: relative;
}
.anatomy-focused {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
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
		grid-template-rows: repeat(4, auto);
		grid-auto-flow: column;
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
