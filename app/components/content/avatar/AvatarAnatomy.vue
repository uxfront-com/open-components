<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

import "~/reference/button/tokens.css";
import { portrait } from "./photos";

/**
 * The parts of an avatar, numbered on three reference Avatars: one with initials and a
 * status, one with a photo and one with the icon, since an avatar never shows all of them
 * at once. The list the numbers point to is the default slot, so the page's markdown keeps
 * it:
 *
 * ```md
 * ::avatar-anatomy
 * 1. **Container** — The root, a `<span>`.
 * 2. **Initials** — The letters your app gives.
 * ::
 * ```
 */
</script>

<template>
	<figure class="avatar-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center gap-14 px-6 pt-14 pb-14" inert aria-hidden="true">
			<div class="anatomy-stage">
				<span class="anatomy-marker anatomy-marker-start">1</span>
				<Avatar size="xl" initials="AL" status="online" />
				<span class="anatomy-marker anatomy-marker-top">2</span>
				<span class="anatomy-marker anatomy-marker-status">5</span>
			</div>
			<div class="anatomy-stage">
				<Avatar size="xl" :src="portrait(277)" />
				<span class="anatomy-marker anatomy-marker-top">3</span>
			</div>
			<div class="anatomy-stage">
				<Avatar size="xl" />
				<span class="anatomy-marker anatomy-marker-top">4</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.avatar-anatomy {
	color-scheme: light;
}
.dark .avatar-anatomy {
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
	/* How far a number sits from the avatar. */
	--anatomy--distance: 0.75rem;

	position: relative;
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
/* The container's line ends on the avatar's edge. */
.anatomy-marker-start {
	top: 50%;
	right: calc(100% + var(--anatomy--distance));
	translate: 0 -50%;
}
.anatomy-marker-start::before {
	top: 50%;
	left: 100%;
	width: var(--anatomy--distance);
	height: 1px;
}
/* The initials', the photo's and the icon's run into the avatar, down to the part. */
.anatomy-marker-top {
	bottom: calc(100% + var(--anatomy--distance));
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-top::before {
	top: 100%;
	left: 50%;
	width: 1px;
	height: calc(var(--anatomy--distance) + 0.625rem);
}
/* The status's number sits below the dot. */
.anatomy-marker-status {
	top: calc(100% + var(--anatomy--distance));
	right: -0.0625rem;
}
.anatomy-marker-status::before {
	bottom: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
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
		grid-template-rows: repeat(3, auto);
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
