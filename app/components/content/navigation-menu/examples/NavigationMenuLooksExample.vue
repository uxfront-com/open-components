<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

/** `::navigation-menu-looks-example`: the two variants, the three sizes and the two fixed colors. */
const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
const LOOKS = [
	{ label: "Ghost" },
	{ label: "Link", variant: "link" },
	{ label: "Small", size: "sm" },
	{ label: "Large", size: "lg" },
	{ label: "Light", color: "light" },
	{ label: "Dark", color: "dark" },
] as const;
</script>

<template>
	<NavigationMenuExample>
		<div class="grid gap-2">
			<NavigationMenu
				v-for="look in LOOKS"
				:key="look.label"
				class="rounded-md p-2"
				:class="{
					'bg-white': 'color' in look && look.color === 'light',
					'bg-zinc-900': 'color' in look && look.color === 'dark',
				}"
				v-bind="look"
				:items="items"
				current="#headphones"
				collapse="never"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>
