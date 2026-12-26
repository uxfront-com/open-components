<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuItem } from "~/reference/navigation-menu/NavigationMenu.vue";

/** `::navigation-menu-languages-example`: German, whose long names wrap, and Arabic, right to left. */
const german: Array<NavigationMenuItem> = [
	{
		label: "Produkte",
		items: [
			{ label: "Alle Produkte", href: "#de/produkte" },
			{ label: "Kopfhörerverstärker", href: "#de/kopfhoererverstaerker" },
		],
	},
	{ label: "Geschäftsbedingungen", href: "#de/geschaeftsbedingungen" },
];
const arabic: Array<NavigationMenuItem> = [
	{
		label: "المنتجات",
		items: [
			{ label: "كل المنتجات", href: "#ar/products" },
			{ label: "سماعات", href: "#ar/headphones" },
		],
	},
	{ label: "الأسعار", href: "#ar/pricing" },
];
</script>

<template>
	<NavigationMenuExample>
		<div class="grid gap-4">
			<NavigationMenu lang="de" :items="german" label="Hauptmenü" menu-label="Menü" />
			<NavigationMenu
				lang="ar"
				dir="rtl"
				:items="arabic"
				label="الرئيسية"
				menu-label="القائمة"
				current="#ar/headphones"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>
