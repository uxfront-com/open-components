<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a field group, numbered on a reference FieldGroup with text, an Input and a
 * Button. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::field-group-anatomy
 * 1. **Group** — The root, a `<div>`.
 * 2. **Control** — An Input or a Button.
 * ::
 * ```
 */
</script>

<template>
	<figure class="field-group-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-2 py-16" inert aria-hidden="true">
			<div class="anatomy-stage">
				<FieldGroup class="anatomy-group">
					<span data-slot="text">https://</span>
					<Input model-value="example.com" />
					<Button variant="outline">Copy</Button>
				</FieldGroup>
				<span class="anatomy-marker anatomy-marker-group">1</span>
				<span class="anatomy-marker anatomy-marker-control">2</span>
				<span class="anatomy-marker anatomy-marker-text">3</span>
				<span class="anatomy-marker anatomy-marker-seam">4</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.field-group-anatomy {
	color-scheme: light;
}
.dark .field-group-anatomy {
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

/* Every number sits above or below what it names, and a line joins the two. The parts have a
   fixed width here, so each line knows where its part is. */
.anatomy-stage {
	/* How far a number sits from the group. */
	--anatomy--distance: 1rem;
	--anatomy--padding: 0.375rem;
	--anatomy--text: 4.5rem;
	--anatomy--control: 7.5rem;
	--anatomy--button: 4rem;

	position: relative;
}
.anatomy-group {
	padding: var(--anatomy--padding);
	outline: 1px dashed color-mix(in srgb, currentColor 50%, transparent);
}
.anatomy-group > :deep([data-slot="text"]) {
	justify-content: center;
	width: var(--anatomy--text);
}
.anatomy-group > :deep(.input) {
	flex: none;
	width: var(--anatomy--control);
}
.anatomy-group > :deep(.button) {
	width: var(--anatomy--button);
	padding-inline: 0;
}
.anatomy-marker {
	position: absolute;
	translate: -50% 0;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	left: 50%;
	width: 1px;
	background: var(--ui-bg-inverted);
}
/* The group's number and the seam's sit below. */
.anatomy-marker-group,
.anatomy-marker-seam {
	top: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-group::before,
.anatomy-marker-seam::before {
	bottom: 100%;
	height: var(--anatomy--distance);
}
.anatomy-marker-group {
	left: 1.25rem;
}
/* Less the 1px each control overlaps the one before, and half of the line itself. */
.anatomy-marker-seam {
	left: calc(var(--anatomy--padding) + var(--anatomy--text) + var(--anatomy--control) - 1.5px);
}
.anatomy-marker-seam::before {
	height: calc(var(--anatomy--distance) + var(--anatomy--padding));
}
/* The text's and the control's sit above, and their lines cross the group's edge. */
.anatomy-marker-text,
.anatomy-marker-control {
	bottom: calc(100% + var(--anatomy--distance));
}
.anatomy-marker-text::before,
.anatomy-marker-control::before {
	top: 100%;
	height: calc(var(--anatomy--distance) + var(--anatomy--padding));
}
.anatomy-marker-text {
	left: calc(var(--anatomy--padding) + var(--anatomy--text) / 2);
}
.anatomy-marker-control {
	left: calc(var(--anatomy--padding) + var(--anatomy--text) + var(--anatomy--control) / 2);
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
