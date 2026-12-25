<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem, FileUploadProps } from "~/reference/file-upload/FileUpload.vue";

import { german, persian } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the File Upload's options, then use the reference one in a form, and see its code, in the
 * framework picked in the Framework select. The form says what it would send, and sends nothing.
 *
 * ```md
 * ::file-upload-playground
 * ::
 * ```
 */
type Size = NonNullable<FileUploadProps["size"]>;

const count = ref("many");
const accept = ref("any");
const maxSize = ref(0);
const maxFiles = ref(0);
const capture = ref("none");
const size = ref<Size>("md");
const state = ref("none");
const language = ref("en-US");

const counts = [
	{ value: "one", label: "One file" },
	{ value: "many", label: "Many files" },
];
const accepts = ["any", ".pdf", "image/*", ".pdf,image/*"];
const maxSizes = [
	{ value: 0, label: "any" },
	{ value: 100_000, label: "100 kB" },
	{ value: 5_000_000, label: "5 MB" },
];
const maxCounts = [
	{ value: 0, label: "any" },
	{ value: 2, label: "2" },
	{ value: 5, label: "5" },
];
const captures = ["none", "user", "environment"];
const sizes: Array<Size> = ["xs", "sm", "md", "lg", "xl"];
const states = ["none", "required", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "American English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];

const isMultiple = computed(() => count.value === "many");
// The words are in the page's language, and so is the label. The button's go by how many files it takes.
const text = computed(() => {
	if (language.value === "de-DE") {
		const labels = isMultiple.value ? german : { ...german, choose: "Datei auswählen" };
		return { label: "Belege", dir: "ltr", labels };
	}
	if (language.value === "fa-IR") {
		const labels = isMultiple.value ? persian : { ...persian, choose: "انتخاب فایل" };
		return { label: "رسیدها", dir: "rtl", labels };
	}
	return { label: "Receipts", dir: "ltr", labels: undefined };
});

const files = ref<Array<FileUploadItem>>([]);
// One that takes one file can't start with three.
watch(isMultiple, () => (files.value = files.value.slice(0, 1)));

const sent = ref<string>();
watch([files, state], () => (sent.value = undefined));
function onSubmit(event: Event) {
	const entries = new FormData(event.target as HTMLFormElement).getAll("receipts");
	const names = entries.map((entry) => (typeof entry === "string" ? entry : entry.name));
	// With no file chosen, a form sends one with no name.
	sent.value = names.filter(Boolean).join(", ") || "no files";
}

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

// The native field the server sends, which the script takes over.
const vanilla = computed(() => {
	const flags = [
		accept.value !== "any" && ` accept="${accept.value}"`,
		isMultiple.value && " multiple",
		capture.value !== "none" && ` capture="${capture.value}"`,
		state.value === "required" && " required",
		(state.value === "disabled" || state.value === "readonly") && " disabled",
	]
		.filter(Boolean)
		.join("");
	const readonly = state.value === "readonly" ? ' data-readonly=""' : "";
	return [
		`<label for="receipts">${text.value.label}</label>`,
		`<div class="file-upload" data-size="${size.value}"${readonly}>`,
		`  <input id="receipts" data-slot="control" type="file" name="receipts"${flags}>`,
		'  <div id="receipts-message" data-slot="message"></div>',
		"</div>",
	].join("\n");
});

// The File Upload with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const props = [
		' id="receipts" name="receipts"',
		isMultiple.value && " multiple",
		accept.value !== "any" && ` accept="${accept.value}"`,
		capture.value !== "none" && ` capture="${capture.value}"`,
		language.value !== "en-US" && ` locale="${language.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
		state.value !== "none" && ` ${state.value}`,
	]
		.filter(Boolean)
		.join("");
	const bound = [
		["maxSize", maxSize.value],
		["maxFiles", isMultiple.value && maxFiles.value],
		["labels", text.value.labels && "labels"],
	].filter(([, value]) => value);
	const braces = bound.map(([name, value]) => ` ${name}={${value}}`).join("");
	const vue = bound
		.map(
			([name, value]) =>
				` :${String(name).replace(/[SF]/, (letter) => `-${letter.toLowerCase()}`)}="${value}"`,
		)
		.join("");
	const angular = bound.map(([name, value]) => ` [${name}]="${value}"`).join("");
	const frameworks = new Map<string, string>(
		Object.entries({
			react: `<FileUpload${props}${braces} files={files} onFilesChange={setFiles} />`,
			vue: `<FileUpload${props}${vue} v-model:files="files" />`,
			svelte: `<FileUpload${props}${braces} bind:files={files} />`,
			angular: `<div appFileUpload${props}${angular} [(files)]="files"></div>`,
			solid: `<FileUpload${props}${braces} files={files()} onFilesChange={setFiles} />`,
			astro: `<FileUpload${props}${braces} />`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="file-upload-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Files" size="sm">
				<USelect v-model="count" :items="counts" class="w-full" />
			</UFormField>
			<UFormField label="Types" size="sm">
				<USelect v-model="accept" :items="accepts" class="w-full" />
			</UFormField>
			<UFormField label="Largest file" size="sm">
				<USelect v-model="maxSize" :items="maxSizes" class="w-full" />
			</UFormField>
			<UFormField label="Most files" size="sm">
				<USelect v-model="maxFiles" :items="maxCounts" :disabled="!isMultiple" class="w-full" />
			</UFormField>
			<UFormField label="Camera" size="sm">
				<USelect v-model="capture" :items="captures" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="language" :items="languages" class="w-full" />
			</UFormField>
			<UFormField label="State" size="sm">
				<USelect v-model="state" :items="states" class="w-full" />
			</UFormField>
		</div>

		<form class="flex flex-col items-start gap-4 p-6 text-sm" @submit.prevent="onSubmit">
			<div class="w-full max-w-md" :dir="text.dir" :lang="language">
				<Field id="playground" :label="text.label" :size="size">
					<FileUpload
						id="playground"
						v-model:files="files"
						name="receipts"
						:multiple="isMultiple"
						:accept="accept === 'any' ? undefined : accept"
						:max-size="maxSize || undefined"
						:max-files="(isMultiple && maxFiles) || undefined"
						:capture="capture === 'user' || capture === 'environment' ? capture : undefined"
						:locale="language"
						:labels="text.labels"
						:required="state === 'required'"
						:readonly="state === 'readonly'"
						:disabled="state === 'disabled'"
					/>
				</Field>
			</div>
			<Button type="submit" size="sm">Send</Button>
			<p role="status">
				<template v-if="sent">The form would send: <code>{{ sent }}</code></template>
			</p>
		</form>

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
.file-upload-playground {
	color-scheme: light;
}
.dark .file-upload-playground {
	color-scheme: dark;
}
</style>
