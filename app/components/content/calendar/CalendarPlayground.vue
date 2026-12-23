<script setup lang="ts">
import Calendar from "~/reference/calendar/Calendar.vue";
import type { CalendarProps } from "~/reference/calendar/Calendar.vue";

import { arabic, german, persian } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the Calendar's options, then use the reference one, and see its code, in the framework
 * picked in the Framework select. It's the one Calendar on the page that marks the reader's own
 * today, so it opens on their month.
 *
 * ```md
 * ::calendar-playground
 * ::
 * ```
 */
type Size = NonNullable<CalendarProps["size"]>;
type Caption = NonNullable<CalendarProps["caption"]>;

const size = ref<Size>("md");
const caption = ref<Caption>("text");
const months = ref<1 | 2>(1);
const state = ref("none");
const language = ref("en-US");

const sizes: Array<Size> = ["sm", "md", "lg"];
const captions: Array<Caption> = ["text", "select"];
const counts: Array<1 | 2> = [1, 2];
const states = ["none", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "English" },
	{ value: "de-DE", label: "German" },
	{ value: "ar-EG", label: "Arabic" },
	{ value: "fa-IR", label: "Persian" },
];
// A Calendar's words are in its language, and so is its name.
const texts = new Map([
	[
		"en-US",
		{ label: "Delivery date", dir: "ltr", labels: undefined, closed: "No deliveries on Sundays" },
	],
	[
		"de-DE",
		{ label: "Liefertermin", dir: "ltr", labels: german, closed: "Sonntags keine Lieferung" },
	],
	["ar-EG", { label: "تاريخ التسليم", dir: "rtl", labels: arabic, closed: "لا توصيل يوم الأحد" }],
	["fa-IR", { label: "تاریخ تحویل", dir: "rtl", labels: persian, closed: "یکشنبه‌ها تحویل نداریم" }],
]);
const text = computed(() => texts.get(language.value));

const date = ref("");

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

// The DOM contract's root, which holds every option the markup shows.
const vanilla = computed(() => {
	const root = [
		`class="calendar" role="group" lang="${language.value}" aria-label="${text.value?.label}"`,
		text.value?.dir === "rtl" && ' dir="rtl"',
		state.value === "disabled" && ' aria-disabled="true"',
		` data-size="${size.value}"`,
	]
		.filter(Boolean)
		.join("");
	return [
		`<div ${root}>`,
		'  <div data-slot="header">…</div>',
		'  <div data-slot="months">',
		...Array.from({ length: months.value }, () => '    <div data-slot="month">…</div>'),
		"  </div>",
		'  <div data-slot="message" aria-hidden="true"></div>',
		"</div>",
	].join("\n");
});

// The Calendar with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const localized = language.value !== "en-US";
	const props = [
		` label="${text.value?.label}"`,
		localized && ` locale="${language.value}"`,
		text.value?.dir === "rtl" && ' dir="rtl"',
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
			react: `<Calendar${props}${braces} unavailable={closed} value={date} onValueChange={setDate} />`,
			vue: `<Calendar${props}${vue} :unavailable="closed" v-model="date" />`,
			svelte: `<Calendar${props}${braces} unavailable={closed} bind:value={date} />`,
			angular: `<div appCalendar${props}${angular} [unavailable]="closed" [(value)]="date"></div>`,
			solid: `<Calendar${props}${braces} unavailable={closed} value={date()} onValueChange={setDate} />`,
			astro: `<Calendar${props.replace(" readonly", "")}${braces} unavailable={closed} month="2026-12-01" readonly />`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="calendar-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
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

		<div class="p-6">
			<Calendar
				v-model="date"
				:label="text?.label"
				:dir="text?.dir"
				:labels="text?.labels"
				:locale="language"
				:size="size"
				:months="months"
				:caption="caption"
				:readonly="state === 'readonly'"
				:disabled="state === 'disabled'"
				:unavailable="[{ weekdays: [7], reason: text?.closed ?? '' }]"
			/>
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
.calendar-playground {
	color-scheme: light;
}
.dark .calendar-playground {
	color-scheme: dark;
}
</style>
