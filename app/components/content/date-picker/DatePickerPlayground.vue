<script setup lang="ts">
import type { DateRange } from "~/reference/calendar/Calendar.vue";
import DatePicker from "~/reference/date-picker/DatePicker.vue";
import type { DatePickerProps } from "~/reference/date-picker/DatePicker.vue";
import Field from "~/reference/field/Field.vue";

import { german, persian } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the Date Picker's options, then use the reference one, and see its code, in the framework
 * picked in the Framework select. It's the one on the page that goes by the reader's own today.
 *
 * ```md
 * ::date-picker-playground
 * ::
 * ```
 */
type Size = NonNullable<DatePickerProps["size"]>;
type Caption = NonNullable<DatePickerProps["caption"]>;

const size = ref<Size>("md");
const kind = ref("date");
const months = ref<1 | 2>(1);
const caption = ref<Caption>("text");
const state = ref("none");
const language = ref("en-US");

const sizes: Array<Size> = ["xs", "sm", "md", "lg", "xl"];
const kinds = ["date", "range"];
const captions: Array<Caption> = ["text", "select"];
const counts: Array<1 | 2> = [1, 2];
const states = ["none", "required", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "American English" },
	{ value: "en-GB", label: "British English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];
// The words are in the date's language, and so is its label.
const texts = new Map([
	["de-DE", { label: "Liefertermin", dir: "ltr", labels: german }],
	["fa-IR", { label: "تاریخ تحویل", dir: "rtl", labels: persian }],
]);
const text = computed(
	() => texts.get(language.value) ?? { label: "Delivery date", dir: "ltr", labels: undefined },
);

const isRange = computed(() => kind.value === "range");
const date = ref<string | DateRange>("");
watch(isRange, (range) => (date.value = range ? { start: "", end: "" } : ""));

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

// The native fields the server sends, which the script takes over.
const vanilla = computed(() => {
	const flags = state.value === "none" ? "" : ` ${state.value}`;
	const input = (id: string) =>
		`    <input data-slot="control" id="${id}" type="date" name="delivery"${flags} aria-describedby="delivery-message">`;
	const root = isRange.value
		? `class="date-picker" role="group" aria-labelledby="delivery-label" data-size="${size.value}" data-range=""`
		: `class="date-picker" data-size="${size.value}"`;
	const words = text.value.labels ?? { start: "Start date", end: "End date" };
	const fields = isRange.value
		? [
				`    <label data-slot="name" for="delivery">${words.start}</label>`,
				input("delivery"),
				'    <span data-slot="separator" aria-hidden="true">–</span>',
				`    <label data-slot="name" for="delivery-end">${words.end}</label>`,
				input("delivery-end"),
			]
		: [input("delivery")];
	return [
		`<label id="delivery-label" for="delivery">${text.value.label}</label>`,
		`<div ${root}>`,
		'  <div data-slot="field">',
		...fields,
		"  </div>",
		`  <p data-slot="message" id="delivery-message" lang="${language.value}"></p>`,
		"</div>",
	].join("\n");
});

// The Date Picker with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const localized = text.value.labels !== undefined;
	const props = [
		' id="delivery" name="delivery"',
		isRange.value && ' range aria-labelledby="delivery-label"',
		language.value !== "en-US" && ` locale="${language.value}"`,
		caption.value !== "text" && ` caption="${caption.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
		state.value !== "none" && ` ${state.value}`,
	]
		.filter(Boolean)
		.join("");
	const braces = (localized ? " labels={labels}" : "") + (months.value === 2 ? " months={2}" : "");
	const vue = (localized ? ' :labels="labels"' : "") + (months.value === 2 ? ' :months="2"' : "");
	const angular =
		(localized ? ' [labels]="labels"' : "") + (months.value === 2 ? ' [months]="2"' : "");
	const frameworks = new Map<string, string>(
		Object.entries({
			react: `<DatePicker${props}${braces} value={date} onValueChange={setDate} />`,
			vue: `<DatePicker${props}${vue} v-model="date" />`,
			svelte: `<DatePicker${props}${braces} bind:value={date} />`,
			angular: `<div appDatePicker${props}${angular} [(value)]="date"></div>`,
			solid: `<DatePicker${props}${braces} value={date()} onValueChange={setDate} />`,
			astro: `<DatePicker${props}${braces} />`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="date-picker-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Value" size="sm">
				<USelect v-model="kind" :items="kinds" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Months" size="sm">
				<USelect v-model="months" :items="counts" class="w-full" />
			</UFormField>
			<UFormField label="Caption" size="sm">
				<USelect v-model="caption" :items="captions" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="language" :items="languages" class="w-full" />
			</UFormField>
			<UFormField label="State" size="sm">
				<USelect v-model="state" :items="states" class="w-full" />
			</UFormField>
		</div>

		<div class="p-6 text-sm" :dir="text.dir">
			<div class="max-w-md">
				<Field id="playground" :label="text.label" :size="size">
					<DatePicker
						id="playground"
						:key="kind"
						v-model="date"
						name="delivery"
						:aria-labelledby="isRange ? 'playground-label' : undefined"
						:range="isRange"
						:months="months"
						:caption="caption"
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
.date-picker-playground {
	color-scheme: light;
}
.dark .date-picker-playground {
	color-scheme: dark;
}
</style>
