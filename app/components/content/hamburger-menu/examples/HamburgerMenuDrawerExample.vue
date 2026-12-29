<script setup lang="ts">
import Drawer from "~/reference/drawer/Drawer.vue";
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/** `::hamburger-menu-drawer-example`: a Drawer, whose own close button is the way out. */
const open = ref(false);
const links = [
	{ label: "Products", href: "#products" },
	{ label: "Pricing", href: "#pricing" },
	{ label: "Support", href: "#support" },
];
</script>

<template>
	<HamburgerMenuExample>
		<nav aria-label="Store">
			<HamburgerMenu v-model:open="open" show-label aria-haspopup="dialog" />
			<Drawer
				id="hamburger-menu-example-drawer"
				side="start"
				size="sm"
				title="Menu"
				:open="open"
				@close="open = false"
			>
				<ul class="hamburger-menu-example-links" role="list">
					<!-- The pages don't exist, so a link closes the Drawer, as it does with a router. -->
					<li v-for="link in links" :key="link.href">
						<a :href="link.href" @click.prevent="open = false">{{ link.label }}</a>
					</li>
				</ul>
			</Drawer>
		</nav>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>

<style scoped>
.hamburger-menu-example-links {
	margin: 0;
	padding: 0;
	list-style: none;
}
.hamburger-menu-example-links a {
	display: block;
	padding: 0.5rem 0;
}
.hamburger-menu-example-links a:hover {
	text-decoration: underline;
}
.hamburger-menu-example-links a:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
