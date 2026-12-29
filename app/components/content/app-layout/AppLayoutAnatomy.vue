<script setup lang="ts">
import AppLayout from "~/reference/app-layout/AppLayout.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of an app layout, numbered on the reference implementation, with a block standing in
 * for what goes in each. The list the numbers point to is the default slot, so the page's markdown
 * keeps it:
 *
 * ```md
 * ::app-layout-anatomy
 * 1. **Frame** — The root, a `<div>`.
 * 2. **Skip link** — A link to the content.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure class="app-layout-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="overflow-x-auto p-6" inert aria-hidden="true">
			<div class="anatomy-stage">
				<span class="anatomy-marker anatomy-marker-frame">1</span>
				<AppLayout class="anatomy-frame" aside-label="Details">
					<template #header>
						<div class="anatomy-part"><span class="anatomy-marker">3</span></div>
					</template>
					<template #sidebar>
						<div class="anatomy-part"><span class="anatomy-marker">4</span></div>
					</template>
					<div class="anatomy-part"><span class="anatomy-marker">5</span></div>
					<template #aside>
						<div class="anatomy-part"><span class="anatomy-marker">6</span></div>
					</template>
					<template #footer>
						<div class="anatomy-part"><span class="anatomy-marker">7</span></div>
					</template>
				</AppLayout>
				<span class="anatomy-marker anatomy-marker-skip">2</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.app-layout-anatomy {
	color-scheme: light;
	color: var(--color--neutral-text);
}
.dark .app-layout-anatomy {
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

.anatomy-stage {
	position: relative;
	width: 30rem;
	margin: 0 auto;
}
/* The frame is as tall as its box here, and the dashed lines are the parts' boxes. */
.anatomy-frame {
	--app-layout--height: 15rem;
	--app-layout--aside--width: 7rem;

	gap: 0.375rem;
	padding: 0.375rem;
	outline: 1px dashed color-mix(in srgb, currentColor 50%, transparent);
	font-size: 0.75rem;
}
.anatomy-frame > :deep(*) {
	position: static;
	align-self: stretch;
	height: auto;
	border: 0;
	overflow: visible;
}
.anatomy-part {
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	min-width: 5rem;
	height: 100%;
	min-height: 2.5rem;
	outline: 1px dashed color-mix(in srgb, currentColor 40%, transparent);
	outline-offset: -1px;
}
/* The skip link shows here as it does with focus, over the start of the header. */
.anatomy-frame > :deep([data-slot="skip-link"]) {
	position: absolute;
	inset-block-start: 0.75rem;
	inset-inline-start: 0.75rem;
	width: auto;
	height: auto;
	padding: 0.25rem 0.5rem;
	clip-path: none;
}
.anatomy-marker-frame {
	position: absolute;
	inset-block-start: -0.625rem;
	inset-inline-end: 1rem;
	z-index: 1;
}
.anatomy-marker-skip {
	position: absolute;
	inset-block-start: 1rem;
	inset-inline-start: 8.5rem;
	z-index: 102;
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
