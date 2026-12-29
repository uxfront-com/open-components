<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";

import { PEOPLE } from "./people";

import "~/reference/button/tokens.css";

/**
 * The parts of a list, numbered on the reference implementation. The list the numbers point to is
 * the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::list-anatomy
 * 1. **List** — What holds the rows.
 * 2. **Row** — One thing.
 * …
 * ::
 * ```
 */
const people = PEOPLE.slice(0, 2);
</script>

<template>
	<figure class="list-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-4 py-10" inert aria-hidden="true">
			<div class="anatomy-list">
				<List :items="people" label="Members" current="ada" divided>
					<template #media="{ item }">
						<Avatar :initials="item.initials" />
						<span
							v-if="item.id === 'ada'"
							class="anatomy-marker anatomy-marker-above anatomy-marker-media"
							>3</span
						>
					</template>
					<template #labelContent="{ item }">
						{{ item.label }}
						<span v-if="item.id === 'ada'" class="anatomy-marker anatomy-marker-inline">4</span>
					</template>
					<template #description="{ item }">
						{{ item.description }}
						<span
							v-if="item.id === 'ada'"
							class="anatomy-marker anatomy-marker-inline anatomy-marker-low"
							>5</span
						>
					</template>
					<template #meta="{ item }">
						{{ item.meta }}
						<span v-if="item.id === 'ada'" class="anatomy-marker anatomy-marker-above">6</span>
					</template>
					<template #actions="{ item }">
						<Button size="sm" variant="outline">Message</Button>
						<span v-if="item.id === 'ada'" class="anatomy-marker anatomy-marker-actions">7</span>
					</template>
				</List>
				<span class="anatomy-marker anatomy-marker-list">1</span>
				<span class="anatomy-marker anatomy-marker-row">2</span>
				<span class="anatomy-marker anatomy-marker-bar">8</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.list-anatomy {
	color-scheme: light;
}
:global(.dark .list-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the list draws nothing around itself. */
.anatomy-list {
	position: relative;
	width: min(26rem, 100%);
	outline: 1px dashed var(--ui-border-accented);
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
/* Beside its part's words, taking none of their space. */
.anatomy-marker-inline {
	margin-left: 0.25rem;
}
/* On the row's top edge, over its part. */
.anatomy-marker-above {
	top: -0.625rem;
	margin-left: 0.5rem;
}
/* Low enough to clear the detail beside it on a phone. */
.anatomy-marker-low {
	margin-top: 0.5rem;
}
.anatomy-marker-media {
	left: 1.375rem;
	margin-left: 0;
}
/* On the button's bottom edge, centered, and clear of its text. */
.anatomy-marker-actions {
	bottom: -0.875rem;
	left: calc(50% - 0.625rem);
}
.anatomy-marker-list {
	top: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-row {
	bottom: 1.5rem;
	right: -0.625rem;
}
.anatomy-marker-bar {
	top: 1.75rem;
	left: -0.625rem;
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
