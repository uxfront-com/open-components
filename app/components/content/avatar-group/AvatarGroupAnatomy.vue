<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";

import { linked } from "./team";

import "~/reference/button/tokens.css";

/**
 * The parts of an avatar group, numbered on the reference implementation with its panel drawn
 * open. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::avatar-group-anatomy
 * 1. **Group** — What holds it all.
 * 2. **List** — The faces.
 * …
 * ::
 * ```
 */
const people = linked("#anatomy");
</script>

<template>
	<figure
		class="avatar-group-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-4 py-10" inert aria-hidden="true">
			<div class="anatomy-avatar-group">
				<AvatarGroup label="Team" :people="people" :max="4" :total="12" size="lg" />
				<span class="anatomy-marker anatomy-marker-group">1</span>
				<span class="anatomy-marker anatomy-marker-list">2</span>
				<span class="anatomy-marker anatomy-marker-face">3</span>
				<span class="anatomy-marker anatomy-marker-count">4</span>
				<span class="anatomy-marker anatomy-marker-panel">5</span>
				<span class="anatomy-marker anatomy-marker-name">6</span>
				<span class="anatomy-marker anatomy-marker-rest">7</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.avatar-group-anatomy {
	color-scheme: light;
}
:global(.dark .avatar-group-anatomy) {
	color-scheme: dark;
}

.anatomy-avatar-group {
	position: relative;
	width: 16rem;
}
/* The panel, in the page and open, so the diagram can show it. */
.anatomy-avatar-group :deep(.avatar-group) {
	flex-wrap: wrap;
	padding: 0.5rem;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-avatar-group :deep(.avatar-group > [data-slot="list"]) {
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-avatar-group :deep(.popover) {
	position: static;
	display: flex;
	width: 100%;
	margin: 0.75rem 0 0;
	box-shadow: none;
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
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-group {
	top: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-list {
	top: -0.125rem;
	left: 0.875rem;
}
.anatomy-marker-face {
	top: 2.75rem;
	left: 6.5rem;
}
.anatomy-marker-count {
	top: 2.75rem;
	left: 12.25rem;
}
/* These sit past the end of the panel, level with its title, a name and its last line. */
.anatomy-marker-panel,
.anatomy-marker-name,
.anatomy-marker-rest {
	right: -0.625rem;
}
.anatomy-marker-panel {
	top: 5.375rem;
}
.anatomy-marker-name {
	top: 7.75rem;
}
.anatomy-marker-rest {
	bottom: 1.625rem;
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
