<script setup lang="ts">
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

const sections = [
	{ id: "navbar-delivery", title: "Delivery" },
	{ id: "navbar-returns", title: "Returns" },
	{ id: "navbar-repairs", title: "Repairs" },
];
const items: Array<NavigationMenuItem> = sections.map(({ id, title }) => ({
	label: title,
	href: `#${id}`,
}));

/**
 * `::navbar-sticky-example`: a bar that stays over a long page, with links to its headings. The
 * page is a box that scrolls, so the padding goes on the box, as the UX page says.
 */
</script>

<template>
	<NavbarExample>
		<!-- It scrolls, so people who use the keyboard have to reach it. -->
		<div class="navbar-page" role="region" aria-label="A page that scrolls" tabindex="0">
			<Navbar position="sticky">
				<template #brand><NavbarBrand /></template>
				<NavigationMenu :items="items" collapse="sm" label="Help" />
				<template #search><NavbarSearch label="Search help" /></template>
			</Navbar>
			<div class="grid gap-3 p-4">
				<template v-for="{ id, title } in sections" :key="id">
					<h4 :id="id" class="text-lg font-semibold">{{ title }}</h4>
					<p v-for="line in 5" :key="line">
						A line about {{ title.toLowerCase() }}, with
						<a :href="`#${id}`" class="underline">a link to its heading</a>.
					</p>
				</template>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>

<style scoped>
.navbar-page {
	height: 20rem;
	overflow: auto;
	border: 1px solid var(--ui-border);
	scroll-padding-top: calc(var(--navbar--height, 7rem) + 0.5rem);
}
.navbar-page:has(input:focus-within) {
	scroll-padding-top: 0;
}
</style>
