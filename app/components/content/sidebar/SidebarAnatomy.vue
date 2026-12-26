<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarIcon from "./examples/SidebarIcon.vue";
import type { SidebarIconName } from "./examples/SidebarIcon.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a sidebar, numbered on the reference implementation. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::sidebar-anatomy
 * 1. **Container** — The root, a `<nav>` with a name.
 * 2. **Fold button** — Optional.
 * …
 * ::
 * ```
 */
const items: Array<SidebarItem> = [
	{
		heading: "Workspace",
		items: [
			{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
			{
				id: "reports",
				label: "Reports",
				children: [
					{ id: "sales", label: "Sales", href: "#sales" },
					{ id: "costs", label: "Costs", href: "#costs" },
				],
			},
		],
	},
];
</script>

<template>
	<figure class="sidebar-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 py-10" inert aria-hidden="true">
			<div class="anatomy-sidebar">
				<Sidebar
					id="anatomy"
					class="anatomy-panel"
					label="Workspace"
					:items="items"
					current="#sales"
					collapsible
					:drawer="false"
				>
					<template #header>
						<span class="anatomy-part"
							><SidebarIcon name="logo" /><span data-slot="label">Acme</span></span
						>
					</template>
					<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
					<template #action
						><span class="anatomy-action"><SidebarIcon name="more" /></span
					></template>
					<template #footer>
						<span class="anatomy-part"
							><SidebarIcon name="person" /><span data-slot="label">Ana Pop</span></span
						>
					</template>
				</Sidebar>
				<span class="anatomy-marker anatomy-marker-container">1</span>
				<span class="anatomy-marker anatomy-marker-toggle">2</span>
				<span class="anatomy-marker anatomy-marker-header">3</span>
				<span class="anatomy-marker anatomy-marker-heading">4</span>
				<span class="anatomy-marker anatomy-marker-link">5</span>
				<span class="anatomy-marker anatomy-marker-badge">6</span>
				<span class="anatomy-marker anatomy-marker-action">7</span>
				<span class="anatomy-marker anatomy-marker-group">8</span>
				<span class="anatomy-marker anatomy-marker-current">9</span>
				<span class="anatomy-marker anatomy-marker-footer">10</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.sidebar-anatomy {
	color-scheme: light;
}
:global(.dark .sidebar-anatomy) {
	color-scheme: dark;
}

/* Always as a wide screen shows it, so the markers fit on a phone too. */
.anatomy-sidebar {
	position: relative;
	width: 15rem;
	color: var(--color--neutral-text);
}
.anatomy-sidebar .anatomy-panel {
	--sidebar--width: 100%;
	--sidebar--background: var(--ui-bg);

	position: static;
	width: 100%;
	height: 21rem;
	border: 1px solid var(--sidebar--border-color);
}
.anatomy-panel :deep([data-slot="toggle"]) {
	display: inline-flex;
}
.anatomy-part {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	min-height: 2.25rem;
	padding-inline: 0.625rem;
	font-weight: 600;
}
.anatomy-action {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 1.75rem;
	height: 1.75rem;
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
/* Each marker sits beside the sidebar, level with its part. The ones above and between point down at theirs. */
.anatomy-marker {
	position: absolute;
	right: -1.75rem;
}
.anatomy-marker-container {
	top: -0.625rem;
	right: auto;
	left: -0.625rem;
}
.anatomy-marker-toggle {
	top: 1rem;
	right: auto;
	left: -1.75rem;
}
.anatomy-marker-header {
	top: 1rem;
}
.anatomy-marker-heading {
	top: 4.0625rem;
	right: auto;
	left: -1.75rem;
}
.anatomy-marker-link {
	top: 5.875rem;
	right: auto;
	left: -1.75rem;
}
.anatomy-marker-badge {
	top: 4.375rem;
	right: 3.125rem;
}
.anatomy-marker-action {
	top: 5.875rem;
}
.anatomy-marker-group {
	top: 8.25rem;
}
.anatomy-marker-current {
	top: 10.625rem;
}
.anatomy-marker-footer {
	bottom: 1rem;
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
