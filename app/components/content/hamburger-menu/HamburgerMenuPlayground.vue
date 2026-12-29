<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";
import type { HamburgerMenuProps } from "~/reference/hamburger-menu/HamburgerMenu.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size, a color and a name, and see the reference Hamburger Menu and its code, in the
 * framework picked in the Framework select.
 *
 * ```md
 * ::hamburger-menu-playground
 * ::
 * ```
 */
const sizes: Array<NonNullable<HamburgerMenuProps["size"]>> = ["sm", "md", "lg"];
const colors: Array<NonNullable<HamburgerMenuProps["color"]>> = ["neutral", "light", "dark"];

const label = ref("Menu");
const showLabel = ref(false);
const open = ref(false);
const size = ref<NonNullable<HamburgerMenuProps["size"]>>("md");
const color = ref<NonNullable<HamburgerMenuProps["color"]>>("neutral");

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
		const name = showLabel.value ? "" : ` aria-label="${label.value}"`;
		return [
			`<button type="button" class="hamburger-menu"${name} aria-expanded="${open.value}" data-size="${size.value}" data-color="${color.value}">`,
			'  <span class="hamburger-menu-inner" aria-hidden="true"></span>',
			showLabel.value && `  <span data-slot="label">${label.value}</span>`,
			"</button>",
		]
			.filter(Boolean)
			.join("\n");
	}
	const props = [
		label.value !== "Menu" && `label="${label.value}"`,
		showLabel.value && (fw === "vue" ? "show-label" : "showLabel"),
		open.value && (fw === "angular" ? '[open]="true"' : "open"),
		size.value !== "md" && `size="${size.value}"`,
		color.value !== "neutral" && `color="${color.value}"`,
	]
		.flatMap((prop) => (prop ? ` ${prop}` : []))
		.join("");
	return fw === "angular"
		? `<button appHamburgerMenu${props}></button>`
		: `<HamburgerMenu${props} />`;
});
</script>

<template>
	<div
		class="hamburger-menu-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Label" size="sm">
				<UInput v-model="label" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<USwitch v-model="showLabel" label="Show label" size="sm" />
			<USwitch v-model="open" label="Open" size="sm" />
		</div>

		<div
			class="flex min-h-32 items-center justify-center p-4"
			:class="{ 'bg-white': color === 'light', 'bg-zinc-900': color === 'dark' }"
		>
			<HamburgerMenu
				v-model:open="open"
				:label="label"
				:show-label="showLabel"
				:size="size"
				:color="color"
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
.hamburger-menu-playground {
	color-scheme: light;
}
.dark .hamburger-menu-playground {
	color-scheme: dark;
}
</style>
