<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The parts of a toast, numbered on a stack of two, drawn the way the reference Toaster
 * draws them. It's a picture, since a real stack opens in the top layer, in the corner of
 * the window. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::toast-anatomy
 * 1. **Stack** — The landmark that holds the toasts.
 * 2. **Icon** — A shape for each type.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure class="toast-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-12 pt-8 pb-8" inert aria-hidden="true">
			<div class="anatomy-stack">
				<span class="anatomy-marker anatomy-marker-stack">1</span>
				<div class="anatomy-toast">
					<UIcon
						name="i-lucide-circle-check"
						mode="svg"
						class="anatomy-icon anatomy-icon-success"
					/>
					<span>Changes saved</span>
					<span class="anatomy-close"><UIcon name="i-lucide-x" mode="svg" /></span>
					<span class="anatomy-marker anatomy-marker-icon">2</span>
					<span class="anatomy-marker anatomy-marker-message">3</span>
					<span class="anatomy-marker anatomy-marker-close">5</span>
				</div>
				<div class="anatomy-toast">
					<UIcon name="i-lucide-info" mode="svg" class="anatomy-icon" />
					<span>"Weekly report" archived</span>
					<span class="anatomy-action">Undo</span>
					<span class="anatomy-close"><UIcon name="i-lucide-x" mode="svg" /></span>
					<span class="anatomy-marker anatomy-marker-action">4</span>
				</div>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.toast-anatomy {
	color-scheme: light;
}
:global(.dark .toast-anatomy) {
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

/* The reference Toaster's look, with its own values: its width, gap, padding, border,
   radius, shadow and type. Change them together. */
.anatomy-stack {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	width: min(20rem, 100%);
	outline: 1px dashed color-mix(in srgb, var(--ui-text-highlighted) 70%, transparent);
	outline-offset: 6px;
}
.anatomy-toast {
	position: relative;
	display: flex;
	align-items: start;
	gap: 0.5rem;
	padding: 0.75rem;
	border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
	border-radius: 0.5rem;
	background-color: Canvas;
	box-shadow: 0 0.25rem 1rem color-mix(in srgb, #000 15%, transparent);
	color: var(--color--neutral-text);
	font-size: 0.875rem;
	line-height: 1.5;
}
.anatomy-toast > span:nth-of-type(1) {
	flex: 1;
}
.anatomy-icon {
	flex-shrink: 0;
	width: 1.25rem;
	height: 1.25rem;
	color: var(--color--info-text);
}
.anatomy-icon-success {
	color: var(--color--success-text);
}
/* Its action, an outline `sm` Button. */
.anatomy-action {
	margin-top: -0.25rem;
	padding: 0.125rem 0.625rem;
	border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	border-radius: 0.375rem;
	font-weight: 500;
}
/* Its close button, an `xs` Button: 24 × 24px, with a 14px icon. */
.anatomy-close {
	display: inline-flex;
	margin: -0.25rem -0.25rem 0 0;
	padding: 0.3125rem;
	border-radius: 0.375rem;
}
.anatomy-close :deep(svg) {
	width: 0.875rem;
	height: 0.875rem;
}

.anatomy-marker-stack {
	top: 50%;
	right: calc(100% + 1rem);
	translate: 0 -50%;
}
.anatomy-marker-icon {
	top: -0.625rem;
	left: 0.75rem;
}
.anatomy-marker-message {
	top: -0.625rem;
	left: 3.5rem;
}
.anatomy-marker-action {
	bottom: -0.625rem;
	right: 3rem;
}
.anatomy-marker-close {
	top: 50%;
	left: calc(100% + 1rem);
	translate: 0 -50%;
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
