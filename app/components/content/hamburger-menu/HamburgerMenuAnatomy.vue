<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a hamburger menu, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::hamburger-menu-anatomy
 * 1. **Container** — What people press.
 * 2. **Bars** — Three plain lines.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure
		class="hamburger-menu-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-8 py-12" inert aria-hidden="true">
			<div class="relative">
				<HamburgerMenu class="anatomy-hamburger-menu" show-label />
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-bars">2</span>
				<span class="anatomy-marker anatomy-marker-label">3</span>
				<span class="anatomy-marker anatomy-marker-focus">4</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.hamburger-menu-anatomy {
	color-scheme: light;
}
:global(.dark .hamburger-menu-anatomy) {
	color-scheme: dark;
}

/* Drawn at twice its size, with the dashed edge that only the diagram has, and its focus ring. */
.anatomy-hamburger-menu {
	--hamburger-menu--height: 4.5rem;
	--hamburger-menu--padding: 1rem;
	--hamburger-menu--gap: 1rem;
	--hamburger-menu--font-size: 1.75rem;
	--hamburger-menu--radius: 0.75rem;
	--hamburger-menu--bars--width: 2.5rem;
	--hamburger-menu--bars--gap: 0.75rem;
	--hamburger-menu--bars--thickness: 0.25rem;

	border: 1px dashed var(--ui-border-accented);
	outline: 2px solid var(--color--focus);
	outline-offset: 4px;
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
	top: 1.625rem;
	left: -2rem;
}
.anatomy-marker-bars {
	top: -2rem;
	left: 1.625rem;
}
.anatomy-marker-label {
	top: -2rem;
	right: 2.5rem;
}
.anatomy-marker-focus {
	right: -2rem;
	bottom: -0.625rem;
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
