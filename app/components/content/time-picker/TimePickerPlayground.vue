<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import TimePicker from "~/reference/time-picker/TimePicker.vue";
import type { TimePickerProps } from "~/reference/time-picker/TimePicker.vue";

import { german, persian } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the Time Picker's options, then use the reference one, and see its code, in the framework
 * picked in the Framework select.
 *
 * ```md
 * ::time-picker-playground
 * ::
 * ```
 */
type Size = NonNullable<TimePickerProps["size"]>;

const size = ref<Size>("md");
const interval = ref(30);
const hours = ref("any");
const taken = ref("none");
const state = ref("none");
const language = ref("en-US");

const sizes: Array<Size> = ["xs", "sm", "md", "lg", "xl"];
const intervals = [15, 30, 60];
const limits = [
	{ value: "any", label: "Any", min: undefined, max: undefined },
	{ value: "day", label: "9 to 5", min: "09:00", max: "17:00" },
	{ value: "night", label: "10 PM to 6 AM", min: "22:00", max: "06:00" },
];
const takens = [
	{ value: "none", label: "None" },
	{ value: "some", label: "10 to 11 AM and PM" },
];
const states = ["none", "required", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "American English" },
	{ value: "en-GB", label: "British English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];
// The words are in the time's language, and so are its label and its reasons.
const english = { label: "Meeting time", dir: "ltr", reason: "Fully booked", labels: undefined };
const texts = new Map([
	["de-DE", { label: "Uhrzeit", dir: "ltr", reason: "Ausgebucht", labels: german }],
	["fa-IR", { label: "ساعت جلسه", dir: "rtl", reason: "تکمیل ظرفیت", labels: persian }],
]);
const text = computed(() => texts.get(language.value) ?? english);
const limit = computed(() => limits.find(({ value }) => value === hours.value));
const unavailable = computed(() =>
	taken.value === "none"
		? undefined
		: [
				{ start: "10:00", end: "11:00", reason: text.value.reason },
				{ start: "22:00", end: "23:00", reason: text.value.reason },
			],
);
const time = ref("");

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

const limitProps = computed(() =>
	limit.value?.min ? ` min="${limit.value?.min}" max="${limit.value?.max}"` : "",
);

// The native field the server sends, which the script takes over.
const vanilla = computed(() => {
	const flag = state.value === "none" ? "" : ` ${state.value}`;
	return [
		`<label for="meeting">${text.value.label}</label>`,
		`<div class="time-picker" data-size="${size.value}">`,
		'  <div data-slot="field" data-state="closed">',
		`    <input data-slot="control" id="meeting" type="time" name="meeting"${limitProps.value}${flag} autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="meeting-message">`,
		"  </div>",
		`  <p data-slot="message" id="meeting-message" lang="${language.value}"></p>`,
		"</div>",
	].join("\n");
});

// The Time Picker with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const props = [
		' id="meeting" name="meeting"',
		limitProps.value,
		language.value !== "en-US" && ` locale="${language.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
		state.value !== "none" && ` ${state.value}`,
	]
		.filter(Boolean)
		.join("");
	const bound = [
		interval.value !== 30 && ["interval", String(interval.value)],
		unavailable.value && ["unavailable", "taken"],
		text.value.labels && ["labels", "labels"],
	].filter((pair) => Array.isArray(pair));
	const braces = bound.map(([name, value]) => ` ${name}={${value}}`).join("");
	const vue = bound.map(([name, value]) => ` :${name}="${value}"`).join("");
	const angular = bound.map(([name, value]) => ` [${name}]="${value}"`).join("");
	const frameworks = new Map<string, string>(
		Object.entries({
			react: `<TimePicker${props}${braces} value={time} onValueChange={setTime} />`,
			vue: `<TimePicker${props}${vue} v-model="time" />`,
			svelte: `<TimePicker${props}${braces} bind:value={time} />`,
			angular: `<div appTimePicker${props}${angular} [(value)]="time"></div>`,
			solid: `<TimePicker${props}${braces} value={time()} onValueChange={setTime} />`,
			astro: `<TimePicker${props}${braces} />`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="time-picker-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Limits" size="sm">
				<USelect v-model="hours" :items="limits" class="w-full" />
			</UFormField>
			<UFormField label="Taken times" size="sm">
				<USelect v-model="taken" :items="takens" class="w-full" />
			</UFormField>
			<UFormField label="Minutes between times" size="sm">
				<USelect v-model="interval" :items="intervals" class="w-full" />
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
					<TimePicker
						id="playground"
						v-model="time"
						name="meeting"
						:min="limit?.min"
						:max="limit?.max"
						:unavailable="unavailable"
						:interval="interval"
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
.time-picker-playground {
	color-scheme: light;
}
.dark .time-picker-playground {
	color-scheme: dark;
}
</style>
