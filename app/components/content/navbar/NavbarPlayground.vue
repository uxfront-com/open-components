<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Link from "~/reference/link/Link.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import type { NavbarProps } from "~/reference/navbar/Navbar.vue";
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./examples/items";

import "~/reference/button/tokens.css";

/**
 * Pick the props and the parts, and see the reference Navbar and its code, in the framework picked
 * in the Framework select. The bar is in a box that scrolls, so `sticky` shows.
 *
 * ```md
 * ::navbar-playground
 * ::
 * ```
 */
const positions: Array<NonNullable<NavbarProps["position"]>> = ["static", "sticky"];
const colors: Array<NonNullable<NavbarProps["color"]>> = ["neutral", "light", "dark"];

const position = ref<NonNullable<NavbarProps["position"]>>("sticky");
const color = ref<NonNullable<NavbarProps["color"]>>("neutral");
const hasSearch = ref(true);
const hasOwnToggle = ref(false);
const hasActions = ref(true);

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

// The markup from the DOM contract, which is what Vanilla writes out.
function markup() {
	const button = hasOwnToggle.value
		? '<button type="button" aria-controls="search" popovertarget="search">Find</button>'
		: '<button type="button" aria-label="Search" aria-controls="search" popovertarget="search"><svg aria-hidden="true">…</svg></button>';
	return [
		`<header class="navbar" data-position="${position.value}" data-color="${color.value}">`,
		'  <div data-slot="brand"><a href="/"><svg aria-hidden="true">…</svg> Acme</a></div>',
		'  <div data-slot="navigation"><nav class="navigation-menu" aria-label="Main" …>…</nav></div>',
		...(hasSearch.value
			? [
					`  <div data-slot="search-toggle">${button}</div>`,
					'  <div id="search" data-slot="search" role="search" popover="auto"><form action="/search">…</form></div>',
				]
			: []),
		...(hasActions.value
			? ['  <div data-slot="actions"><a class="link" href="/cart" …>Cart</a></div>']
			: []),
		"</header>",
	].join("\n");
}

// What goes in each slot, which reads the same everywhere but in Angular.
const search =
	'<form action="/search"><Input type="search" name="q" aria-label="Search the shop" /></form>';
const cart = '<Link href="/cart" variant="standalone" color="neutral">Cart</Link>';
const brand = '<a href="/"><AcmeLogo /> Acme</a>';

// How each framework fills a slot with a name, and the one that gets `controls`.
interface Idiom {
	slot: (name: string, content: string) => string;
	toggle: string;
}
const own = (bind: string) =>
	`<Button variant="ghost" ${bind.replaceAll("$", "popovertarget")} ${bind.replaceAll("$", "aria-controls")}>Find</Button>`;
const IDIOMS = new Map<string, Idiom>(
	Object.entries({
		vue: {
			slot: (name, content) => `  <template #${name}>${content}</template>`,
			toggle: `  <template #toggle="{ controls }">${own(':$="controls"')}</template>`,
		},
		svelte: {
			slot: (name, content) => `  {#snippet ${name}()}${content}{/snippet}`,
			toggle: `  {#snippet toggle({ controls })}${own("$={controls}")}{/snippet}`,
		},
		angular: {
			slot: (name, content) =>
				`  ${content
					.replace(/^<(a|form)/, `<$1 ${name}`)
					.replace("<AcmeLogo />", "<acme-logo />")
					.replace(/^<Link (.*)<\/Link>/, `<a appLink ${name} $1</a>`)
					.replace(/<Input (.*?) \/>/, "<div appInput><input $1 /></div>")}`,
			toggle:
				'  <ng-template toggle let-controls="controls"><button appButton variant="ghost" [attr.popovertarget]="controls" [attr.aria-controls]="controls">Find</button></ng-template>',
		},
		astro: {
			slot: (name, content) => `  ${content.replace(/^<([A-Za-z]+)/, `<$1 slot="${name}"`)}`,
			toggle: `  <Fragment slot="toggle">{({ controls }) => ${own("$={controls}")}}</Fragment>`,
		},
	} satisfies Record<string, Idiom>),
);

// The props that differ from the defaults, the way you'd write them in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return markup();
	}
	const props = [
		position.value !== "static" && `position="${position.value}"`,
		color.value !== "neutral" && `color="${color.value}"`,
	].filter((prop) => prop !== false);
	const list =
		fw === "vue" ? ':items="items"' : fw === "angular" ? '[items]="items"' : "items={items}";
	const look = color.value === "neutral" ? "" : ` color="${color.value}"`;
	const menu =
		fw === "angular"
			? `  <nav appNavigationMenu ${list} collapse="sm"${look}></nav>`
			: `  <NavigationMenu ${list} collapse="sm"${look} />`;
	const hasToggle = hasSearch.value && hasOwnToggle.value;

	const idiom = IDIOMS.get(fw);
	if (!idiom) {
		// React and Solid take what goes in a slot as a prop.
		const toggle = own("$={controls}").replace(
			"popovertarget",
			fw === "react" ? "popoverTarget" : "popovertarget",
		);
		return [
			"<Navbar",
			...props.map((prop) => `  ${prop}`),
			`  brand={${brand}}`,
			...(hasSearch.value ? [`  search={${search}}`] : []),
			...(hasToggle ? [`  toggle={({ controls }) => ${toggle}}`] : []),
			...(hasActions.value ? [`  actions={${cart}}`] : []),
			">",
			menu,
			"</Navbar>",
		].join("\n");
	}
	const tag = fw === "angular" ? "header appNavbar" : "Navbar";
	return [
		`<${[tag, ...props].join(" ")}>`,
		idiom.slot("brand", brand),
		menu,
		...(hasSearch.value ? [idiom.slot("search", search)] : []),
		...(hasToggle ? [idiom.toggle] : []),
		...(hasActions.value ? [idiom.slot("actions", cart)] : []),
		fw === "angular" ? "</header>" : "</Navbar>",
	].join("\n");
});
</script>

<template>
	<div class="navbar-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-5">
			<UFormField label="Position" size="sm">
				<USelect v-model="position" :items="positions" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Search" size="sm">
				<USwitch v-model="hasSearch" />
			</UFormField>
			<UFormField label="Your own toggle" size="sm">
				<USwitch v-model="hasOwnToggle" :disabled="!hasSearch" />
			</UFormField>
			<UFormField label="Actions" size="sm">
				<USwitch v-model="hasActions" />
			</UFormField>
		</div>

		<div class="navbar-playground-page" role="region" aria-label="Navbar preview" tabindex="0">
			<Navbar :position="position" :color="color">
				<template #brand><NavbarBrand /></template>
				<NavigationMenu :items="items" :color="color" collapse="sm" />
				<template v-if="hasSearch" #search><NavbarSearch /></template>
				<template v-if="hasOwnToggle" #toggle="{ controls }">
					<Button size="sm" variant="ghost" :popovertarget="controls" :aria-controls="controls"
						>Find</Button
					>
				</template>
				<template v-if="hasActions" #actions>
					<Link href="#cart" variant="standalone" color="neutral">Cart</Link>
				</template>
			</Navbar>
			<div class="grid gap-3 p-4 text-muted">
				<p v-for="line in 12" :key="line">Scroll this page to see what the bar does.</p>
			</div>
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
.navbar-playground {
	color-scheme: light;
}
.dark .navbar-playground {
	color-scheme: dark;
}
/* The bar stays at the top of its own box, and this page already leaves room for its header. */
:root:has(.navbar-playground) {
	scroll-padding-top: auto;
}
</style>

<style scoped>
.navbar-playground-page {
	height: 14rem;
	overflow: auto;
}
</style>
