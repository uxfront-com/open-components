<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Link from "~/reference/link/Link.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

const languages = [
	{
		lang: "de",
		dir: "ltr",
		main: "Hauptmenü",
		menu: "Menü",
		items: [
			{ label: "Produkte", href: "#produkte" },
			{ label: "Preise", href: "#preise" },
		],
		search: "Suche",
		field: "Im Shop suchen",
		cart: "Warenkorb",
	},
	{
		lang: "ar",
		dir: "rtl",
		main: "الرئيسية",
		menu: "القائمة",
		items: [
			{ label: "المنتجات", href: "#products-ar" },
			{ label: "الأسعار", href: "#pricing-ar" },
		],
		search: "بحث",
		field: "ابحث في المتجر",
		cart: "السلة",
	},
];

/** `::navbar-languages-example`: German, and Arabic from right to left, each with its own search button. */
</script>

<template>
	<NavbarExample>
		<article v-for="t in languages" :key="t.lang" :lang="t.lang" :dir="t.dir">
			<Navbar>
				<template #brand><NavbarBrand /></template>
				<NavigationMenu :items="t.items" :label="t.main" :menu-label="t.menu" collapse="sm" />
				<template #search><NavbarSearch :label="t.field" /></template>
				<template #toggle="{ controls }">
					<Button
						:label="t.search"
						icon-only
						size="sm"
						variant="ghost"
						:popovertarget="controls"
						:aria-controls="controls"
					>
						<template #leading><UIcon name="i-lucide-search" mode="svg" /></template>
					</Button>
				</template>
				<template #actions>
					<Link href="#cart" variant="standalone" color="neutral">{{ t.cart }}</Link>
				</template>
			</Navbar>
		</article>
		<template v-if="$slots.default" #code><slot /></template>
	</NavbarExample>
</template>
