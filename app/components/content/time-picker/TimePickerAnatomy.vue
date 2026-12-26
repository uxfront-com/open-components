<script setup lang="ts">
import TimePicker from "~/reference/time-picker/TimePicker.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of the Time Picker, numbered with the list open. The list the numbers point to is
 * the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::time-picker-anatomy
 * 1. **Control** — The text input.
 * 2. **Arrow** — The button that shows the times.
 * …
 * ::
 * ```
 */
const markers = ["control", "arrow", "message", "panel", "option", "check", "reason"];
</script>

<template>
	<figure class="time-picker-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-12 pt-12 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<TimePicker
					id="anatomy"
					aria-label="Meeting time"
					min="09:30"
					max="11:00"
					:unavailable="[{ start: '10:30', reason: 'Fully booked' }]"
					model-value="10:00"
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
.time-picker-anatomy {
	color-scheme: light;
}
:global(.dark .time-picker-anatomy) {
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
	padding-bottom: 9.5rem;
}
/* The list stands in the page under the line, open for good, so it can't cover what follows. */
.anatomy-stage :deep([data-slot="panel"]) {
	position: absolute;
	position-area: none;
	position-try-fallbacks: none;
	inset: 4.75rem 0 auto;
	display: block;
	width: auto;
	margin: 0;
	box-shadow: none;
}

.anatomy-marker-control {
	top: 0.5rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-arrow {
	top: 0.5rem;
	left: calc(100% + 0.75rem);
}
.anatomy-marker-message {
	top: 2.65rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-panel {
	top: 5rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-option {
	top: 7rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-check {
	top: 7rem;
	left: calc(100% + 0.75rem);
}
.anatomy-marker-reason {
	top: 8.9rem;
	left: calc(100% + 0.75rem);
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
