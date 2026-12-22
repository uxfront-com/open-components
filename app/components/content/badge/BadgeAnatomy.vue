<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a badge, numbered on a reference Badge that's a count with a leading icon.
 * Its hidden text can't be seen, so it's drawn under the badge, in a dashed outline. The
 * list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::badge-anatomy
 * 1. **Container** — The root, a `<span>`.
 * 2. **Leading icon** — Optional.
 * ::
 * ```
 */
</script>

<template>
	<figure class="badge-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-16 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<div class="anatomy-row">
					<span class="anatomy-marker anatomy-marker-side">1</span>
					<Badge class="anatomy-badge" label="3">
						<template #leading>
							<UIcon name="i-lucide-mail" mode="svg" />
							<span class="anatomy-marker anatomy-marker-part">2</span>
						</template>
						<span class="anatomy-anchor"
							>3<span class="anatomy-marker anatomy-marker-part">3</span></span
						>
					</Badge>
				</div>
				<div class="anatomy-row anatomy-hidden-text">
					<span class="anatomy-marker anatomy-marker-side">4</span>
					3 unread messages
				</div>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.badge-anatomy {
	color-scheme: light;
}
.dark .badge-anatomy {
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

/* Every number sits beside what it names, and a line joins the two. */
.anatomy-stage {
	/* How far a number sits from what it names. */
	--anatomy--distance: 0.75rem;

	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1rem;
}
.anatomy-row,
.anatomy-anchor,
.anatomy-badge > :deep([data-slot="leading"]) {
	position: relative;
}
.anatomy-row {
	display: flex;
}
.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}

/* Larger than xl, and in a color its numbers stand out from. */
.anatomy-badge {
	--badge--height: 2.75rem;
	--badge--padding: 1rem;
	--badge--gap: 1rem;
	--badge--font-size: 1.25rem;
	--badge--icon--size: 1.25rem;
	--badge--background: color-mix(in srgb, var(--color--primary) 12%, transparent);
	--badge--color: var(--color--primary-text);
}
.anatomy-hidden-text {
	padding: 0.125rem 0.5rem;
	border: 1px dashed var(--ui-border-accented);
	border-radius: 0.25rem;
	color: var(--ui-text-muted);
	font-size: 0.8125rem;
}

/* A part's number sits above the badge, and its line runs down to the part. */
.anatomy-marker-part {
	bottom: calc(100% + var(--anatomy--distance) + 0.75rem);
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-part::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + 0.75rem);
}
/* The container's and the hidden text's numbers sit before them. */
.anatomy-marker-side {
	top: 50%;
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-side::before {
	top: 50%;
	left: 100%;
	width: var(--anatomy--distance);
	height: 1px;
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
		grid-template-rows: repeat(2, auto);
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
