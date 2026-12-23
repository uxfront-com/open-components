<script setup lang="ts">
import type { ProgressProps } from "~/reference/progress/Progress.vue";
import Progress from "~/reference/progress/Progress.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a bar's value and its look, then see the reference Progress, and its code, in the
 * framework picked in the Framework select.
 *
 * ```md
 * ::progress-playground
 * ::
 * ```
 */
const colors: Array<NonNullable<ProgressProps["color"]>> = [
	"primary",
	"secondary",
	"success",
	"info",
	"warning",
	"error",
	"neutral",
	"light",
	"dark",
];
const sizes: Array<NonNullable<ProgressProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const UNKNOWN = "Unknown";
const values = [UNKNOWN, "0", "3", "7", "10"];
const MAX = 10;

const value = ref("3");
const color = ref<NonNullable<ProgressProps["color"]>>("primary");
const size = ref<NonNullable<ProgressProps["size"]>>("md");

const number = computed(() => (value.value === UNKNOWN ? null : Number(value.value)));
const words = computed(() =>
	number.value === null ? undefined : `${number.value} of ${MAX} files`,
);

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
	const percentage = number.value === null ? null : number.value * MAX;
	const attrs = [
		'aria-label="Uploading files"',
		'aria-valuemin="0" aria-valuemax="100"',
		percentage !== null && `aria-valuenow="${percentage}" aria-valuetext="${words.value}"`,
		percentage === null && "data-indeterminate",
		`data-color="${color.value}" data-size="${size.value}"`,
		percentage !== null && `style="--progress--value: ${percentage}%"`,
	].filter(Boolean);
	return [
		'<div class="progress" role="progressbar"',
		`  ${attrs.join("\n  ")}>`,
		'  <div class="progress-bar" data-slot="indicator" aria-hidden="true"></div>',
		"</div>",
	].join("\n");
};

// A number prop, the way each framework binds one.
const bind = (name: string, bound: number) => {
	if (framework.value === "vue") {
		return `:${name}="${bound}"`;
	}
	return framework.value === "angular" ? `[${name}]="${bound}"` : `${name}={${bound}}`;
};

// The Progress with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	const props = [
		'label="Uploading files"',
		number.value !== null && bind("value", number.value),
		number.value !== null && bind("max", MAX),
		words.value && `${framework.value === "vue" ? "value-text" : "valueText"}="${words.value}"`,
		color.value !== "primary" && `color="${color.value}"`,
		size.value !== "md" && `size="${size.value}"`,
	]
		.filter(Boolean)
		.join(" ");
	return framework.value === "angular"
		? `<div appProgress ${props}></div>`
		: `<Progress ${props} />`;
});
</script>

<template>
	<div class="progress-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Files done, of 10" size="sm">
				<USelect v-model="value" :items="values" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<div class="w-full max-w-sm">
				<Progress
					label="Uploading files"
					:value="number"
					:max="MAX"
					:value-text="words"
					:color="color"
					:size="size"
				/>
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
.progress-playground {
	color-scheme: light;
}
.dark .progress-playground {
	color-scheme: dark;
}
</style>
