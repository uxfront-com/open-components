import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

/**
 * The shop's main sections, which most of the Navigation Menu's examples show. The links are
 * fragments, since the site's build follows every link and the shop's pages don't exist.
 */
export const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{ label: "Headphones", href: "#headphones" },
			{ label: "Speakers", href: "#speakers" },
		],
	},
	{
		label: "Support",
		items: [
			{ label: "Help center", href: "#help" },
			{ label: "Contact us", href: "#contact" },
		],
	},
	{ label: "Pricing", href: "#pricing" },
];
