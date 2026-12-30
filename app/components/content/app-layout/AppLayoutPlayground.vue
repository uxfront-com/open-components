<script setup lang="ts">
import type { AppLayoutProps } from "~/reference/app-layout/AppLayout.vue";

import "~/reference/button/tokens.css";

/**
 * Pick what scrolls, where the footer goes and which parts the frame has, and see the reference App Layout and its code,
 * in the framework picked in the Framework select. The frame is in a box that stands in for the
 * screen.
 *
 * ```md
 * ::app-layout-playground
 * ::
 * ```
 */
const scrolls: Array<NonNullable<AppLayoutProps["scroll"]>> = ["page", "content"];

const anchors: Array<NonNullable<AppLayoutProps["footerAnchor"]>> = ["content", "frame"];

const scroll = ref<NonNullable<AppLayoutProps["scroll"]>>("page");
const footerAnchor = ref<NonNullable<AppLayoutProps["footerAnchor"]>>("content");
const stays = ref(true);
const hasAside = ref(true);
const hasFooter = ref(true);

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
	const position = stays.value ? "sticky" : "static";
	return [
		`<div class="app-layout" data-scroll="${scroll.value}" data-footer="${footerAnchor.value}">`,
		'  <a data-slot="skip-link" href="#app-main">Skip to content</a>',
		`  <div data-slot="header"><header class="navbar" data-position="${position}" …>…</header></div>`,
		'  <div data-slot="sidebar"><nav class="sidebar" aria-label="Workspace" …>…</nav></div>',
		`  <main id="app-main" data-slot="main"${scroll.value === "content" ? ' tabindex="0"' : ""}>…</main>`,
		...(hasAside.value ? ['  <aside data-slot="aside" aria-label="Details">…</aside>'] : []),
		...(hasFooter.value ? ['  <footer data-slot="footer">…</footer>'] : []),
		"</div>",
	].join("\n");
}

// How each framework fills a slot with a name. React and Solid take it as a prop.
const SLOTS = new Map<string, (name: string, content: string) => string>(
	Object.entries({
		vue: (name, content) => `  <template #${name}>${content}</template>`,
		svelte: (name, content) => `  {#snippet ${name}()}${content}{/snippet}`,
		astro: (name, content) => `  ${content.replace(/^<([A-Za-z]+)/, `<$1 slot="${name}"`)}`,
	}),
);

// The props that differ from the defaults, the way you'd write them in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return markup();
	}
	const bar = stays.value ? '<Navbar position="sticky">…</Navbar>' : "<Navbar>…</Navbar>";
	const list = fw === "vue" ? ':items="items" :current="path"' : "items={items} current={path}";
	const side = `<Sidebar id="app" label="Workspace" ${list} />`;
	const props = [
		scroll.value !== "page" && `scroll="${scroll.value}"`,
		footerAnchor.value !== "content" &&
			(fw === "vue" ? 'footer-anchor="frame"' : 'footerAnchor="frame"'),
		hasAside.value && (fw === "vue" ? 'aside-label="Details"' : 'asideLabel="Details"'),
	].filter((prop) => prop !== false);

	if (fw === "angular") {
		return [
			`<${["div appAppLayout", ...props].join(" ")}>`,
			`  <header appNavbar header${stays.value ? ' position="sticky"' : ""}>…</header>`,
			'  <nav appSidebar sidebar id="app" label="Workspace" [items]="items" [current]="path()"></nav>',
			"  <app-orders />",
			...(hasAside.value ? ["  <app-order-details aside />"] : []),
			...(hasFooter.value ? ["  <app-legal footer />"] : []),
			"</div>",
		].join("\n");
	}
	const slot = SLOTS.get(fw);
	if (!slot) {
		return [
			"<AppLayout",
			...props.map((prop) => `  ${prop}`),
			`  header={${bar}}`,
			`  sidebar={${side}}`,
			...(hasAside.value ? ["  aside={<OrderDetails />}"] : []),
			...(hasFooter.value ? ["  footer={<Legal />}"] : []),
			">",
			"  <Orders />",
			"</AppLayout>",
		].join("\n");
	}
	return [
		`<${["AppLayout", ...props].join(" ")}>`,
		slot("header", bar),
		slot("sidebar", side),
		"  <Orders />",
		...(hasAside.value ? [slot("aside", "<OrderDetails />")] : []),
		...(hasFooter.value ? [slot("footer", "<Legal />")] : []),
		"</AppLayout>",
	].join("\n");
});
</script>

<template>
	<div class="app-layout-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-5">
			<UFormField label="Scroll" size="sm">
				<USelect v-model="scroll" :items="scrolls" class="w-full" />
			</UFormField>
			<UFormField label="Footer anchor" size="sm">
				<USelect v-model="footerAnchor" :items="anchors" class="w-full" />
			</UFormField>
			<UFormField label="Header stays" size="sm">
				<USwitch v-model="stays" />
			</UFormField>
			<UFormField label="End panel" size="sm">
				<USwitch v-model="hasAside" />
			</UFormField>
			<UFormField label="Footer" size="sm">
				<USwitch v-model="hasFooter" />
			</UFormField>
		</div>

		<AppLayoutDemo
			id="app-layout-playground"
			:scroll="scroll"
			:footer-anchor="footerAnchor"
			:sticky="stays"
			:aside="hasAside"
			:footer="hasFooter"
		/>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style src="./site-header.css"></style>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.app-layout-playground {
	color-scheme: light;
}
.dark .app-layout-playground {
	color-scheme: dark;
}
.app-layout-playground .app-layout-box {
	color: var(--color--neutral-text);
}
</style>
