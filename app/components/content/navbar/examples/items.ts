import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

/** The shop's links in the Navbar's demos. They're fragments, so following one stays on the page. */
export const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
