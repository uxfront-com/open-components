<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuCheckboxItem from "~/reference/dropdown-menu/DropdownMenuCheckboxItem.vue";
import DropdownMenuRadioGroup from "~/reference/dropdown-menu/DropdownMenuRadioGroup.vue";
import DropdownMenuRadioItem from "~/reference/dropdown-menu/DropdownMenuRadioItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/**
 * `::context-menu-checkable-example`: a canvas that's the area and the thing in one, with an
 * option to turn on and a set of zoom levels, the same in both menus.
 */
const grid = ref(true);
const zoom = ref("100");
const levels = ["50", "100", "200"];
</script>

<template>
	<ContextMenuExample>
		<div
			id="canvas"
			data-context-value="canvas"
			class="context-menu-canvas relative flex h-52 w-full max-w-md items-center justify-center rounded-md border border-muted"
			:data-grid="grid || undefined"
		>
			<div class="context-menu-shape rounded-md" :data-zoom="zoom" />
			<div class="absolute top-2 right-2">
				<Button popovertarget="canvas-options" aria-haspopup="menu" variant="outline" size="sm"
					>View options</Button
				>
				<DropdownMenu id="canvas-options">
					<DropdownMenuCheckboxItem v-model:checked="grid">Show grid</DropdownMenuCheckboxItem>
					<DropdownMenuSeparator />
					<DropdownMenuRadioGroup v-model="zoom" label="Zoom">
						<DropdownMenuRadioItem v-for="level in levels" :key="level" :value="level"
							>{{ level }}%</DropdownMenuRadioItem
						>
					</DropdownMenuRadioGroup>
				</DropdownMenu>
			</div>
		</div>
		<ContextMenu id="canvas-menu" area="canvas" label="View options">
			<DropdownMenuCheckboxItem v-model:checked="grid">Show grid</DropdownMenuCheckboxItem>
			<DropdownMenuSeparator />
			<DropdownMenuRadioGroup v-model="zoom" label="Zoom">
				<DropdownMenuRadioItem v-for="level in levels" :key="level" :value="level"
					>{{ level }}%</DropdownMenuRadioItem
				>
			</DropdownMenuRadioGroup>
		</ContextMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</ContextMenuExample>
</template>

<style>
.context-menu-canvas[data-grid] {
	background-image:
		linear-gradient(var(--ui-border-muted) 1px, transparent 1px),
		linear-gradient(90deg, var(--ui-border-muted) 1px, transparent 1px);
	background-size: 1rem 1rem;
}
.context-menu-shape {
	width: 3rem;
	height: 3rem;
	background: var(--color--primary);
}
.context-menu-shape[data-zoom="50"] {
	scale: 0.5;
}
.context-menu-shape[data-zoom="200"] {
	scale: 2;
}
</style>
