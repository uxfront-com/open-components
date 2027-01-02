<script setup lang="ts">
import Placeholder from "~/reference/placeholder/Placeholder.vue";

import "~/reference/button/tokens.css";

/**
 * Change a placeholder's label, then see the reference Placeholder, and its code, in the
 * framework picked in the Framework select.
 *
 * ```md
 * ::placeholder-playground
 * ::
 * ```
 */
const label = ref("Hero image");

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

// What's typed can hold any character, and the code has to stay valid in an attribute and in HTML.
const escaped = computed(() =>
	label.value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;"),
);

// The Placeholder the way you'd write it in each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	const prop = escaped.value ? ` label="${escaped.value}"` : "";
	switch (framework.value) {
		case "vanilla":
			return `<div class="placeholder hero">\n  <span data-slot="label">${escaped.value}</span>\n</div>`;
		case "angular":
			return `<div appPlaceholder${prop} class="hero"></div>`;
		case "react":
			return `<Placeholder${prop} className="hero" />`;
		default:
			return `<Placeholder${prop} class="hero" />`;
	}
});
</script>

<template>
	<div class="placeholder-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="border-b border-muted p-4">
			<UFormField label="Label" size="sm">
				<UInput v-model="label" class="w-full" />
			</UFormField>
		</div>

		<div class="flex justify-center p-6">
			<Placeholder :label="label" class="min-h-32 w-full max-w-sm" />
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
.placeholder-playground {
	color-scheme: light;
}
.dark .placeholder-playground {
	color-scheme: dark;
}
</style>
