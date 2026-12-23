<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of the Tabs, numbered on a reference one with an icon in each tab. The list the
 * numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::tabs-anatomy
 * 1. **List** — The row or column of tabs.
 * 2. **Tab** — A link to its panel.
 * …
 * ::
 * ```
 */
const tabs = [
	{ value: "profile", label: "Profile" },
	{ value: "billing", label: "Billing" },
];
const icons = new Map([
	["profile", "i-lucide-user"],
	["billing", "i-lucide-credit-card"],
]);
</script>

<template>
	<figure class="tabs-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-14 pb-10 text-sm" inert aria-hidden="true">
			<div class="anatomy-stage">
				<Tabs id="tabs-anatomy" label="Account" :tabs="tabs" size="lg">
					<template #leading="{ tab }"><UIcon :name="icons.get(tab.value)!" mode="svg" /></template>
					<template #tab="{ tab }">
						<span class="anatomy-label">
							{{ tab.label }}
							<span v-if="tab.value === 'profile'" class="anatomy-marker anatomy-marker-above"
								>4</span
							>
						</span>
						<template v-if="tab.value === 'profile'">
							<span class="anatomy-marker anatomy-marker-icon">3</span>
							<span class="anatomy-marker anatomy-marker-mark">5</span>
						</template>
						<span v-else class="anatomy-marker anatomy-marker-above">2</span>
					</template>
					<template #panel>
						<p class="anatomy-panel">The open tab's panel</p>
					</template>
				</Tabs>
				<span class="anatomy-marker anatomy-marker-list">1</span>
				<span class="anatomy-marker anatomy-marker-panel">6</span>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.tabs-anatomy {
	color-scheme: light;
}
:global(.dark .tabs-anatomy) {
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
	width: 16rem;
}
.anatomy-stage :deep([data-slot="list"]),
.anatomy-panel {
	outline: 1px dashed color-mix(in srgb, var(--ui-text-highlighted) 70%, transparent);
	outline-offset: 3px;
}
.anatomy-stage :deep([data-slot="tab"]),
.anatomy-label {
	position: relative;
}
.anatomy-panel {
	padding: 1rem;
}

/* The icon's, the label's and the second tab's numbers sit above the list, each over its part. */
.anatomy-marker-above {
	bottom: calc(100% + 1.25rem);
	left: calc(50% - 0.625rem);
}
.anatomy-label > .anatomy-marker-above {
	bottom: calc(100% + 1.875rem);
}
/* The tab's padding, and half of the icon, less half of the number. */
.anatomy-marker-icon {
	bottom: calc(100% + 1.25rem);
	left: calc(1rem + 0.5625rem - 0.625rem);
}
/* On the mark, between the list and the panel. */
.anatomy-marker-mark {
	top: calc(100% - 0.5rem);
	left: calc(50% - 0.625rem);
}
.anatomy-marker-list {
	top: 0.875rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-panel {
	right: calc(100% + 0.75rem);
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
