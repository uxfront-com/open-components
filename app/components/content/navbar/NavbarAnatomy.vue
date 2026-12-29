<script setup lang="ts">
import Link from "~/reference/link/Link.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a navbar, numbered on the reference implementation, with its search button beside
 * the search it stands in for. The list the numbers point to is the default slot, so the page's
 * markdown keeps it:
 *
 * ```md
 * ::navbar-anatomy
 * 1. **Bar** — The root, a `<header>`.
 * 2. **Brand** — A link home.
 * …
 * ::
 * ```
 */
const items = [{ label: "Products", href: "#products" }];
</script>

<template>
	<figure class="navbar-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="overflow-x-auto" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Navbar class="anatomy-bar">
					<template #brand><NavbarBrand /></template>
					<NavigationMenu :items="items" collapse="never" />
					<template #search><NavbarSearch label="Search" /></template>
					<template #actions>
						<Link href="#cart" variant="standalone" color="neutral">Cart</Link>
					</template>
				</Navbar>
				<span class="anatomy-marker anatomy-marker-bar">1</span>
				<span class="anatomy-marker anatomy-marker-brand">2</span>
				<span class="anatomy-marker anatomy-marker-navigation">3</span>
				<span class="anatomy-marker anatomy-marker-toggle">4</span>
				<span class="anatomy-marker anatomy-marker-search">5</span>
				<span class="anatomy-marker anatomy-marker-actions">6</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.navbar-anatomy {
	color-scheme: light;
}
.dark .navbar-anatomy {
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

/* Every part has a fixed width here, so each number's line knows where its part is. */
.anatomy-stage {
	--anatomy--distance: 1rem;
	--anatomy--padding: 1rem;
	--anatomy--gap: 1rem;
	--anatomy--part: 5.5rem;
	--anatomy--step: calc(var(--anatomy--part) + var(--anatomy--gap));

	position: relative;
	width: calc(var(--anatomy--step) * 5 - var(--anatomy--gap) + var(--anatomy--padding) * 2);
	margin: 3.25rem auto;
}
.anatomy-bar {
	--navbar--gap: var(--anatomy--gap);
	--navbar--padding-inline: var(--anatomy--padding);

	flex-wrap: nowrap;
	outline: 1px dashed color-mix(in srgb, currentColor 50%, transparent);
}
.anatomy-bar > :deep(*) {
	display: flex;
	flex: none;
	justify-content: center;
	width: var(--anatomy--part);
	margin: 0;
	outline: 1px dashed color-mix(in srgb, currentColor 40%, transparent);
	outline-offset: 3px;
}
/* The field is as narrow as its part here, or it would cover the ones beside it. */
.anatomy-bar :deep(form),
.anatomy-bar :deep(.input) {
	width: 100%;
	min-width: 0;
}
.anatomy-marker {
	position: absolute;
	bottom: calc(100% + var(--anatomy--distance));
	left: calc(
		var(--anatomy--padding) + var(--anatomy--part) / 2 + var(--anatomy--step) *
			var(--anatomy--column)
	);
	translate: -50% 0;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + 0.5rem);
	background: var(--ui-bg-inverted);
}
/* The bar's number sits below it. */
.anatomy-marker-bar {
	top: calc(100% + var(--anatomy--distance));
	bottom: auto;
	left: 1.25rem;
}
.anatomy-marker-bar::before {
	top: auto;
	bottom: 100%;
	height: var(--anatomy--distance);
}
.anatomy-marker-brand {
	--anatomy--column: 0;
}
.anatomy-marker-navigation {
	--anatomy--column: 1;
}
.anatomy-marker-toggle {
	--anatomy--column: 2;
}
.anatomy-marker-search {
	--anatomy--column: 3;
}
.anatomy-marker-actions {
	--anatomy--column: 4;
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
