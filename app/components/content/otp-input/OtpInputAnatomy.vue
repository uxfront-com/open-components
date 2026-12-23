<script setup lang="ts">
import OtpInput from "~/reference/otp-input/OtpInput.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of an OTP Input, numbered on a reference OTP Input with three of its six digits
 * in. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::otp-input-anatomy
 * 1. **Container** — The root, a `<div>`.
 * 2. **Control** — The `<input>`.
 * ::
 * ```
 */
</script>

<template>
	<figure class="otp-input-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 py-16" inert aria-hidden="true">
			<div class="anatomy-stage">
				<OtpInput
					class="anatomy-otp-input"
					size="lg"
					value="123"
					:group-size="3"
					aria-label="Security code"
				/>
				<span class="anatomy-group" />
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-control">2</span>
				<span class="anatomy-marker anatomy-marker-cell">3</span>
				<span class="anatomy-marker anatomy-marker-group">4</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.otp-input-anatomy {
	color-scheme: light;
}
.dark .otp-input-anatomy {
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
	/* How far a number sits from the field. */
	--anatomy--distance: 1rem;

	position: relative;
	/* The row's own width, or what's left of the narrowest screens. */
	width: min(18.75rem, 100%);
}
.anatomy-marker {
	position: absolute;
}
.anatomy-marker::before {
	content: "";
	position: absolute;
	background: var(--ui-bg-inverted);
}

/* The root, outlined, with room around the cells. */
.anatomy-otp-input {
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: 0.375rem;
}
/* The last group, which nothing in the markup wraps: it's the three cells after the dash. */
.anatomy-group {
	position: absolute;
	right: 0;
	bottom: calc(100% + 0.625rem);
	width: 46%;
	height: 0.375rem;
	border: 1px solid var(--ui-bg-inverted);
	border-bottom: 0;
}

/* The container's number and the control's sit below, and the cell's and the group's above. */
.anatomy-marker-container,
.anatomy-marker-control {
	top: calc(100% + var(--anatomy--distance) + 0.375rem);
	translate: -50% 0;
}
.anatomy-marker-container::before,
.anatomy-marker-control::before {
	bottom: 100%;
	left: 50%;
	width: 1px;
	height: var(--anatomy--distance);
}
.anatomy-marker-container {
	left: 77%;
}
.anatomy-marker-control {
	/* The middle of the second cell, so the line reaches the digit in it. */
	left: 24%;
}
.anatomy-marker-control::before {
	height: calc(var(--anatomy--distance) + 1rem);
}
.anatomy-marker-cell,
.anatomy-marker-group {
	bottom: calc(100% + var(--anatomy--distance) + 0.375rem);
	translate: -50% 0;
}
.anatomy-marker-cell::before,
.anatomy-marker-group::before {
	top: 100%;
	left: 50%;
	width: 1px;
}
.anatomy-marker-cell {
	left: 6.5%;
}
.anatomy-marker-cell::before {
	height: calc(var(--anatomy--distance) + 0.375rem);
}
.anatomy-marker-group {
	left: 77%;
}
.anatomy-marker-group::before {
	height: 0.375rem;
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
