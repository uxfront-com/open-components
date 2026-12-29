<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import Link from "~/reference/link/Link.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/** `::navbar-account-example`: a link and the button of an account menu as the actions. */
const status = ref("");
</script>

<template>
	<NavbarExample>
		<Navbar>
			<template #brand><NavbarBrand /></template>
			<NavigationMenu :items="items" collapse="sm" label="Shop, with an account" />
			<template #actions>
				<Link href="#cart" variant="standalone" color="neutral">Cart</Link>
				<Button
					size="sm"
					variant="outline"
					popovertarget="navbar-account"
					aria-haspopup="menu"
					aria-controls="navbar-account"
					>Account</Button
				>
				<DropdownMenu id="navbar-account">
					<DropdownMenuItem @select="status = 'Your orders.'">Orders</DropdownMenuItem>
					<DropdownMenuItem @select="status = 'You signed out.'">Sign out</DropdownMenuItem>
				</DropdownMenu>
			</template>
		</Navbar>
		<p role="status" class="min-h-5 text-sm text-muted">{{ status }}</p>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>
