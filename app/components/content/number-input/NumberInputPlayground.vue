<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";
import type { NumberInputProps } from "~/reference/number-input/NumberInput.vue";

import { german, persian } from "./labels";

import "~/reference/button/tokens.css";

/**
 * Pick the Number Input's options, then use the reference one, and see its code, in the framework
 * picked in the Framework select.
 *
 * ```md
 * ::number-input-playground
 * ::
 * ```
 */
type Size = NonNullable<NumberInputProps["size"]>;

const size = ref<Size>("md");
const step = ref(1);
const decimals = ref(0);
const limits = ref("none");
const unit = ref("none");
const state = ref("none");
const language = ref("en-US");
const buttons = ref("shown");
const groups = ref("1,234");

const sizes: Array<Size> = ["xs", "sm", "md", "lg", "xl"];
const steps = [1, 5, 0.5, 0.01];
const places = [0, 2];
const ranges = [
	{ value: "none", label: "none" },
	{ value: "zero", label: "from 0" },
	{ value: "both", label: "from 0 to 100" },
];
const units = ["none", "$", "kg", "%"];
const states = ["none", "required", "readonly", "disabled"];
const languages = [
	{ value: "en-US", label: "American English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];
// The words are in the number's language, and so is its label.
const texts = new Map([
	["de-DE", { label: "Menge", dir: "ltr", labels: german }],
	["fa-IR", { label: "مقدار", dir: "rtl", labels: persian }],
]);
const text = computed(
	() => texts.get(language.value) ?? { label: "Amount", dir: "ltr", labels: undefined },
);
const min = computed(() => (limits.value === "none" ? undefined : 0));
const max = computed(() => (limits.value === "both" ? 100 : undefined));

const hasSteppers = computed(() => buttons.value === "shown");
const hasGroups = computed(() => groups.value === "1,234");

const amount = ref<number | null>(null);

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
	const attributes = [
		'data-slot="control" id="amount" type="number" name="amount"',
		min.value !== undefined && `min="${min.value}"`,
		max.value !== undefined && `max="${max.value}"`,
		`step="${step.value}"`,
		state.value !== "none" && state.value,
		'autocomplete="off" aria-describedby="amount-message"',
	]
		.filter(Boolean)
		.join(" ");
	// What the page's own script reads, since a native field has no attribute for it.
	const options = [
		decimals.value > 0 && ` data-decimals="${decimals.value}"`,
		!hasGroups.value && ' data-grouping="false"',
		!hasSteppers.value && ' data-steppers="false"',
	]
		.filter(Boolean)
		.join("");
	const unitPart = (slot: string) =>
		`    <span data-slot="${slot}" aria-hidden="true">${unit.value}</span>`;
	return [
		`<label for="amount">${text.value.label}</label>`,
		`<div class="number-input" data-size="${size.value}"${options}>`,
		'  <div data-slot="field">',
		...(unit.value === "$" ? [unitPart("leading")] : []),
		`    <input ${attributes}>`,
		...(unit.value === "kg" || unit.value === "%" ? [unitPart("trailing")] : []),
		"  </div>",
		`  <p data-slot="message" id="amount-message" lang="${language.value}"></p>`,
		"</div>",
	].join("\n");
});

// The Number Input with only the props that differ from the defaults, the way you'd write them in
// each framework.
const code = computed(() => {
	const isLocalized = text.value.labels !== undefined;
	const plain = [
		' id="amount" name="amount"',
		language.value !== "en-US" && ` locale="${language.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
		state.value !== "none" && ` ${state.value}`,
	]
		.filter(Boolean)
		.join("");
	const bound = Object.entries({
		min: min.value,
		max: max.value,
		step: step.value === 1 ? undefined : step.value,
		decimals: decimals.value || undefined,
		steppers: hasSteppers.value ? undefined : false,
		grouping: hasGroups.value ? undefined : false,
		labels: isLocalized ? "labels" : undefined,
	}).filter(([, value]) => value !== undefined);
	const braces = plain + bound.map(([name, value]) => ` ${name}={${value}}`).join("");
	const vue = plain + bound.map(([name, value]) => ` :${name}="${value}"`).join("");
	const angular = plain + bound.map(([name, value]) => ` [${name}]="${value}"`).join("");

	const slot = unit.value === "$" ? "leading" : "trailing";
	const hasUnit = unit.value !== "none";
	const prop = hasUnit ? ` ${slot}="${unit.value}"` : "";
	/** An element with the unit in it, in the framework's own way of filling a slot. */
	const wrap = (open: string, name: string, inside: string) =>
		hasUnit ? `${open}>\n  ${inside}\n</${name}>` : `${open} />`;
	const frameworks = new Map<string, string>(
		Object.entries({
			react: `<NumberInput${braces}${prop} value={amount} onValueChange={setAmount} />`,
			vue: wrap(
				`<NumberInput${vue} v-model="amount"`,
				"NumberInput",
				`<template #${slot}>${unit.value}</template>`,
			),
			svelte: wrap(
				`<NumberInput${braces} bind:value={amount}`,
				"NumberInput",
				`{#snippet ${slot}()}${unit.value}{/snippet}`,
			),
			angular: `<div appNumberInput${angular} [(value)]="amount">${hasUnit ? `\n  <span ${slot}>${unit.value}</span>\n` : ""}</div>`,
			solid: `<NumberInput${braces}${prop} value={amount()} onValueChange={setAmount} />`,
			astro: wrap(
				`<NumberInput${braces}`,
				"NumberInput",
				`<Fragment slot="${slot}">${unit.value}</Fragment>`,
			),
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div
		class="number-input-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Limits" size="sm">
				<USelect v-model="limits" :items="ranges" class="w-full" />
			</UFormField>
			<UFormField label="Step" size="sm">
				<USelect v-model="step" :items="steps" class="w-full" />
			</UFormField>
			<UFormField label="Decimals shown" size="sm">
				<USelect v-model="decimals" :items="places" class="w-full" />
			</UFormField>
			<UFormField label="Unit" size="sm">
				<USelect v-model="unit" :items="units" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="language" :items="languages" class="w-full" />
			</UFormField>
			<UFormField label="State" size="sm">
				<USelect v-model="state" :items="states" class="w-full" />
			</UFormField>
			<UFormField label="Buttons" size="sm">
				<USelect v-model="buttons" :items="['shown', 'hidden']" class="w-full" />
			</UFormField>
			<UFormField label="Thousands" size="sm">
				<USelect v-model="groups" :items="['1,234', '1234']" class="w-full" />
			</UFormField>
		</div>

		<div class="p-6 text-sm" :dir="text.dir">
			<div class="max-w-xs">
				<Field id="playground" :label="text.label" :size="size">
					<NumberInput
						id="playground"
						v-model="amount"
						name="amount"
						:min="min"
						:max="max"
						:step="step"
						:decimals="decimals"
						:grouping="hasGroups"
						:steppers="hasSteppers"
						:locale="language"
						:labels="text.labels"
						:required="state === 'required'"
						:readonly="state === 'readonly'"
						:disabled="state === 'disabled'"
					>
						<template v-if="unit === '$'" #leading>{{ unit }}</template>
						<template v-if="unit === 'kg' || unit === '%'" #trailing>{{ unit }}</template>
					</NumberInput>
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
.number-input-playground {
	color-scheme: light;
}
.dark .number-input-playground {
	color-scheme: dark;
}
</style>
