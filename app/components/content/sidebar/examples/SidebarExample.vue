<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Sidebar pages, the same as ButtonExample on the
 * Button page: the example, drawn with the reference implementation, above the code that renders
 * it, which is the page's `::framework-switcher`. Nest it with as many colons as the example:
 *
 * ```md
 * ::sidebar-groups-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <Sidebar id="app" label="Workspace" :items="items" :current="route.path" />
 * ```
 * ::
 * ::
 * ```
 *
 * The links in an example go nowhere. The frame stops each press, as a router does, and fires
 * `go` with the link's address, so the example can move its `current`.
 */
defineProps<{
	/** The address of the page the example is on, like "#sales", which the frame shows beside the sidebar. */
	page?: string;
	/** Shows the sidebar as a small screen does, whatever the reader's screen is. */
	small?: boolean;
}>();

const emit = defineEmits<{ go: [href: string] }>();

function follow(event: MouseEvent) {
	const href = (event.target as Element).closest(".sidebar a[href]")?.getAttribute("href");
	if (href && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
		event.preventDefault();
		emit("go", href);
	}
}
</script>

<template>
	<div class="my-5">
		<div
			class="sidebar-example not-prose relative overflow-hidden rounded-md border border-muted"
			:class="{ 'rounded-b-none border-b-0': $slots.code, 'sidebar-example-small': small }"
			@click="follow"
		>
			<slot />
			<div v-if="page" class="sidebar-example-page">
				<p class="sidebar-example-title">{{ page.slice(1) }}</p>
				<slot name="page" />
			</div>
		</div>

		<div
			v-if="$slots.code"
			class="[&>div>pre]:rounded-t-none [&>div]:my-0 [&>p]:my-0 [&>p]:border-x [&>p]:border-muted [&>p]:px-4 [&>p]:py-2"
		>
			<slot name="code" />
		</div>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.sidebar-example {
	color-scheme: light;
	color: var(--color--neutral-text);
}
.dark .sidebar-example {
	color-scheme: dark;
}
/* As tall as its frame in place of the screen, with the docs' own background. */
.sidebar-example .sidebar {
	--sidebar--height: 24rem;
	--sidebar--background: var(--ui-bg);
}
.sidebar-example-page {
	flex: 1;
	min-width: 0;
	padding: 1rem;
}
.sidebar-example-title {
	font-weight: 600;
	text-transform: capitalize;
}
/* What the examples put in the header and the footer, in line with the items. */
.sidebar-example-part {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	box-sizing: border-box;
	min-height: var(--sidebar--item--height);
	padding-inline: var(--sidebar--item--padding);
	font-weight: 600;
}
.sidebar-example-action {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 1.75rem;
	height: 1.75rem;
	border-radius: 0.375rem;
	cursor: pointer;
}
.sidebar-example-action:hover {
	background: var(--sidebar--item--hover--background);
}
.sidebar-example-action:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: -2px;
}
@media (width >= 48rem) {
	.sidebar-example:not(.sidebar-example-small) {
		display: flex;
	}
}

/* What the reference does under 768px, in a frame, since a media query reads the whole screen. */
.sidebar-example-small .sidebar {
	position: static;
	width: auto;
	height: auto;
	border-inline-end-width: 0;
}
.sidebar-example-small .sidebar > [data-slot="bar"] {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	border-bottom: 1px solid var(--sidebar--border-color);
	padding: var(--sidebar--padding);
}
.sidebar-example-small .sidebar[data-drawer] > [data-slot="panel"] {
	display: none;
}
</style>
