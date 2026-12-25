<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a navigation menu, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::navigation-menu-anatomy
 * 1. **Container** — What holds it all.
 * 2. **Menu button** — On a small screen.
 * …
 * ::
 * ```
 */
const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{
				label: "Sound",
				items: [
					{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
					{ label: "Speakers", href: "#speakers" },
				],
			},
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
</script>

<template>
	<figure
		class="navigation-menu-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-8 py-10" inert aria-hidden="true">
			<div class="anatomy-navigation-menu">
				<NavigationMenu :items="items" current="#headphones" collapse="never" />
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-toggle">2</span>
				<span class="anatomy-marker anatomy-marker-list">3</span>
				<span class="anatomy-marker anatomy-marker-section">4</span>
				<span class="anatomy-marker anatomy-marker-panel">5</span>
				<span class="anatomy-marker anatomy-marker-group">6</span>
				<span class="anatomy-marker anatomy-marker-link">7</span>
				<span class="anatomy-marker anatomy-marker-description">8</span>
				<span class="anatomy-marker anatomy-marker-current">9</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.navigation-menu-anatomy {
	color-scheme: light;
}
:global(.dark .navigation-menu-anatomy) {
	color-scheme: dark;
}

/* The outlines are only in the diagram, since the container and the list draw nothing. */
.anatomy-navigation-menu {
	position: relative;
	box-sizing: border-box;
	width: 16.5rem;
	height: 13.5rem;
	outline: 1px dashed var(--ui-border-accented);
}
/* Every part at once, in the page: the button of a small screen, and an open section. */
.anatomy-navigation-menu :deep(.navigation-menu) {
	display: flex;
	gap: 0.5rem;
}
.anatomy-navigation-menu :deep([data-slot="toggle"]) {
	display: block;
}
.anatomy-navigation-menu :deep([data-slot="list"]) {
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-navigation-menu :deep([data-slot="trigger"] > svg) {
	rotate: 180deg;
}
.anatomy-navigation-menu :deep([data-slot="panel"]) {
	position: absolute;
	inset: 2.75rem auto auto 2.75rem;
	display: flex;
	width: 13.5rem;
	height: auto;
	margin: 0;
	padding: 0.5rem;
	border: 1px solid var(--navigation-menu--panel--border-color);
	border-radius: var(--navigation-menu--panel--radius);
	background: var(--navigation-menu--panel--background);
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
/* Each marker sits just off its part. */
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-container {
	bottom: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-toggle {
	top: 2.5rem;
	left: 0.5rem;
}
.anatomy-marker-list {
	top: 0.5rem;
	left: 14rem;
}
.anatomy-marker-section {
	top: -0.875rem;
	left: 5.5rem;
}
.anatomy-marker-panel {
	top: 11.25rem;
	left: 2.125rem;
}
.anatomy-marker-group {
	top: 3.625rem;
	left: 8rem;
}
.anatomy-marker-link {
	top: 9.375rem;
	left: 9.5rem;
}
.anatomy-marker-description {
	top: 7.5rem;
	left: 11.75rem;
}
.anatomy-marker-current {
	top: 5.875rem;
	left: 1.25rem;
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
