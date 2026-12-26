<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/** `::navigation-menu-sections-example`: two sections and a link, with the current page inside the first. */
</script>

<template>
	<NavigationMenuExample>
		<NavigationMenu :items="items" label="Shop" current="#headphones" />
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>
