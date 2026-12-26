<script setup lang="ts">
import ColorPicker from "~/reference/color-picker/ColorPicker.vue";
import type { ColorPickerProps, ColorSwatch } from "~/reference/color-picker/ColorPicker.vue";
import Field from "~/reference/field/Field.vue";

import { arabic, german } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the Color Picker's options, then use the reference one, and see its code, in the framework
 * picked in the Framework select.
 *
 * ```md
 * ::color-picker-playground
 * ::
 * ```
 */
type Size = NonNullable<ColorPickerProps["size"]>;

const size = ref<Size>("md");
const panel = ref("popup");
const opacity = ref("off");
const colors = ref("none");
const state = ref("none");
const language = ref("en-US");

const sizes: Array<Size> = ["xs", "sm", "md", "lg", "xl"];
const panels = ["popup", "inline"];
const switches = ["off", "on"];
const sets = ["none", "brand"];
const states = ["none", "required", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "English" },
	{ value: "de-DE", label: "German" },
	{ value: "ar-EG", label: "Arabic" },
];
// The words are in the picker's language, and so is its label.
const texts = new Map([
	["de-DE", { label: "Markenfarbe", dir: "ltr", labels: german }],
	["ar-EG", { label: "لون العلامة التجارية", dir: "rtl", labels: arabic }],
]);
const text = computed(
	() => texts.get(language.value) ?? { label: "Brand color", dir: "ltr", labels: undefined },
);
const brand: Array<ColorSwatch> = [
	{ value: "#3b82f6", label: "Sky" },
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
];

const color = ref("#3b82f6");
const isInline = computed(() => panel.value === "inline");
const hasAlpha = computed(() => opacity.value === "on");
const hasSwatches = computed(() => colors.value === "brand");
// Without opacity, a color that has one is no color at all, so it goes back to its solid self.
watch(hasAlpha, (alpha) => {
	if (!alpha) {
		color.value = color.value.slice(0, 7);
	}
});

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

// The field the server sends, which the script takes over.
const vanilla = computed(() => {
	const flags = state.value === "none" ? "" : ` ${state.value}`;
	// The browser's own color field has no opacity in every browser, and can't be read-only.
	const isText = hasAlpha.value || state.value === "readonly";
	const pattern = hasAlpha.value ? "#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?" : "#[0-9a-fA-F]{6}";
	const type = isText ? `type="text" pattern="${pattern}"` : 'type="color"';
	const options = [`data-size="${size.value}"`, isInline.value && 'data-inline=""']
		.filter(Boolean)
		.join(" ");
	// The server names a color only when people can't change it there.
	const isLocked = state.value === "readonly" || state.value === "disabled";
	const example = (text.value.labels?.example ?? "For example, {color}").replace(
		"{color}",
		"#3b82f6",
	);
	const line = isLocked ? "<!-- the color in words -->" : isText ? example : "";
	return [
		`<label for="brand">${text.value.label}</label>`,
		`<div class="color-picker-field" ${options}>`,
		'  <div data-slot="field">',
		`    <input data-slot="control" id="brand" ${type} value="${color.value}" name="brand"${flags} autocomplete="off" spellcheck="false" aria-describedby="brand-message">`,
		"  </div>",
		`  <p data-slot="message" id="brand-message" lang="${language.value}">${line}</p>`,
		"</div>",
	].join("\n");
});

// The Color Picker with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const localized = text.value.labels !== undefined;
	const props = [
		' id="brand" name="brand"',
		hasAlpha.value && " alpha",
		isInline.value && " inline",
		language.value !== "en-US" && ` locale="${language.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
		state.value !== "none" && ` ${state.value}`,
	]
		.filter(Boolean)
		.join("");
	const braces =
		(hasSwatches.value ? " swatches={brand}" : "") + (localized ? " labels={labels}" : "");
	const vue =
		(hasSwatches.value ? ' :swatches="brand"' : "") + (localized ? ' :labels="labels"' : "");
	const angular =
		(hasSwatches.value ? ' [swatches]="brand"' : "") + (localized ? ' [labels]="labels"' : "");
	const frameworks = new Map<string, string>(
		Object.entries({
			react: `<ColorPicker${props}${braces} value={color} onValueChange={setColor} />`,
			vue: `<ColorPicker${props}${vue} v-model="color" />`,
			svelte: `<ColorPicker${props}${braces} bind:value={color} />`,
			angular: `<div appColorPicker${props}${angular} [(value)]="color"></div>`,
			solid: `<ColorPicker${props}${braces} value={color()} onValueChange={setColor} />`,
			astro: `<ColorPicker${props}${braces} value="${color.value}" />`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div
		class="color-picker-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Panel" size="sm">
				<USelect v-model="panel" :items="panels" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Opacity" size="sm">
				<USelect v-model="opacity" :items="switches" class="w-full" />
			</UFormField>
			<UFormField label="Swatches" size="sm">
				<USelect v-model="colors" :items="sets" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="language" :items="languages" class="w-full" />
			</UFormField>
			<UFormField label="State" size="sm">
				<USelect v-model="state" :items="states" class="w-full" />
			</UFormField>
		</div>

		<div class="p-6 text-sm" :dir="text.dir">
			<div class="max-w-xs">
				<Field id="playground" :label="text.label" :size="size">
					<ColorPicker
						id="playground"
						v-model="color"
						name="brand"
						:alpha="hasAlpha"
						:inline="isInline"
						:swatches="hasSwatches ? brand : undefined"
						:locale="language"
						:labels="text.labels"
						:required="state === 'required'"
						:readonly="state === 'readonly'"
						:disabled="state === 'disabled'"
					/>
				</Field>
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
.color-picker-playground {
	color-scheme: light;
}
.dark .color-picker-playground {
	color-scheme: dark;
}
</style>
