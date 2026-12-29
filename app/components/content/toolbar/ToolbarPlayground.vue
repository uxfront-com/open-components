<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import type { ToolbarProps } from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

import "~/reference/button/tokens.css";

/**
 * Pick the props, and see the reference Toolbar and its code, in the framework picked in the
 * Framework select. Its tools change a line of text, and Undo and Redo step through the changes.
 *
 * ```md
 * ::toolbar-playground
 * ::
 * ```
 */
const label = ref("Text formatting");
const hasVisibleName = ref(false);
const orientation = ref<NonNullable<ToolbarProps["orientation"]>>("horizontal");
const orientations = ["horizontal", "vertical"];

const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
];
const alignments = [
	{ value: "left", label: "Left" },
	{ value: "center", label: "Center" },
	{ value: "right", label: "Right" },
];

// Every version of the text's look, and the one that's on show.
const start = { marks: ["bold"], alignment: "left" };
const versions = ref([start]);
const shown = ref(0);
const look = computed(() => versions.value[shown.value] ?? start);
function change(next: Partial<{ marks: Array<string>; alignment: string }>) {
	versions.value = [...versions.value.slice(0, shown.value + 1), { ...look.value, ...next }];
	shown.value += 1;
}
const marks = computed({ get: () => look.value.marks, set: (next) => change({ marks: next }) });
const alignment = computed({
	get: () => look.value.alignment,
	set: (next) => change({ alignment: next }),
});

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// The code's language, named the way the page's own examples for each framework name it.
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

// The markup from the DOM contract, which is what Vanilla writes out.
function markup() {
	const isColumn = orientation.value === "vertical";
	const name = hasVisibleName.value
		? 'aria-labelledby="tools-name"'
		: `aria-label="${label.value}"`;
	return [
		...(hasVisibleName.value ? [`<h2 id="tools-name">${label.value}</h2>`] : []),
		`<div class="toolbar" role="group" ${name} data-orientation="${orientation.value}">`,
		'  <button class="button" type="button" …>Undo</button>',
		'  <button class="button" type="button" …>Redo</button>',
		`  <div class="toolbar-separator" role="separator"${isColumn ? "" : ' aria-orientation="vertical"'} data-slot="separator"></div>`,
		'  <div class="toggle-group" role="group" aria-label="Text style" …>…</div>',
		'  <div class="toggle-group" role="radiogroup" aria-label="Alignment" …>…</div>',
		"</div>",
		"",
		'<script type="module">',
		'  import { connectToolbar } from "/scripts/toolbar.js";',
		"",
		'  const toolbar = document.querySelector(".toolbar");',
		"  connectToolbar(toolbar);",
		'  toolbar.setAttribute("role", "toolbar");',
		...(isColumn ? ['  toolbar.setAttribute("aria-orientation", "vertical");'] : []),
		`${"</"}script>`,
	].join("\n");
}

// How each framework writes a binding, a press and a flag, so the code is one list of tools.
interface Idiom {
	bind: (name: string, set: string) => string;
	press: (run: string) => string;
	expression: (name: string, value: string) => string;
	focusable: string;
}
const jsx = (value: (name: string) => string): Idiom => ({
	bind: (name, set) => `value={${value(name)}} onValueChange={${set}}`,
	press: (run) => ` onClick={${run}}`,
	expression: (name, code) => `${name}={${code}}`,
	focusable: "focusableWhenDisabled",
});
const IDIOMS = new Map<string, Idiom>(
	Object.entries({
		react: jsx((name) => name),
		solid: jsx((name) => `${name}()`),
		vue: {
			bind: (name) => `v-model="${name}"`,
			press: (run) => ` @click="${run}"`,
			expression: (name, code) => `:${name}="${code}"`,
			focusable: "focusable-when-disabled",
		},
		svelte: {
			bind: (name) => `bind:value={${name}}`,
			press: (run) => ` onclick={${run}}`,
			expression: (name, code) => `${name}={${code}}`,
			focusable: "focusableWhenDisabled",
		},
		angular: {
			bind: (name) => `[(value)]="${name}"`,
			press: (run) => ` (click)="${run}()"`,
			expression: (name, code) => `[${name}]="${code}"`,
			focusable: "focusableWhenDisabled",
		},
		astro: {
			bind: (name) => `value={${name}}`,
			press: () => "",
			expression: (name, code) => `${name}={${code}}`,
			focusable: "focusableWhenDisabled",
		},
	} satisfies Record<string, Idiom>),
);

const code = computed(() => {
	const fw = framework.value;
	const idiom = IDIOMS.get(fw);
	if (!idiom) {
		return markup();
	}
	const isAngular = fw === "angular";
	const isColumn = orientation.value === "vertical";
	const call = fw === "solid" || isAngular ? "()" : "";
	const nameProp = isAngular || fw !== "vue" ? "ariaLabelledby" : "aria-labelledby";
	const name = hasVisibleName.value ? `${nameProp}="tools-name"` : `label="${label.value}"`;
	const direction = isColumn ? ' orientation="vertical"' : "";
	const button = (text: string, run: string, flag: string) => {
		const props = `variant="outline" ${idiom.expression("disabled", `!${flag}${call}`)} ${idiom.focusable}${idiom.press(run)}`;
		return isAngular
			? `  <button appButton ${props}>${text}</button>`
			: `  <Button ${props}>${text}</Button>`;
	};
	const group = (options: string, value: string, set: string, text: string, flag = "") => {
		const props = `${idiom.expression("options", options)} ${idiom.bind(value, set)} label="${text}"${flag}${direction}`;
		return isAngular ? `  <div appToggleGroup ${props}></div>` : `  <ToggleGroup ${props} />`;
	};
	return [
		...(hasVisibleName.value ? [`<h2 id="tools-name">${label.value}</h2>`] : []),
		isAngular ? `<div appToolbar ${name}${direction}>` : `<Toolbar ${name}${direction}>`,
		button("Undo", "undo", "canUndo"),
		button("Redo", "redo", "canRedo"),
		isAngular ? "  <div appToolbarSeparator></div>" : "  <ToolbarSeparator />",
		group(
			"styles",
			"marks",
			"setMarks",
			"Text style",
			isAngular ? ' [multiple]="true"' : " multiple",
		),
		group("alignments", "alignment", "setAlignment", "Alignment"),
		isAngular ? "</div>" : "</Toolbar>",
	].join("\n");
});
</script>

<template>
	<div class="toolbar-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Label" size="sm">
				<UInput v-model="label" class="w-full" />
			</UFormField>
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Named by a heading" size="sm">
				<USwitch v-model="hasVisibleName" />
			</UFormField>
		</div>

		<div class="grid gap-4 p-6">
			<p v-if="hasVisibleName" id="toolbar-playground-name" class="font-medium">{{ label }}</p>
			<Toolbar
				:label="label"
				:aria-labelledby="hasVisibleName ? 'toolbar-playground-name' : undefined"
				:orientation="orientation"
			>
				<!-- They stay focusable, so people who hold Undo stay on it once there's nothing left to undo. -->
				<Button
					variant="outline"
					:disabled="shown === 0"
					focusable-when-disabled
					@click="shown -= 1"
					>Undo</Button
				>
				<Button
					variant="outline"
					:disabled="shown === versions.length - 1"
					focusable-when-disabled
					@click="shown += 1"
					>Redo</Button
				>
				<ToolbarSeparator />
				<ToggleGroup
					v-model="marks"
					:options="styles"
					label="Text style"
					multiple
					:orientation="orientation"
				/>
				<ToolbarSeparator />
				<ToggleGroup
					v-model="alignment"
					:options="alignments"
					label="Alignment"
					:orientation="orientation"
				/>
			</Toolbar>
			<p
				class="toolbar-playground-text rounded-md border border-muted p-4"
				:data-marks="look.marks.join(' ')"
				:data-alignment="look.alignment"
			>
				The tools change how this line looks.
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
.toolbar-playground {
	color-scheme: light;
}
.dark .toolbar-playground {
	color-scheme: dark;
}
</style>

<style scoped>
.toolbar-playground-text[data-marks~="bold"] {
	font-weight: 700;
}
.toolbar-playground-text[data-marks~="italic"] {
	font-style: italic;
}
.toolbar-playground-text[data-alignment="center"] {
	text-align: center;
}
.toolbar-playground-text[data-alignment="right"] {
	text-align: right;
}
</style>
