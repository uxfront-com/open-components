<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a message, numbered on the reference implementation. The list the numbers point
 * to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::chat-message-anatomy
 * 1. **Message** — What holds it all.
 * 2. **Avatar** — Optional.
 * …
 * ::
 * ```
 */
</script>

<template>
	<figure
		class="chat-message-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 py-10" inert aria-hidden="true">
			<div class="anatomy-chat-message">
				<ChatMessage author="Claude" time="10:42" edited status="failed">
					<template #avatar><Avatar size="sm" initials="C" /></template>
					It's in your inbox.
					<template #actions><Button size="xs" variant="outline">Try again</Button></template>
				</ChatMessage>
				<span class="anatomy-marker anatomy-marker-message">1</span>
				<span class="anatomy-marker anatomy-marker-avatar">2</span>
				<span class="anatomy-marker anatomy-marker-author">3</span>
				<span class="anatomy-marker anatomy-marker-time">4</span>
				<span class="anatomy-marker anatomy-marker-edited">5</span>
				<span class="anatomy-marker anatomy-marker-content">6</span>
				<span class="anatomy-marker anatomy-marker-status">7</span>
				<span class="anatomy-marker anatomy-marker-actions">8</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.chat-message-anatomy {
	color-scheme: light;
}
:global(.dark .chat-message-anatomy) {
	color-scheme: dark;
}

/* The outline is only in the diagram, since the message draws none around itself. */
.anatomy-chat-message {
	position: relative;
	width: 16.5rem;
	outline: 1px dashed var(--ui-border-accented);
	outline-offset: 0.5rem;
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
/* The header's markers sit above their parts, and the others beside them. */
.anatomy-marker {
	position: absolute;
	right: -1.125rem;
}
.anatomy-marker-message {
	bottom: -1.125rem;
	right: auto;
	left: -1.125rem;
}
.anatomy-marker-avatar {
	top: 0.375rem;
	right: auto;
	left: -1.125rem;
}
.anatomy-marker-author,
.anatomy-marker-time,
.anatomy-marker-edited {
	top: -1.125rem;
	right: auto;
}
.anatomy-marker-author {
	left: 3.75rem;
}
.anatomy-marker-time {
	left: 6.75rem;
}
.anatomy-marker-edited {
	left: 9.5rem;
}
.anatomy-marker-content {
	top: 2.25rem;
}
.anatomy-marker-status {
	top: 4.375rem;
}
.anatomy-marker-actions {
	bottom: 0.125rem;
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
