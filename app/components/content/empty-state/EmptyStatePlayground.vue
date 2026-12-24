<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";
import type { EmptyStateProps } from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./examples/EmptyStatePicture.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size, a heading level and the parts it has, and see the reference Empty State and its
 * code, in the framework picked in the Framework select. Turning Announce on makes a new one, by
 * its key, so it's heard as it would be after a search.
 *
 * ```md
 * ::empty-state-playground
 * ::
 * ```
 */
const HEADING = "No projects yet";
const TEXT = "Projects hold your team's work.";
const ACTION = "Add project";

const sizes: Array<NonNullable<EmptyStateProps["size"]>> = ["sm", "md", "lg"];
const levels = ["None", "2", "3", "4", "5", "6"];

const size = ref<NonNullable<EmptyStateProps["size"]>>("md");
const level = ref("None");
const media = ref(true);
const text = ref(true);
const actions = ref(true);
const announce = ref(false);

const headingLevel = computed(() =>
	level.value === "None" ? undefined : (Number(level.value) as EmptyStateProps["headingLevel"]),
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

// How each framework fills a named slot from inside the tags. React and Solid use a prop.
const PICTURES = new Map<string, string>(
	Object.entries({
		vue: "<template #media><FolderIcon /></template>",
		svelte: "{#snippet media()}<FolderIcon />{/snippet}",
		angular: "<svg appFolderIcon media></svg>",
		astro: '<FolderIcon slot="media" />',
	}),
);
const ACTIONS = new Map<string, string>(
	Object.entries({
		vue: `<template #actions><Button>${ACTION}</Button></template>`,
		svelte: `{#snippet actions()}<Button>${ACTION}</Button>{/snippet}`,
		angular: `<button appButton actions>${ACTION}</button>`,
		astro: `<Button slot="actions">${ACTION}</Button>`,
	}),
);

const vanillaCode = () => {
	const tag = headingLevel.value ? `h${headingLevel.value}` : "p";
	return [
		announce.value && "<!-- Your script says it, with announceOnMount() from your announce.js. -->",
		`<div class="empty-state" data-size="${size.value}">`,
		media.value && '  <div data-slot="media" aria-hidden="true"><svg>…</svg></div>',
		'  <div data-slot="content">',
		`    <${tag} data-slot="heading" tabindex="-1">${HEADING}</${tag}>`,
		text.value && `    <div data-slot="body">${TEXT}</div>`,
		"  </div>",
		actions.value && '  <div data-slot="actions">',
		actions.value &&
			`    <button class="button" type="button" data-variant="solid" data-color="neutral" data-size="md"><span data-slot="label">${ACTION}</span></button>`,
		actions.value && "  </div>",
		"</div>",
	]
		.filter(Boolean)
		.join("\n");
};

// The level, the way each framework binds a number.
const boundLevel = computed(() => {
	if (framework.value === "vue") {
		return `:heading-level="${level.value}"`;
	}
	return framework.value === "angular"
		? `[headingLevel]="${level.value}"`
		: `headingLevel={${level.value}}`;
});

// The empty state, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const jsx = fw === "react" || fw === "solid";
	const [tag, end] =
		fw === "angular" ? ["<div appEmptyState", "</div>"] : ["<EmptyState", "</EmptyState>"];
	const props = [
		size.value !== "md" && `size="${size.value}"`,
		`heading="${HEADING}"`,
		headingLevel.value && boundLevel.value,
		announce.value && 'announce="polite"',
		jsx && media.value && "media={<FolderIcon />}",
		jsx && actions.value && `actions={<Button>${ACTION}</Button>}`,
	].filter(Boolean);
	const children = [
		media.value && PICTURES.get(fw),
		text.value && TEXT,
		actions.value && ACTIONS.get(fw),
	].filter(Boolean);
	const open = [tag, ...props].join(" ");
	if (!children.length) {
		return fw === "angular" ? `${open}></div>` : `${open} />`;
	}
	return [`${open}>`, ...children.map((child) => `  ${child}`), end].join("\n");
});
</script>

<template>
	<div class="empty-state-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Heading level" size="sm">
				<USelect v-model="level" :items="levels" class="w-full" />
			</UFormField>
			<USwitch v-model="media" label="Picture" size="sm" />
			<USwitch v-model="text" label="Text" size="sm" />
			<USwitch v-model="actions" label="Action" size="sm" />
			<USwitch v-model="announce" label="Announce" size="sm" />
		</div>

		<div class="grid min-h-72 items-center p-4">
			<EmptyState
				:key="String(announce)"
				:size="size"
				:heading="HEADING"
				:heading-level="headingLevel"
				:announce="announce ? 'polite' : undefined"
			>
				<template v-if="media" #media><EmptyStatePicture name="folder" /></template>
				<template v-if="text" #default>{{ TEXT }}</template>
				<template v-if="actions" #actions><Button>{{ ACTION }}</Button></template>
			</EmptyState>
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
.empty-state-playground {
	color-scheme: light;
}
.dark .empty-state-playground {
	color-scheme: dark;
}
</style>
