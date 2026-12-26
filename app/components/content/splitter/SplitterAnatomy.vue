<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a splitter, numbered on the reference implementation. It's a vertical one, since one
 * side by side has no handle to point at on a phone. The list the numbers point to is the default
 * slot, so the page's markdown keeps it:
 *
 * ```md
 * ::splitter-anatomy
 * 1. **Container** — What holds it all.
 * …
 * ::
 * ```
 */
const root = useTemplateRef<HTMLElement>("root");
onMounted(async () => {
	await nextTick();
	// The two buttons show after a press. This is a picture, and inert, so nothing takes them away.
	root.value?.querySelector("input")?.click();
});
</script>

<template>
	<figure
		ref="root"
		class="splitter-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="px-8 py-10" inert aria-hidden="true">
			<div class="anatomy-splitter mx-auto max-w-sm">
				<Splitter label="Editor height" orientation="vertical">
					<template #start><p class="p-3 text-sm">Editor</p></template>
					<template #end><p class="p-3 text-sm">Test results</p></template>
				</Splitter>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-start">2</span>
				<span class="anatomy-marker anatomy-marker-handle">3</span>
				<span class="anatomy-marker anatomy-marker-grip">4</span>
				<span class="anatomy-marker anatomy-marker-decrease">5</span>
				<span class="anatomy-marker anatomy-marker-increase">6</span>
				<span class="anatomy-marker anatomy-marker-end">7</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.splitter-anatomy {
	color-scheme: light;
}
:global(.dark .splitter-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the container draws nothing. */
.anatomy-splitter {
	position: relative;
	outline: 1px dashed var(--ui-border-accented);
}
.anatomy-splitter :deep(.splitter) {
	--splitter--height: 14rem;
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
/* Each marker sits beside its part. */
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-container {
	top: -0.625rem;
	left: -0.625rem;
}
.anatomy-marker-start {
	top: 0.75rem;
	right: 0.75rem;
}
.anatomy-marker-handle {
	top: calc(50% - 0.625rem);
	left: -0.625rem;
}
.anatomy-marker-grip {
	top: calc(50% - 2.5rem);
	left: calc(50% - 0.625rem);
}
.anatomy-marker-decrease {
	top: calc(50% - 1.625rem);
	left: calc(50% + 4.75rem);
}
.anatomy-marker-increase {
	top: calc(50% + 0.375rem);
	left: calc(50% + 4.75rem);
}
.anatomy-marker-end {
	right: 0.75rem;
	bottom: 0.75rem;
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
