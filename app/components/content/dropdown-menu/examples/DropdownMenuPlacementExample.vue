<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import type { DropdownMenuProps } from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

/** `::dropdown-menu-placement-example`: a menu on each side of its trigger. */
const placements = [
	{ placement: "top", name: "Top" },
	{ placement: "bottom", name: "Bottom" },
	{ placement: "start", name: "Start" },
	{ placement: "end", name: "End" },
] as const satisfies Array<{ placement: DropdownMenuProps["placement"]; name: string }>;
</script>

<template>
	<DropdownMenuExample>
		<div class="flex flex-wrap justify-center gap-3 py-8">
			<template v-for="{ placement, name } in placements" :key="placement">
				<Button :popovertarget="`placement-${placement}`" aria-haspopup="menu" variant="outline">{{
					name
				}}</Button>
				<DropdownMenu :id="`placement-${placement}`" :placement="placement">
					<DropdownMenuItem>Edit</DropdownMenuItem>
					<DropdownMenuItem>Duplicate</DropdownMenuItem>
					<DropdownMenuItem>Archive</DropdownMenuItem>
				</DropdownMenu>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
