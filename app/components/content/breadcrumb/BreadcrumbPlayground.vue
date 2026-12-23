<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";
import type { BreadcrumbProps } from "~/reference/breadcrumb/Breadcrumb.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size, a color and how many steps show, then use the reference Breadcrumb, and see
 * its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::breadcrumb-playground
 * ::
 * ```
 */
const size = ref<NonNullable<BreadcrumbProps["size"]>>("md");
const color = ref<NonNullable<BreadcrumbProps["color"]>>("primary");
const collapsed = ref(false);
const slash = ref(false);

const sizes: Array<NonNullable<BreadcrumbProps["size"]>> = ["sm", "md", "lg"];
const colors: Array<NonNullable<BreadcrumbProps["color"]>> = ["primary", "neutral"];

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
const maxItems = computed(() => (collapsed.value ? 3 : undefined));

const { current: picked } = useFramework();
const framework = computed(() => picked.value?.value ?? "react");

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

// The Breadcrumb with only the props that differ from the defaults, the way you'd write them
// in each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanilla();
	}
	const text = [
		size.value !== "md" && `size="${size.value}"`,
		color.value !== "primary" && `color="${color.value}"`,
	];
	const bound = {
		vue: [':items="items"', collapsed.value && ':max-items="3"'],
		angular: ['[items]="items"', collapsed.value && '[maxItems]="3"'],
	}[fw] ?? [
		fw === "svelte" ? "{items}" : "items={items}",
		collapsed.value && "maxItems={3}",
		// React and Solid take a slot as a prop.
		slash.value && fw !== "svelte" && fw !== "astro" && 'separator="/"',
	];
	const tag = fw === "angular" ? "nav appBreadcrumb" : "Breadcrumb";
	const close = fw === "angular" ? "nav" : "Breadcrumb";
	const start = `<${tag} ${[...bound, ...text].filter(Boolean).join(" ")}`;
	const slot = {
		vue: "<template #separator>/</template>",
		svelte: "{#snippet separator()}/{/snippet}",
		angular: "<ng-template separator>/</ng-template>",
		astro: '<Fragment slot="separator">/</Fragment>',
	}[fw];
	if (slash.value && slot) {
		return [`${start}>`, `  ${slot}`, `</${close}>`].join("\n");
	}
	return fw === "angular" ? `${start}></nav>` : `${start} />`;
});

function indent(lines: Array<string>, by: string) {
	return lines.map((line) => `${by}${line}`);
}

function vanilla() {
	const separator = `<span data-slot="separator" aria-hidden="true">${slash.value ? "/" : "<svg>…</svg>"}</span>`;
	const step = (item: (typeof items)[number], index: number) => {
		const current = index === items.length - 1 ? ' aria-current="page"' : "";
		const link = `<a class="link" href="${item.href.replace("#", "/")}"${current} data-variant="standalone" data-color="${color.value}"><span data-slot="label">${item.label}</span></a>`;
		return ['<li data-slot="item">', ...(index ? [`  ${separator}`] : []), `  ${link}`, "</li>"];
	};
	const [first = [], second = [], ...rest] = items.map(step);
	const body = collapsed.value
		? [
				...first,
				'<li data-slot="item">',
				`  ${separator}`,
				'  <details data-slot="more">',
				'    <summary data-slot="trigger" aria-label="More pages">…</summary>',
				'    <ol data-slot="list" role="list">',
				...indent(second, "      "),
				"    </ol>",
				"  </details>",
				"</li>",
				...rest.flat(),
			]
		: [first, second, ...rest].flat();
	return [
		`<nav class="breadcrumb" aria-label="Breadcrumb" data-size="${size.value}" data-color="${color.value}">`,
		'  <ol data-slot="list" role="list">',
		...indent(body, "    "),
		"  </ol>",
		"</nav>",
	].join("\n");
}
</script>

<template>
	<div class="breadcrumb-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<USwitch v-model="collapsed" label="Show 3 steps" size="sm" />
			<USwitch v-model="slash" label="Slashes" size="sm" />
		</div>

		<div class="flex min-h-32 flex-col items-center justify-center p-6 text-sm">
			<Breadcrumb
				label="Breadcrumb, in the playground"
				:items="items"
				:max-items="maxItems"
				:size="size"
				:color="color"
			>
				<template v-if="slash" #separator>/</template>
			</Breadcrumb>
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
.breadcrumb-playground {
	color-scheme: light;
}
.dark .breadcrumb-playground {
	color-scheme: dark;
}
</style>
