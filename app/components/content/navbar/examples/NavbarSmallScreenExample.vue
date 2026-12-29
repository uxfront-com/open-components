<script setup lang="ts">
import Link from "~/reference/link/Link.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/**
 * `::navbar-small-screen-example`: a phone's bar on any screen, so people on a wide one can try
 * it too. The rules are the ones the UX page shows for a width of your own.
 */
</script>

<template>
	<NavbarExample>
		<div class="mx-auto min-h-56 w-full max-w-80">
			<Navbar class="navbar-folded">
				<template #brand><NavbarBrand /></template>
				<NavigationMenu
					class="navigation-menu-folded"
					:items="items"
					collapse="never"
					label="Shop, on a small screen"
				/>
				<template #search><NavbarSearch /></template>
				<template #actions>
					<Link href="#cart" variant="standalone" color="neutral">Cart</Link>
				</template>
			</Navbar>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>

<style scoped>
.navbar-folded {
	--navbar--gap: 0.5rem;
}
.navbar-folded > :deep([data-slot="search-toggle"]),
.navigation-menu-folded > :deep([data-slot="toggle"]) {
	display: block;
}
.navbar-folded > :deep([data-slot="search"]:not(:popover-open)),
.navigation-menu-folded > :deep([data-slot="list"]:not(:popover-open)) {
	display: none;
}
</style>
