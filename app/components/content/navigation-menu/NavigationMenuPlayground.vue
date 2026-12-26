<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";
import type { NavigationMenuProps } from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./examples/items";

import "~/reference/button/tokens.css";

/**
 * Pick a look, the width it folds at and the current page, and see the reference Navigation Menu
 * and its code, in the framework picked in the Framework select. Following a link makes it the
 * current page.
 *
 * ```md
 * ::navigation-menu-playground
 * ::
 * ```
 */
const NONE = "None";
const pages = [NONE, "/products", "/headphones", "/speakers", "/help", "/contact", "/pricing"];
const collapses: Array<NonNullable<NavigationMenuProps["collapse"]>> = ["sm", "md", "lg", "never"];
const colors: Array<NonNullable<NavigationMenuProps["color"]>> = ["neutral", "light", "dark"];
const variants: Array<NonNullable<NavigationMenuProps["variant"]>> = ["ghost", "link"];
const sizes: Array<NonNullable<NavigationMenuProps["size"]>> = ["sm", "md", "lg"];

const page = ref("/headphones");
const collapse = ref<NonNullable<NavigationMenuProps["collapse"]>>("md");
const color = ref<NonNullable<NavigationMenuProps["color"]>>("neutral");
const variant = ref<NonNullable<NavigationMenuProps["variant"]>>("ghost");
const size = ref<NonNullable<NavigationMenuProps["size"]>>("md");
const open = ref(false);
const label = ref("Main");
const menuLabel = ref("Menu");

const currentPage = computed(() => (page.value === NONE ? "" : page.value));
// The live links are fragments, as in items.ts.
const fragment = computed(() => currentPage.value.replace("/", "#"));

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const LANGUAGES = new Map<string, string>(
	Object.entries({
		react: "tsx",
		vue: "vue",
		svelte: "svelte",
		angular: "angular-html",
		solid: "tsx",
		astro: "astro",
		vanilla: "html",
	}),
);

// The props that differ from the defaults, the way you'd write them in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return [
			`<nav class="navigation-menu" aria-label="${label.value}" data-collapse="${collapse.value}" data-color="${color.value}" data-variant="${variant.value}" data-size="${size.value}">`,
			`  <!-- The button named "${menuLabel.value}", and the list, from the DOM contract. -->`,
			"</nav>",
		].join("\n");
	}
	const list =
		fw === "vue" ? ':items="items"' : fw === "angular" ? '[items]="items"' : "items={items}";
	const menu = fw === "vue" ? "menu-label" : "menuLabel";
	const props = [
		list,
		label.value !== "Main" && `label="${label.value}"`,
		currentPage.value && `current="${currentPage.value}"`,
		menuLabel.value !== "Menu" && `${menu}="${menuLabel.value}"`,
		collapse.value !== "md" && `collapse="${collapse.value}"`,
		color.value !== "neutral" && `color="${color.value}"`,
		variant.value !== "ghost" && `variant="${variant.value}"`,
		size.value !== "md" && `size="${size.value}"`,
	]
		.filter(Boolean)
		.join(" ");
	return fw === "angular"
		? `<nav appNavigationMenu ${props}></nav>`
		: `<NavigationMenu ${props} />`;
});

function follow(event: MouseEvent) {
	const href = (event.target as Element).closest("a")?.getAttribute("href");
	if (href) {
		event.preventDefault();
		page.value = href.replace("#", "/");
	}
}
</script>

<template>
	<div
		class="navigation-menu-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Current page" size="sm">
				<USelect v-model="page" :items="pages" class="w-full" />
			</UFormField>
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Folds under" size="sm">
				<USelect v-model="collapse" :items="collapses" class="w-full" />
			</UFormField>
			<UFormField label="Label" size="sm">
				<UInput v-model="label" class="w-full" />
			</UFormField>
			<UFormField label="Menu label" size="sm">
				<UInput v-model="menuLabel" class="w-full" />
			</UFormField>
		</div>

		<div
			class="min-h-56 p-4"
			:class="{ 'bg-white': color === 'light', 'bg-zinc-900': color === 'dark' }"
			@click="follow"
		>
			<NavigationMenu
				v-model:open="open"
				:items="items"
				:label="label"
				:current="fragment"
				:menu-label="menuLabel"
				:collapse="collapse"
				:color="color"
				:variant="variant"
				:size="size"
			/>
		</div>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.navigation-menu-playground {
	color-scheme: light;
}
.dark .navigation-menu-playground {
	color-scheme: dark;
}
</style>
