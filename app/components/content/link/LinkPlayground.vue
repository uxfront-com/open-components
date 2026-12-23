<script setup lang="ts">
import Link from "~/reference/link/Link.vue";
import type { LinkProps } from "~/reference/link/Link.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a variant, a color and a few options, then use the reference Link, and see its
 * code, in the framework picked in the Framework select.
 *
 * ```md
 * ::link-playground
 * ::
 * ```
 */
const variant = ref<NonNullable<LinkProps["variant"]>>("inline");
const color = ref<NonNullable<LinkProps["color"]>>("primary");
const leading = ref(false);
const trailing = ref(false);
const newTab = ref(false);
const current = ref(false);

const variants: Array<NonNullable<LinkProps["variant"]>> = ["inline", "standalone"];
const colors: Array<NonNullable<LinkProps["color"]>> = ["primary", "neutral"];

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

// How each framework fills a slot with an icon. React and Solid take it as a prop.
function icon(name: "leading" | "trailing", fw: string) {
	const [tag, kebab] =
		name === "leading" ? ["ReceiptIcon", "receipt"] : ["ArrowRightIcon", "arrow-right"];
	return {
		react: `${name}={<${tag} />}`,
		vue: `<template #${name}><${tag} /></template>`,
		svelte: `{#snippet ${name}()}<${tag} />{/snippet}`,
		angular: `<lucide-icon ${name} name="${kebab}" />`,
		solid: `${name}={<${tag} />}`,
		astro: `<${tag} slot="${name}" />`,
		vanilla: `<span data-slot="${name}" aria-hidden="true"><svg class="lucide-${kebab}">…</svg></span>`,
	}[fw];
}

// The Link with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	const fw = framework.value;
	const native = [newTab.value && 'target="_blank"', current.value && 'aria-current="page"'];
	if (fw === "vanilla") {
		const attrs = [
			'class="link"',
			'href="/invoices"',
			...native,
			`data-variant="${variant.value}"`,
			`data-color="${color.value}"`,
		];
		const parts = [
			leading.value && icon("leading", fw),
			'<span data-slot="label">Invoices</span>',
			trailing.value && icon("trailing", fw),
			newTab.value && '<span data-slot="new-tab"> (opens in new tab)</span>',
		];
		return [`<a ${attrs.filter(Boolean).join(" ")}>`, ...indent(parts), "</a>"].join("\n");
	}
	const props = [
		'label="Invoices"',
		'href="/invoices"',
		...native,
		variant.value !== "inline" && `variant="${variant.value}"`,
		color.value !== "primary" && `color="${color.value}"`,
	];
	const icons = [leading.value && icon("leading", fw), trailing.value && icon("trailing", fw)];
	if (fw === "react" || fw === "solid") {
		return `<Link ${[...props, ...icons].filter(Boolean).join(" ")} />`;
	}
	const [open, close] = fw === "angular" ? ["a appLink", "a"] : ["Link", "Link"];
	const start = `<${open} ${props.filter(Boolean).join(" ")}`;
	const children = indent(icons);
	if (children.length) {
		return [`${start}>`, ...children, `</${close}>`].join("\n");
	}
	return fw === "angular" ? `${start}></${close}>` : `${start} />`;
});

function indent(lines: Array<string | false | undefined>) {
	return lines.flatMap((line) => (line ? [`  ${line}`] : []));
}
</script>

<template>
	<div class="link-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<USwitch v-model="leading" label="Leading icon" size="sm" />
			<USwitch v-model="trailing" label="Trailing icon" size="sm" />
			<USwitch v-model="newTab" label="New tab" size="sm" />
			<USwitch v-model="current" label="Current page" size="sm" />
		</div>

		<div class="flex min-h-32 flex-col items-center justify-center p-6 text-sm">
			<!-- An inline link needs its sentence, and a standalone one doesn't. -->
			<p>
				<template v-if="variant === 'inline'">You'll find it under </template
				><Link
					label="Invoices"
					href="#invoices"
					:variant="variant"
					:color="color"
					:target="newTab ? '_blank' : undefined"
					:aria-current="current ? 'page' : undefined"
				>
					<template v-if="leading" #leading><UIcon name="i-lucide-receipt" mode="svg" /></template>
					<template v-if="trailing" #trailing
						><UIcon name="i-lucide-arrow-right" mode="svg" class="rtl:-scale-x-100"
					/></template> </Link
				><template v-if="variant === 'inline'">.</template>
			</p>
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
.link-playground {
	color-scheme: light;
}
.dark .link-playground {
	color-scheme: dark;
}
</style>
