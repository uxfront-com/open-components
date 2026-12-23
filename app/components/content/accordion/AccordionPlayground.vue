<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import type { AccordionProps } from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a heading level, and see the reference Accordion and its code, in the framework
 * picked in the Framework select. It has three sections, all closed, and the first holds a link.
 *
 * ```md
 * ::accordion-playground
 * ::
 * ```
 */
const headingLevel = ref<NonNullable<AccordionProps["headingLevel"]>>(3);
const levels = [2, 3, 4, 5, 6];

const sections = [
	{
		heading: "How long does delivery take?",
		body: "Two to four working days.",
		link: "Track your order",
	},
	{ heading: "Can I return something?", body: "Yes, within 30 days, as long as it's unused." },
	{ heading: "How can I pay?", body: "By card or by bank transfer." },
];

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// The code's language, named the way the page's own examples for each framework name it.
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

const text = ({ body, link }: (typeof sections)[number]) =>
	link ? `${body} <a href="/orders">${link}</a>` : body;

// The Accordion with only the props that differ from the defaults, the way you'd write it
// in each framework, or for Vanilla, the markup from the DOM contract.
const code = computed(() => {
	const fw = framework.value;
	const level = headingLevel.value;
	if (fw === "vanilla") {
		return [
			'<div class="accordion">',
			...sections.flatMap((section) => [
				'  <details class="accordion-item">',
				'    <summary data-slot="trigger">',
				`      <h${level} data-slot="heading">${section.heading}</h${level}>`,
				'      <svg data-slot="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>',
				"    </summary>",
				`    <div data-slot="content"><div data-slot="body">${text(section)}</div></div>`,
				"  </details>",
			]),
			"</div>",
		].join("\n");
	}
	const angular = fw === "angular";
	const prop =
		level === 3
			? ""
			: angular
				? ` [headingLevel]="${level}"`
				: fw === "vue"
					? ` :heading-level="${level}"`
					: ` headingLevel={${level}}`;
	const [root, rootEnd] = angular ? ["div appAccordion", "div"] : ["Accordion", "Accordion"];
	const [item, itemEnd] = angular
		? ["details appAccordionItem", "details"]
		: ["AccordionItem", "AccordionItem"];
	return [
		`<${root}${prop}>`,
		...sections.flatMap((section) => [
			`  <${item} heading="${section.heading}">`,
			`    ${text(section)}`,
			`  </${itemEnd}>`,
		]),
		`</${rootEnd}>`,
	].join("\n");
});
</script>

<template>
	<div class="accordion-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Heading level" size="sm">
				<USelect v-model="headingLevel" :items="levels" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-40 justify-center p-6">
			<Accordion :heading-level="headingLevel" class="w-full max-w-md">
				<AccordionItem
					v-for="section in sections"
					:key="section.heading"
					:heading="section.heading"
				>
					{{ section.body }}
					<a v-if="section.link" href="#at-a-glance" class="underline underline-offset-2">{{
						section.link
					}}</a>
				</AccordionItem>
			</Accordion>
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
.accordion-playground {
	color-scheme: light;
}
.dark .accordion-playground {
	color-scheme: dark;
}
</style>
