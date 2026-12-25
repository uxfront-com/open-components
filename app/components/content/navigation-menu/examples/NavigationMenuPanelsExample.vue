<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

/**
 * `::navigation-menu-panels-example`: a panel with two groups, a line under each link, and a
 * picture inside one link, from the `item` slot.
 */
const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{
				label: "Sound",
				items: [
					{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
					{ label: "Speakers", href: "#speakers", description: "For a desk or a room" },
				],
			},
			{
				label: "New this week",
				items: [
					{ label: "Studio One", href: "#studio-one", description: "Our first open headphones" },
				],
			},
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
</script>

<template>
	<NavigationMenuExample>
		<NavigationMenu :items="items" label="Shop, with panels">
			<template #item="{ item, current }">
				<a :href="item.href" :aria-current="current ? 'page' : undefined">
					<svg
						v-if="item.href === '#studio-one'"
						class="navigation-menu-picture"
						viewBox="0 0 48 32"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<path d="M13 20v-4a11 11 0 0 1 22 0v4" />
						<rect x="10" y="18" width="6" height="9" rx="2" />
						<rect x="32" y="18" width="6" height="9" rx="2" />
					</svg>
					{{ item.label }}
				</a>
			</template>
		</NavigationMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>

<style scoped>
.navigation-menu-picture {
	flex: none;
	width: 3rem;
	height: 2rem;
	margin-inline-end: 0.25rem;
	border-radius: 0.25rem;
	background: color-mix(in srgb, currentColor 8%, transparent);
}
</style>
