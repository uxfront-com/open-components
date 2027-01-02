<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";
import type { ChipProps } from "~/reference/chip/Chip.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a chip's look, its corner and what it shows, then use the reference Chip on a button, and
 * see its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::chip-playground
 * ::
 * ```
 */
const colors: Array<NonNullable<ChipProps["color"]>> = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"info",
	"warning",
	"error",
];
const variants: Array<NonNullable<ChipProps["variant"]>> = ["solid", "soft"];
const sizes: Array<NonNullable<ChipProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const positions: Array<NonNullable<ChipProps["position"]>> = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end",
];
const shapes: Array<NonNullable<ChipProps["shape"]>> = ["square", "circle"];
// What the button says goes with what the chip shows.
const contents = {
	"A count": { label: "5", dot: false, name: "Notifications, 5 unread" },
	"A capped count": { label: "99+", dot: false, name: "Notifications, 99+ unread" },
	"A dot": { label: undefined, dot: true, name: "Notifications, new" },
	Nothing: { label: undefined, dot: false, name: "Notifications" },
};

const content = ref<keyof typeof contents>("A count");
const color = ref<NonNullable<ChipProps["color"]>>("primary");
const variant = ref<NonNullable<ChipProps["variant"]>>("solid");
const size = ref<NonNullable<ChipProps["size"]>>("md");
const position = ref<NonNullable<ChipProps["position"]>>("top-end");
const shape = ref<NonNullable<ChipProps["shape"]>>("square");
const inset = ref(false);

const shown = computed(() => contents[content.value]);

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
	const attrs = [
		'data-slot="indicator"',
		`data-position="${position.value}"`,
		shown.value.dot && "data-dot",
		`data-color="${color.value}"`,
		`data-variant="${variant.value}"`,
		`data-size="${size.value}"`,
		`data-shape="${shape.value}"`,
		inset.value && "data-inset",
		'aria-hidden="true"',
	];
	return [
		'<span class="chip">',
		`  <button type="button" aria-label="${shown.value.name}">…</button>`,
		content.value !== "Nothing" &&
			`  <span ${attrs.filter(Boolean).join(" ")}>${shown.value.label ?? ""}</span>`,
		"</span>",
	]
		.filter(Boolean)
		.join("\n");
};

// The Chip with only the props that differ from the defaults, the way you'd write them in each
// framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	const props = [
		shown.value.label && `label="${shown.value.label}"`,
		shown.value.dot && "dot",
		position.value !== "top-end" && `position="${position.value}"`,
		color.value !== "primary" && `color="${color.value}"`,
		variant.value !== "solid" && `variant="${variant.value}"`,
		size.value !== "md" && `size="${size.value}"`,
		shape.value !== "square" && `shape="${shape.value}"`,
		inset.value && "inset",
	].filter(Boolean);
	const button = `  <button type="button" aria-label="${shown.value.name}">…</button>`;
	return framework.value === "angular"
		? `${["<span appChip", ...props].join(" ")}>\n${button}\n</span>`
		: `${["<Chip", ...props].join(" ")}>\n${button}\n</Chip>`;
});
</script>

<template>
	<div class="chip-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Shows" size="sm">
				<USelect
					v-model="content"
					:items="['A count', 'A capped count', 'A dot', 'Nothing']"
					class="w-full"
				/>
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Position" size="sm">
				<USelect v-model="position" :items="positions" class="w-full" />
			</UFormField>
			<UFormField label="Shape" size="sm">
				<USelect v-model="shape" :items="shapes" class="w-full" />
			</UFormField>
			<USwitch v-model="inset" label="Inset" size="sm" class="self-end pb-1.5" />
		</div>

		<div class="chip-playground-stage flex min-h-32 items-center justify-center p-6">
			<Chip
				:label="shown.label"
				:dot="shown.dot"
				:color="color"
				:variant="variant"
				:size="size"
				:position="position"
				:shape="shape"
				:inset="inset"
			>
				<Button
					variant="outline"
					size="lg"
					icon-only
					:label="shown.name"
					:class="{ 'chip-playground-round': shape === 'circle' }"
				>
					<template #leading><UIcon name="i-lucide-bell" mode="svg" /></template>
				</Button>
			</Chip>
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
.chip-playground-stage {
	background: Canvas;
	color-scheme: light;
}
.dark .chip-playground-stage {
	color-scheme: dark;
}
.chip-playground-round {
	--button--radius: 999px;
}
</style>
