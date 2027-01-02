<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import type { PageHeroProps } from "~/reference/page-hero/PageHero.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import "~/reference/button/tokens.css";

import engine from "./examples/engine.svg?url";

/**
 * Pick a hero's options and parts, then see the reference Page Hero, and its code, in the
 * framework picked in the Framework select.
 *
 * ```md
 * ::page-hero-playground
 * ::
 * ```
 */
const HEADING = "Programs for the Analytical Engine";
const TEXT = "<p>Write a program on cards, and run it on the Engine.</p>";

const orientations: Array<NonNullable<PageHeroProps["orientation"]>> = ["vertical", "horizontal"];
const alignments: Array<NonNullable<PageHeroProps["alignment"]>> = ["start", "center", "end"];
const sizes: Array<NonNullable<PageHeroProps["size"]>> = ["sm", "md", "lg"];

const orientation = ref<NonNullable<PageHeroProps["orientation"]>>("vertical");
const alignment = ref<NonNullable<PageHeroProps["alignment"]>>("center");
const size = ref<NonNullable<PageHeroProps["size"]>>("sm");
const hasEyebrow = ref(true);
const hasActions = ref(true);
const hasMedia = ref(true);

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
	const aligned = orientation.value === "vertical" ? ` data-alignment="${alignment.value}"` : "";
	return [
		`<section class="page-hero" data-orientation="${orientation.value}"${aligned} data-size="${size.value}">`,
		'  <div data-slot="content">',
		'    <div data-slot="headline">',
		...(hasEyebrow.value ? ['      <p data-slot="eyebrow">New</p>'] : []),
		`      <h1 data-slot="heading">${HEADING}</h1>`,
		`      <div data-slot="body">${TEXT}</div>`,
		"    </div>",
		...(hasActions.value
			? ['    <div data-slot="actions"><a class="button" href="/start" …>…</a></div>']
			: []),
		"  </div>",
		...(hasMedia.value
			? [
					'  <div data-slot="media"><img src="/engine.png" alt="" width="960" height="600" fetchpriority="high" /></div>',
				]
			: []),
		"</section>",
	].join("\n");
}

// How each framework fills a slot with a name. React and Solid take it as a prop.
const SLOTS = new Map<string, (name: string, content: string) => string>(
	Object.entries({
		vue: (name, content) => `  <template #${name}>${content}</template>`,
		svelte: (name, content) => `  {#snippet ${name}()}${content}{/snippet}`,
		angular: (name, content) => `  ${content.replace(/^<([a-z]+)( appButton)?/, `<$1$2 ${name}`)}`,
		astro: (name, content) => `  ${content.replace(/^<([A-Za-z]+)/, `<$1 slot="${name}"`)}`,
	}),
);

// The props that differ from the defaults, the way you'd write them in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return markup();
	}
	const props = [
		`heading="${HEADING}"`,
		orientation.value !== "vertical" && `orientation="${orientation.value}"`,
		orientation.value === "vertical" &&
			alignment.value !== "center" &&
			`alignment="${alignment.value}"`,
		size.value !== "md" && `size="${size.value}"`,
	].filter((prop) => prop !== false);
	const button =
		fw === "angular"
			? '<a appButton color="primary" href="/start">Write a program</a>'
			: '<Button color="primary" href="/start">Write a program</Button>';
	const priority = fw === "react" ? "fetchPriority" : "fetchpriority";
	const image = `<img src="/engine.png" alt="" width="960" height="600" ${priority}="high" />`;

	const slot = SLOTS.get(fw);
	if (!slot) {
		return [
			"<PageHero",
			...props.map((prop) => `  ${prop}`),
			...(hasEyebrow.value ? ['  eyebrow="New"'] : []),
			...(hasActions.value ? [`  actions={${button}}`] : []),
			...(hasMedia.value ? [`  media={${image}}`] : []),
			">",
			`  ${TEXT}`,
			"</PageHero>",
		].join("\n");
	}
	const eyebrow = new Map([
		["angular", "  <span eyebrow>New</span>"],
		["astro", '  <Fragment slot="eyebrow">New</Fragment>'],
	]);
	const [open, close] =
		fw === "angular" ? ["section appPageHero", "section"] : ["PageHero", "PageHero"];
	return [
		`<${[open, ...props].join(" ")}>`,
		...(hasEyebrow.value ? [eyebrow.get(fw) ?? slot("eyebrow", "New")] : []),
		`  ${TEXT}`,
		...(hasActions.value ? [slot("actions", button)] : []),
		...(hasMedia.value ? [slot("media", image)] : []),
		`</${close}>`,
	].join("\n");
});
</script>

<template>
	<div class="page-hero-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Alignment" size="sm">
				<USelect
					v-model="alignment"
					:items="alignments"
					:disabled="orientation === 'horizontal'"
					class="w-full"
				/>
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Eyebrow" size="sm">
				<USwitch v-model="hasEyebrow" />
			</UFormField>
			<UFormField label="Actions" size="sm">
				<USwitch v-model="hasActions" />
			</UFormField>
			<UFormField label="Media" size="sm">
				<USwitch v-model="hasMedia" />
			</UFormField>
		</div>

		<!-- An <h2>, since the docs page has its own <h1>. -->
		<PageHero
			:heading="HEADING"
			:heading-level="2"
			:orientation="orientation"
			:alignment="alignment"
			:size="size"
			class="playground-hero"
		>
			<template v-if="hasEyebrow" #eyebrow>New</template>
			<p>Write a program on cards, and run it on the Engine.</p>
			<template v-if="hasActions" #actions>
				<Button color="primary" href="#at-a-glance">Write a program</Button>
			</template>
			<template v-if="hasMedia" #media>
				<img :src="engine" alt="" width="960" height="600" />
			</template>
		</PageHero>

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
.page-hero-playground {
	color-scheme: light;
}
.dark .page-hero-playground {
	color-scheme: dark;
}
</style>

<style scoped>
/* The docs' column is narrow, so its two columns need less room than a page's. */
.playground-hero {
	--page-hero--column--min-width: 16rem;
}
</style>
