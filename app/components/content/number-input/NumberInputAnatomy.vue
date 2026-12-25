<script setup lang="ts">
import NumberInput from "~/reference/number-input/NumberInput.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of the Number Input, numbered on a reference price with an error. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::number-input-anatomy
 * 1. **Decrease** — The button that steps down.
 * 2. **Leading** — A unit before the number.
 * …
 * ::
 * ```
 */
const markers = ["decrease", "leading", "control", "trailing", "increase", "message"];
</script>

<template>
	<figure
		class="number-input-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-12 pt-12 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<NumberInput id="anatomy" aria-label="Price, in US dollars" :max="500" :model-value="750">
					<template #leading>$</template>
					<template #trailing>USD</template>
				</NumberInput>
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
.number-input-anatomy {
	color-scheme: light;
}
:global(.dark .number-input-anatomy) {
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

/* Each number sits above its part, and the error's beside it. */
.anatomy-marker {
	bottom: calc(100% + 0.5rem);
}
.anatomy-marker-decrease {
	left: 0.5rem;
}
.anatomy-marker-leading {
	left: 2.6rem;
}
.anatomy-marker-control {
	left: calc(50% - 0.625rem);
}
.anatomy-marker-trailing {
	right: 3.4rem;
}
.anatomy-marker-increase {
	right: 0.5rem;
}
.anatomy-marker-message {
	right: calc(100% + 0.75rem);
	bottom: 0;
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
