<script setup lang="ts">
import { provide } from "vue";

import Button from "~/reference/button/Button.vue";
import { dropdownMenuKey } from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuCheckboxItem from "~/reference/dropdown-menu/DropdownMenuCheckboxItem.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuRadioGroup from "~/reference/dropdown-menu/DropdownMenuRadioGroup.vue";
import DropdownMenuRadioItem from "~/reference/dropdown-menu/DropdownMenuRadioItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

import "~/reference/button/tokens.css";
import "~/reference/dropdown-menu/dropdown-menu.css";

/**
 * The parts of a dropdown menu, numbered on an Options Button with its menu drawn open below
 * it, the same as PopoverAnatomy on the Popover page. The menu is the reference's own items in
 * a plain `.dropdown-menu` element, so it looks the same as a real one. A real one opens in the
 * top layer. The list the numbers point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::dropdown-menu-anatomy
 * 1. **Trigger** — The Button that opens it.
 * 2. **Menu** — The panel.
 * …
 * ::
 * ```
 */

// The items and groups ask the menu for their IDs. There's no menu around them here.
let count = 0;
provide(dropdownMenuKey, {
	partId: (part) => `dropdown-menu-anatomy-${part}-${count++}`,
	close: () => {},
});
</script>

<template>
	<figure
		class="dropdown-menu-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-6 pt-8 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<div class="anatomy-row">
					<Button variant="outline" class="anatomy-outline">Options</Button>
					<span class="anatomy-marker anatomy-marker-before">1</span>
				</div>
				<div class="dropdown-menu anatomy-menu anatomy-outline">
					<div class="anatomy-row">
						<DropdownMenuItem shortcut="⌘E">
							<template #leading><UIcon name="i-lucide-pencil" mode="svg" /></template>
							Edit
						</DropdownMenuItem>
						<span class="anatomy-marker anatomy-marker-before">5</span>
						<span class="anatomy-marker anatomy-marker-label">6</span>
						<span class="anatomy-marker anatomy-marker-after">7</span>
					</div>
					<div class="anatomy-row">
						<DropdownMenuItem shortcut="⌘D" class="anatomy-outline">
							<template #leading><UIcon name="i-lucide-copy" mode="svg" /></template>
							Duplicate
						</DropdownMenuItem>
						<span class="anatomy-marker anatomy-marker-after">3</span>
					</div>
					<DropdownMenuSeparator />
					<div class="anatomy-row">
						<DropdownMenuCheckboxItem checked>Show archived</DropdownMenuCheckboxItem>
						<span class="anatomy-marker anatomy-marker-before">4</span>
					</div>
					<div class="anatomy-row">
						<DropdownMenuSeparator />
						<span class="anatomy-marker anatomy-marker-after">9</span>
					</div>
					<div class="anatomy-row">
						<DropdownMenuRadioGroup label="Sort by" model-value="name">
							<DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
							<DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
						</DropdownMenuRadioGroup>
						<span class="anatomy-marker anatomy-marker-before anatomy-marker-group">8</span>
					</div>
					<span class="anatomy-marker anatomy-marker-after anatomy-marker-menu">2</span>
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
.dropdown-menu-anatomy {
	color-scheme: light;
}
:global(.dark .dropdown-menu-anatomy) {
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

/* The menu below its trigger, lined up with its start edge, the reference's offset apart. */
.anatomy-stage {
	display: flex;
	flex-direction: column;
	align-items: start;
	gap: 0.25rem;
}
.anatomy-outline {
	outline: 1px dashed color-mix(in srgb, var(--ui-text-highlighted) 70%, transparent);
	outline-offset: 3px;
}

/* The reference menu, out of the top layer: in the page's flow, at its desktop item height
   on every screen, and letting the numbers beside it show. */
.anatomy-menu {
	--dropdown-menu--item--min-height: 2rem;
	position: relative;
	display: block;
	max-height: none;
	margin: 0;
	overflow: visible;
}
.anatomy-row {
	position: relative;
}
/* On the item's own edge, clear of the separator below it. */
.anatomy-menu .anatomy-outline {
	outline-offset: 0;
}

/* Numbers before a part sit outside the menu's start edge, and numbers after it outside its
   end edge, past the menu's padding and border. */
.anatomy-marker-before {
	right: calc(100% + 0.875rem);
}
.anatomy-menu .anatomy-marker-before {
	right: calc(100% + 0.25rem + 1px + 0.875rem);
}
.anatomy-marker-after {
	left: calc(100% + 0.25rem + 1px + 0.875rem);
}
/* Between the label and the shortcut, past "Edit": the item's padding, mark, icon and gaps
   come to 3.5rem. */
.anatomy-marker-label {
	left: 6rem;
}
/* Beside the group label, not the middle of the group. */
.anatomy-marker-group {
	top: 0.875rem;
}
.anatomy-marker-menu {
	top: auto;
	bottom: 1.25rem;
	left: calc(100% + 0.875rem);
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
