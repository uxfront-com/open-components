<script setup lang="ts">
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/** `::navbar-search-example`: a search form in the bar, which folds behind an icon on a small screen. */
</script>

<template>
	<NavbarExample>
		<Navbar>
			<template #brand><NavbarBrand /></template>
			<NavigationMenu :items="items" collapse="sm" label="Shop, with a search" />
			<template #search><NavbarSearch /></template>
		</Navbar>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>
