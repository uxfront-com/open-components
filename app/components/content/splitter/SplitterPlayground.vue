<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";
import type { SplitterProps } from "~/reference/splitter/Splitter.vue";

import SplitterFiles from "./examples/SplitterFiles.vue";
import SplitterText from "./examples/SplitterText.vue";
import { LANGUAGES } from "./files";
import type { Locale } from "./files";

import "~/reference/button/tokens.css";

/**
 * A file list beside its text. Pick the orientation, the panel that folds, the limits, the step and
 * a language. See the reference Splitter and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::splitter-playground
 * ::
 * ```
 */
const orientations: Array<NonNullable<SplitterProps["orientation"]>> = ["horizontal", "vertical"];
// A select can't have an empty value, so the default goes by a word.
const folds = ["none", "start", "end"] as const;
const locales: Array<{ value: Locale; label: string }> = [
	{ value: "en-US", label: "American English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];

const orientation = ref<NonNullable<SplitterProps["orientation"]>>("horizontal");
const fold = ref<(typeof folds)[number]>("start");
const min = ref(20);
const max = ref(80);
const step = ref(5);
const locale = ref<Locale>("en-US");
const value = ref(50);
const folded = ref(false);

const foldable = computed(() => (fold.value === "none" ? undefined : fold.value));
// A panel that can't fold isn't folded, and it doesn't come back folded once it can.
watch(foldable, () => (folded.value = false));
const language = computed(() => LANGUAGES[locale.value]);

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const HIGHLIGHT = new Map<string, string>(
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

// How each framework fills the two slots, from inside the tags. React and Solid use props.
const PANELS = new Map<string, Array<string>>(
	Object.entries({
		vue: ["<template #start><FileList /></template>", "<template #end><FileText /></template>"],
		svelte: ["{#snippet start()}<FileList />{/snippet}", "{#snippet end()}<FileText />{/snippet}"],
		angular: [
			"<ng-template #start><app-file-list /></ng-template>",
			"<ng-template #end><app-file-text /></ng-template>",
		],
		astro: ['<FileList slot="start" />', '<FileText slot="end" />'],
	}),
);

// A value that isn't a string, the way each framework binds one.
function bound(name: string, to: string) {
	if (framework.value === "vue") {
		return `:${name}="${to}"`;
	}
	return framework.value === "angular" ? `[${name}]="${to}"` : `${name}={${to}}`;
}

const vanillaCode = () => {
	const root = [
		'class="splitter"',
		locale.value !== "en-US" && `lang="${locale.value}" dir="${language.value.dir}"`,
		`data-orientation="${orientation.value}"`,
	].filter(Boolean);
	const options = [
		`label: "${language.value.label}"`,
		foldable.value && `foldable: "${foldable.value}"`,
		min.value !== 20 && `min: ${min.value}`,
		max.value !== 80 && `max: ${max.value}`,
		step.value !== 5 && `step: ${step.value}`,
		locale.value !== "en-US" && `locale: "${locale.value}", labels`,
	].filter(Boolean);
	return [
		`<div ${root.join(" ")}>`,
		'  <div data-slot="panels">',
		'    <div data-slot="start">…</div>',
		'    <div data-slot="handle"></div>',
		'    <div data-slot="end">…</div>',
		"  </div>",
		"</div>",
		"",
		'<script type="module">',
		'  import { splitter } from "/scripts/splitter.js";',
		"",
		`  splitter(document.querySelector(".splitter"), { ${options.join(", ")} });`,
		"<" + "/script>",
	].join("\n");
};

// The Splitter, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const jsx = fw === "react" || fw === "solid";
	const props = [
		`label="${language.value.label}"`,
		orientation.value !== "horizontal" && `orientation="${orientation.value}"`,
		foldable.value && `foldable="${foldable.value}"`,
		min.value !== 20 && bound("min", String(min.value)),
		max.value !== 80 && bound("max", String(max.value)),
		step.value !== 5 && bound("step", String(step.value)),
		locale.value !== "en-US" &&
			`lang="${locale.value}" dir="${language.value.dir}" locale="${locale.value}"`,
		locale.value !== "en-US" && bound("labels", "labels"),
		jsx && "start={<FileList />}",
		jsx && "end={<FileText />}",
	].filter(Boolean);
	const [tag, end] =
		fw === "angular" ? ["<div appSplitter", "</div>"] : ["<Splitter", "</Splitter>"];
	const open = [tag, ...props.map((prop) => `  ${prop}`)].join("\n");
	if (jsx) {
		return `${open}\n/>`;
	}
	return [`${open}\n>`, ...(PANELS.get(fw) ?? []).map((child) => `  ${child}`), end].join("\n");
});
</script>

<template>
	<div class="splitter-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Foldable" size="sm">
				<USelect v-model="fold" :items="[...folds]" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="locale" :items="locales" class="w-full" />
			</UFormField>
			<UFormField label="Min" size="sm">
				<USelect v-model="min" :items="[0, 10, 20, 30, 40]" class="w-full" />
			</UFormField>
			<UFormField label="Max" size="sm">
				<USelect v-model="max" :items="[60, 70, 80, 90, 100]" class="w-full" />
			</UFormField>
			<UFormField label="Step" size="sm">
				<USelect v-model="step" :items="[1, 5, 10]" class="w-full" />
			</UFormField>
		</div>

		<div class="p-4">
			<Splitter
				v-model:value="value"
				v-model:folded="folded"
				:lang="locale"
				:dir="language.dir"
				:locale="locale"
				:labels="language.labels"
				:label="language.label"
				:orientation="orientation"
				:foldable="foldable"
				:min="min"
				:max="max"
				:step="step"
			>
				<template #start><SplitterFiles :locale="locale" /></template>
				<template #end><SplitterText :locale="locale" /></template>
			</Splitter>
		</div>

		<ProsePre
			:code="code"
			:language="HIGHLIGHT.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.splitter-playground {
	color-scheme: light;
}
.dark .splitter-playground {
	color-scheme: dark;
}
</style>
