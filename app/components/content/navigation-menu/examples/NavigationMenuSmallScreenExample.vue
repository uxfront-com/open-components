<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/**
 * `::navigation-menu-small-screen-example`: the folded list, on any screen, so people on a wide
 * one can try it too. The two rules are the ones the UX page shows for a width of your own.
 */
</script>

<template>
	<NavigationMenuExample>
		<NavigationMenu
			class="navigation-menu-folded"
			:items="items"
			label="Shop, on a small screen"
			current="#headphones"
			collapse="never"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>

<style scoped>
.navigation-menu-folded > :deep([data-slot="toggle"]) {
	display: block;
}
.navigation-menu-folded > :deep([data-slot="list"]:not(:popover-open)) {
	display: none;
}
</style>
