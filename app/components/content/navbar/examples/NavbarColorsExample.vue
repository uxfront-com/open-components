<script setup lang="ts">
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

const colors = ["neutral", "light", "dark"] as const;

/**
 * `::navbar-colors-example`: the three colors, with the same one on the Navigation Menu and a
 * logo that follows. Each bar is in an `<article>`, so it isn't another banner.
 */
</script>

<template>
	<NavbarExample>
		<article v-for="color in colors" :key="color">
			<Navbar :color="color">
				<template #brand><NavbarBrand /></template>
				<NavigationMenu
					:items="items"
					:color="color"
					collapse="sm"
					:label="`Shop, ${color}`"
					current="#pricing"
				/>
				<template #search><NavbarSearch /></template>
			</Navbar>
		</article>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>
