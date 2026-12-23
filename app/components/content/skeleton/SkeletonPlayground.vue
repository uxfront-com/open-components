<script setup lang="ts">
import type { SkeletonProps } from "~/reference/skeleton/Skeleton.vue";
import Skeleton from "~/reference/skeleton/Skeleton.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a skeleton's shape and its lines, then see the reference Skeleton, and its code, in
 * the framework picked in the Framework select.
 *
 * ```md
 * ::skeleton-playground
 * ::
 * ```
 */
const shapes: Array<NonNullable<SkeletonProps["shape"]>> = ["text", "circle", "block"];
const counts = ["1", "2", "3", "4", "5"];

const shape = ref<NonNullable<SkeletonProps["shape"]>>("text");
const lines = ref("3");

// A circle has a size of its own. A block needs a height, which the class gives it.
const isBlock = computed(() => shape.value === "block");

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

const vanillaCode = () => {
	const open = `<span class="skeleton${isBlock.value ? " photo" : ""}" aria-hidden="true" data-shape="${shape.value}">`;
	if (shape.value !== "text") {
		return `${open}</span>`;
	}
	const parts = Array.from(
		{ length: Number(lines.value) },
		() => '  <span data-slot="line"></span>',
	);
	return [open, ...parts, "</span>"].join("\n");
};

// The lines, the way each framework binds a number.
const boundLines = computed(() => {
	if (framework.value === "vue") {
		return `:lines="${lines.value}"`;
	}
	return framework.value === "angular" ? `[lines]="${lines.value}"` : `lines={${lines.value}}`;
});

// The Skeleton with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	const className = framework.value === "react" ? "className" : "class";
	const props = [
		shape.value !== "text" && `shape="${shape.value}"`,
		shape.value === "text" && lines.value !== "1" && boundLines.value,
		isBlock.value && `${className}="photo"`,
	]
		.filter(Boolean)
		.join(" ");
	const tag = framework.value === "angular" ? "span appSkeleton" : "Skeleton";
	const open = props ? `<${tag} ${props}` : `<${tag}`;
	return framework.value === "angular" ? `${open}></span>` : `${open} />`;
});
</script>

<template>
	<div class="skeleton-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4">
			<UFormField label="Shape" size="sm">
				<USelect v-model="shape" :items="shapes" class="w-full" />
			</UFormField>
			<UFormField label="Lines, for text" size="sm">
				<USelect v-model="lines" :items="counts" :disabled="shape !== 'text'" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-44 items-center justify-center p-6 text-sm">
			<div class="w-full max-w-sm">
				<Skeleton :shape="shape" :lines="Number(lines)" :class="{ 'h-32': isBlock }" />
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
.skeleton-playground {
	color-scheme: light;
}
.dark .skeleton-playground {
	color-scheme: dark;
}
</style>
