<script setup lang="ts">
import { provide } from "vue";

import Button from "~/reference/button/Button.vue";
import { dropdownMenuKey } from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

import "~/reference/button/tokens.css";
import "~/reference/dropdown-menu/dropdown-menu.css";
import "~/reference/context-menu/context-menu.css";

/**
 * The parts of a context menu, numbered on a list of files with its menu drawn open over the
 * second one. The menu is the reference's items in a plain element with the menu's classes, so
 * it looks the same as a real one, which opens in the top layer. The list the numbers point to
 * is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::context-menu-anatomy
 * 1. **Area** — The element that holds the things.
 * 2. **Thing** — What the menu is for.
 * ::
 * ```
 */

// The items ask the menu for their IDs. There's no menu around them here.
let count = 0;
provide(dropdownMenuKey, {
	partId: (part) => `context-menu-anatomy-${part}-${count++}`,
	close: () => {},
});
</script>

<template>
	<figure
		class="context-menu-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-10 pt-10 pb-8" inert aria-hidden="true">
			<div class="anatomy-area text-sm">
				<span class="anatomy-marker anatomy-marker-area">1</span>
				<div class="anatomy-thing">report.pdf</div>
				<div class="anatomy-thing" data-context-open>
					<span class="anatomy-marker anatomy-marker-before">2</span>
					<span class="flex-1">photo.jpg</span>
					<Button label="More actions" variant="ghost" size="sm" icon-only>
						<template #leading><UIcon name="i-lucide-ellipsis" mode="svg" /></template>
					</Button>
					<span class="anatomy-marker anatomy-marker-after">3</span>
				</div>
				<div class="context-menu dropdown-menu anatomy-menu">
					<span class="anatomy-marker anatomy-marker-after anatomy-marker-menu">4</span>
					<div class="anatomy-item">
						<DropdownMenuItem>Rename</DropdownMenuItem>
						<span class="anatomy-marker anatomy-marker-before">5</span>
					</div>
					<DropdownMenuItem>Duplicate</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem destructive>Delete file</DropdownMenuItem>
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
.context-menu-anatomy {
	color-scheme: light;
}
:global(.dark .context-menu-anatomy) {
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
	top: 50%;
	translate: 0 -50%;
}

.anatomy-area {
	position: relative;
	width: 17rem;
	max-width: 100%;
	padding: 0.5rem;
	outline: 1px dashed color-mix(in srgb, var(--ui-text-highlighted) 70%, transparent);
}
.anatomy-marker-area {
	top: 0;
	left: 50%;
	translate: -50% -50%;
}
.anatomy-thing {
	position: relative;
	display: flex;
	align-items: center;
	min-height: 2.75rem;
	padding-inline: 0.75rem;
	border-radius: 0.375rem;
}
/* Outside the area on either side, clear of its dashed edge. */
.anatomy-marker-before {
	right: calc(100% + 0.875rem);
}
.anatomy-marker-after {
	left: calc(100% + 0.875rem);
}

/* The menu, out of the top layer: in the page's flow, over the thing it's open for. */
.anatomy-menu {
	--dropdown-menu--item--min-height: 2rem;
	position: relative;
	inset: auto;
	display: block;
	margin: -0.625rem 0 0 4rem;
	overflow: visible;
}
.anatomy-item {
	position: relative;
}
.anatomy-marker-menu {
	top: auto;
	bottom: 1.25rem;
	translate: 0 50%;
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
