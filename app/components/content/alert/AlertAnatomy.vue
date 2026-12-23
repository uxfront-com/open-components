<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of an alert, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::alert-anatomy
 * 1. **Container** — The box around it all.
 * 2. **Icon** — A shape for each type.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure class="alert-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 py-10" inert aria-hidden="true">
			<div class="anatomy-alert">
				<Alert type="error" heading="Payment failed" closable>
					Your bank declined the card.
					<template #actions><Button size="sm" variant="outline">Change card</Button></template>
				</Alert>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-icon">2</span>
				<span class="anatomy-marker anatomy-marker-heading">3</span>
				<span class="anatomy-marker anatomy-marker-message">4</span>
				<span class="anatomy-marker anatomy-marker-actions">5</span>
				<span class="anatomy-marker anatomy-marker-close">6</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.alert-anatomy {
	color-scheme: light;
}
:global(.dark .alert-anatomy) {
	color-scheme: dark;
}

.anatomy-alert {
	position: relative;
	width: min(24rem, 100%);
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
/* Each marker sits outside the alert, level with its part. */
.anatomy-marker {
	position: absolute;
}
.anatomy-marker-container {
	bottom: -1.75rem;
	left: 50%;
	translate: -50% 0;
}
.anatomy-marker-icon {
	top: -1.75rem;
	left: 0.8125rem;
}
.anatomy-marker-heading {
	top: -1.75rem;
	left: 4.5rem;
}
.anatomy-marker-message {
	top: 2.25rem;
	right: -1.75rem;
}
.anatomy-marker-actions {
	bottom: 1.125rem;
	left: -1.75rem;
}
.anatomy-marker-close {
	top: -1.75rem;
	right: 0.8125rem;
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
