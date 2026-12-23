<script setup lang="ts">
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a command palette, numbered on the reference one, drawn in place rather than
 * opened over the page. The list the numbers point to is the default slot, so the page's
 * markdown keeps it:
 *
 * ```md
 * ::command-palette-anatomy
 * 1. **Panel** — The Dialog's, near the top of the screen.
 * 2. **Title** — The heading.
 * ::
 * ```
 */
const commands = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", shortcut: "⌘N" },
			{ value: "duplicate", label: "Duplicate project" },
		],
	},
];
</script>

<template>
	<figure
		class="command-palette-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-8 pb-14" inert aria-hidden="true">
			<div class="anatomy-stage">
				<CommandPalette
					id="anatomy-commands"
					class="anatomy-palette"
					placeholder="Type a command"
					open-shortcut=""
					:commands="commands"
				>
					<template #icon="{ command }"
						><UIcon :name="command.value === 'new' ? 'i-lucide-plus' : 'i-lucide-copy'"
					/></template>
				</CommandPalette>
				<span class="anatomy-marker anatomy-marker-below">1</span>
				<span class="anatomy-marker anatomy-marker-start anatomy-row-title">2</span>
				<span class="anatomy-marker anatomy-marker-end anatomy-row-title">3</span>
				<span class="anatomy-marker anatomy-marker-start anatomy-row-field">4</span>
				<span class="anatomy-marker anatomy-marker-end anatomy-row-group">5</span>
				<span class="anatomy-marker anatomy-marker-start anatomy-row-group">6</span>
				<span class="anatomy-marker anatomy-marker-end anatomy-row-second">7</span>
				<span class="anatomy-marker anatomy-marker-start anatomy-row-first">8</span>
				<span class="anatomy-marker anatomy-marker-end anatomy-row-first">9</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.command-palette-anatomy {
	color-scheme: light;
}
.dark .command-palette-anatomy {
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

/* Every number sits beside what it names, and a line joins the two. The palette's sizes are
   fixed here, so each line knows where its part is. */
.anatomy-stage {
	--anatomy--distance: 0.75rem;
	--anatomy--padding: 0.75rem;
	--anatomy--gap: 0.5rem;
	--anatomy--title: 1.5rem;
	--anatomy--field: 2.5rem;
	--anatomy--group: 1.5rem;
	--anatomy--option: 2.25rem;
	--anatomy--top: calc(1px + var(--anatomy--padding));
	--anatomy--list: calc(
		var(--anatomy--top) + var(--anatomy--title) + var(--anatomy--field) + 2 * var(--anatomy--gap)
	);

	position: relative;
	/* Room for the numbers on both sides, on the narrowest screens too. */
	width: min(22rem, 100% - 4rem);
}

/* The palette, closed but drawn, in the page instead of over it. */
.anatomy-palette {
	--dialog--padding: var(--anatomy--padding);
	--dialog--gap: var(--anatomy--gap);
	--command-palette--gap: var(--anatomy--gap);
	--command-palette--control--height: var(--anatomy--field);
	--command-palette--option--min-height: var(--anatomy--option);

	position: static;
	display: flex;
	flex-direction: column;
	gap: var(--dialog--gap);
	width: 100%;
	max-height: none;
	margin: 0;
}
.anatomy-palette :deep([data-slot="header"]) {
	height: var(--anatomy--title);
	align-items: center;
}
.anatomy-palette :deep([data-slot="group-label"]) {
	height: var(--anatomy--group);
	line-height: 1rem;
}
.anatomy-palette :deep([data-slot="option"]) {
	white-space: nowrap;
}
/* The parts, outlined. */
.anatomy-palette
	:deep(
		:is(
			[data-slot="title"],
			[data-slot="close"],
			[data-slot="list"],
			[data-slot="group-label"],
			[data-slot="option"],
			[data-slot="icon"],
			[data-slot="shortcut"]
		)
	) {
	outline: 1px dashed color-mix(in srgb, currentColor 60%, transparent);
	outline-offset: -1px;
}

.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}
.anatomy-marker-below {
	top: calc(100% + var(--anatomy--distance));
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-below::before {
	bottom: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
}
.anatomy-marker-start {
	right: calc(100% + var(--anatomy--distance) - var(--anatomy--padding));
	translate: 0 -50%;
}
.anatomy-marker-end {
	left: calc(100% + var(--anatomy--distance) - var(--anatomy--padding));
	translate: 0 -50%;
}
.anatomy-marker-start::before,
.anatomy-marker-end::before {
	top: 50%;
	width: var(--anatomy--distance);
	height: 1px;
}
.anatomy-marker-start::before {
	left: 100%;
}
.anatomy-marker-end::before {
	right: 100%;
}
/* The icon and the shortcut sit further in, so their lines are longer. */
.anatomy-row-first::before {
	width: calc(var(--anatomy--distance) + 0.75rem);
}
.anatomy-row-title {
	top: calc(var(--anatomy--top) + var(--anatomy--title) / 2);
}
.anatomy-row-field {
	top: calc(
		var(--anatomy--top) + var(--anatomy--title) + var(--anatomy--gap) + var(--anatomy--field) / 2
	);
}
.anatomy-row-group {
	top: calc(var(--anatomy--list) + var(--anatomy--group) / 2);
}
.anatomy-row-first {
	top: calc(var(--anatomy--list) + var(--anatomy--group) + var(--anatomy--option) / 2);
}
.anatomy-row-second {
	top: calc(var(--anatomy--list) + var(--anatomy--group) + var(--anatomy--option) * 1.5);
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
