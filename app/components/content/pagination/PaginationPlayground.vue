<script setup lang="ts">
import type { PaginationProps } from "~/reference/pagination/Pagination.vue";
import Pagination from "~/reference/pagination/Pagination.vue";

import "~/reference/button/tokens.css";
import { followPage } from "./follow";

/**
 * Pick a pagination's look, how many pages it has and how many it shows, then see the reference
 * Pagination, and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::pagination-playground
 * ::
 * ```
 */
const variants: Array<NonNullable<PaginationProps["variant"]>> = [
	"solid",
	"outline",
	"soft",
	"subtle",
	"ghost",
	"link",
];
const sizes: Array<NonNullable<PaginationProps["size"]>> = ["sm", "md", "lg"];
const totals = ["3", "10", "20", "100"];
const counts = ["0", "1", "2"];

const HREF = "/orders?page={page}";

const page = ref(1);
const variant = ref<NonNullable<PaginationProps["variant"]>>("ghost");
const size = ref<NonNullable<PaginationProps["size"]>>("md");
const pages = ref("10");
const siblings = ref("1");
const links = ref(false);

// A shorter total can leave the page past the last one, so it goes back to a page there is.
watch(pages, (total) => (page.value = Math.min(page.value, Number(total))));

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

// The current page, the way each framework binds it.
const BINDINGS = new Map<string, string>(
	Object.entries({
		react: "page={page} onPageChange={setPage}",
		vue: 'v-model:page="page"',
		svelte: "bind:page",
		angular: '[(page)]="page"',
		solid: "page={page()} onPageChange={setPage}",
		astro: "page={page}",
	}),
);

const number = (name: string, value: string) => {
	if (framework.value === "vue") {
		return `:${name}="${value}"`;
	}
	return framework.value === "angular" ? `[${name}]="${value}"` : `${name}={${value}}`;
};

// The first two items of the DOM contract, which the rest follow.
const vanillaCode = () => {
	const [open, close] = links.value
		? [`<a href="/orders?page=1"`, "</a>"]
		: ['<button type="button"', "</button>"];
	const previous = links.value
		? '<a role="link" tabindex="0" aria-disabled="true"'
		: '<button type="button" aria-disabled="true"';
	return [
		`<nav class="pagination" aria-label="Pagination" data-color="neutral" data-variant="${variant.value}" data-size="${size.value}">`,
		'  <ul data-slot="list" role="list">',
		`    <li data-slot="item">${previous} data-kind="previous" data-page="0">…Previous${close}</li>`,
		`    <li data-slot="item">${open} aria-label="Page 1" aria-current="page" data-kind="page" data-page="1">1${close}</li>`,
		"    <!-- …the other pages, then Next -->",
		"  </ul>",
		"</nav>",
	].join("\n");
};

// The Pagination with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	const props = [
		BINDINGS.get(framework.value),
		number("pages", pages.value),
		// Svelte fills in braces inside quotes, so its template goes in braces.
		links.value && (framework.value === "svelte" ? `href={"${HREF}"}` : `href="${HREF}"`),
		siblings.value !== "1" && number("siblings", siblings.value),
		variant.value !== "ghost" && `variant="${variant.value}"`,
		size.value !== "md" && `size="${size.value}"`,
	]
		.filter(Boolean)
		.join(" ");
	return framework.value === "angular"
		? `<nav appPagination ${props}></nav>`
		: `<Pagination ${props} />`;
});

// The links have nowhere to go here, so they show the page that was pressed, as a router would.
function onClick(event: MouseEvent) {
	followPage(event, (next) => (page.value = next));
}
</script>

<template>
	<div class="pagination-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-5">
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Pages" size="sm">
				<USelect v-model="pages" :items="totals" class="w-full" />
			</UFormField>
			<UFormField label="Siblings" size="sm">
				<USelect v-model="siblings" :items="counts" class="w-full" />
			</UFormField>
			<UFormField label="Links" size="sm">
				<USwitch v-model="links" class="h-8 items-center" />
			</UFormField>
		</div>

		<div class="flex min-h-44 items-center justify-center p-6 text-sm">
			<Pagination
				v-model:page="page"
				:pages="Number(pages)"
				:href="links ? '#playground-page-{page}' : undefined"
				:siblings="Number(siblings)"
				:variant="variant"
				:size="size"
				@click="onClick"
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
.pagination-playground {
	color-scheme: light;
}
.dark .pagination-playground {
	color-scheme: dark;
}
</style>
