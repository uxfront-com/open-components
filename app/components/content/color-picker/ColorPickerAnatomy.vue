<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of the Color Picker, numbered on a reference one with its panel in the page. The list
 * the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::color-picker-anatomy
 * 1. **Toggle** — The button with the color in it.
 * 2. **Control** — The text input.
 * …
 * ::
 * ```
 */
const markers = ["toggle", "control", "message", "square", "hue", "opacity", "swatches"];
const swatches = [
	{ value: "#3b82f6", label: "Sky" },
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
];
</script>

<template>
	<figure
		class="color-picker-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-12 pt-12 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<ColorPicker
					id="anatomy"
					aria-label="Brand color"
					alpha
					inline
					model-value="#3b82f6"
					:swatches="swatches"
					:eyedropper="false"
				/>
				<span
					v-for="(marker, index) in markers"
					:key="marker"
					class="anatomy-marker"
					:class="`anatomy-marker-${marker}`"
					>{{ index + 1 }}</span
				>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.color-picker-anatomy {
	color-scheme: light;
}
:global(.dark .color-picker-anatomy) {
	color-scheme: dark;
}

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
.anatomy-marker {
	position: absolute;
}

.anatomy-stage {
	position: relative;
	width: 20rem;
	max-width: 100%;
}

/* Beside the part each one names, or over the top of it. On a phone the square gives way, so the tracks sit against the end. */
.anatomy-marker-toggle {
	top: -1.75rem;
	left: 0.5rem;
}
.anatomy-marker-control {
	top: -1.75rem;
	left: 4rem;
}
.anatomy-marker-message {
	top: 2.7rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-square {
	top: 9rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-hue {
	top: 4rem;
	left: min(14.1rem, 100% - 4.7rem);
}
.anatomy-marker-opacity {
	top: 4rem;
	left: min(16.4rem, 100% - 2.45rem);
}
.anatomy-marker-swatches {
	right: calc(100% + 0.75rem);
	bottom: 1.35rem;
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
