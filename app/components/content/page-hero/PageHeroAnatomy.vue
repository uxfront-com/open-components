<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import "~/reference/button/tokens.css";

import engine from "./examples/engine.svg?url";

/**
 * The parts of a page hero, numbered on a reference Page Hero, with a dashed line around the
 * boxes that have no look of their own. The list the numbers point to is the default slot, so
 * the page's markdown keeps it:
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
		<div class="p-6" inert aria-hidden="true">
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
.anatomy-hero {
	--page-hero--column--min-width: 13rem;
	--page-hero--padding-block: 3rem;
	--page-hero--padding-inline: 3rem;
}
.anatomy-hero,
.anatomy-hero :deep(:is([data-slot="content"], [data-slot="headline"])) {
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-hero :deep([data-slot="content"]) {
	outline-offset: 1.25rem;
}
.anatomy-hero :deep([data-slot="headline"]) {
	outline-offset: 0.375rem;
}

/* Every number is drawn by the part it names, so it stays with it when the text wraps. */
.anatomy-hero,
.anatomy-hero
	:deep(
		:is(
			[data-slot="content"],
			[data-slot="headline"],
			[data-slot="headline"] > *,
			[data-slot="actions"],
			[data-slot="media"]
		)
	) {
	position: relative;
}
.anatomy-hero::after,
.anatomy-hero
	:deep(
		:is(
			[data-slot="content"],
			[data-slot="headline"],
			[data-slot="headline"] > *,
			[data-slot="actions"],
			[data-slot="media"]
		)::after
	),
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
.anatomy-hero
	:deep(
		:is(
			[data-slot="content"],
			[data-slot="headline"],
			[data-slot="headline"] > *,
			[data-slot="actions"],
			[data-slot="media"]
		)::after
	) {
	position: absolute;
	inset-block-start: 50%;
	inset-inline-start: -2.5rem;
	translate: 0 -50%;
}
.anatomy-hero::after {
	content: "1";
	inset-block-start: 0;
	inset-inline-start: -0.625rem;
	translate: 0 -0.625rem;
}
.anatomy-hero :deep([data-slot="content"])::after {
	content: "2";
	inset-block-start: -1.875rem;
	inset-inline-start: -1.875rem;
	translate: none;
}
.anatomy-hero :deep([data-slot="headline"])::after {
	content: "3";
	inset-block-start: -1rem;
	inset-inline: auto -1rem;
	translate: none;
}
.anatomy-hero :deep([data-slot="eyebrow"])::after {
	content: "4";
}
.anatomy-hero :deep([data-slot="heading"])::after {
	content: "5";
}
.anatomy-hero :deep([data-slot="body"])::after {
	content: "6";
}
.anatomy-hero :deep([data-slot="actions"])::after {
	content: "7";
}
.anatomy-hero :deep([data-slot="media"])::after {
	content: "8";
	inset-block-start: -0.625rem;
	inset-inline: auto -0.625rem;
	translate: none;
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
