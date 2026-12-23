<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of the Calendar, numbered on a reference one with today and a picked day. The list
 * the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::calendar-anatomy
 * 1. **Previous button** — Turns to the month before.
 * 2. **Title** — The month and the year.
 * …
 * ::
 * ```
 */
const markers = ["previous", "title", "next", "weekday", "grid", "day", "today", "message"];
</script>

<template>
	<figure class="calendar-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 pt-12 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Calendar
					class="anatomy-calendar"
					label="Delivery date"
					month="2026-12-01"
					today="2026-12-25"
					model-value="2026-12-21"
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
.calendar-anatomy {
	color-scheme: light;
}
:global(.dark .calendar-anatomy) {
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
	width: 17.5rem;
}
.anatomy-stage :deep([data-slot="grid"]) {
	outline: 1px dashed color-mix(in srgb, var(--ui-text-highlighted) 70%, transparent);
	outline-offset: 3px;
}

/* The header's numbers sit above their parts, and the rest at the sides, level with theirs. */
.anatomy-marker-previous,
.anatomy-marker-title,
.anatomy-marker-next {
	bottom: calc(100% + 0.5rem);
}
.anatomy-marker-previous {
	left: 0.5rem;
}
.anatomy-marker-title {
	left: calc(50% - 0.625rem);
}
.anatomy-marker-next {
	right: 0.5rem;
}
.anatomy-marker-grid,
.anatomy-marker-day {
	right: calc(100% + 0.75rem);
}
.anatomy-marker-weekday,
.anatomy-marker-today {
	left: calc(100% + 0.75rem);
}
/* Down from the top: the header's 2.25rem, the weekday names' 1.5rem, then 2.625rem a week. */
.anatomy-marker-grid,
.anatomy-marker-weekday {
	top: 2.375rem;
}
.anatomy-marker-today,
.anatomy-marker-day {
	top: calc(3.75rem + 3 * 2.625rem + 0.625rem);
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
