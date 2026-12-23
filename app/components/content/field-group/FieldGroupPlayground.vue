<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import type { FieldGroupProps } from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";
import Select from "~/reference/select/Select.vue";

import "~/reference/button/tokens.css";

/**
 * Pick the props, and see the reference FieldGroup and its code, in the framework picked in
 * the Framework select. It's a currency, an amount and Convert, named "Convert money".
 *
 * ```md
 * ::field-group-playground
 * ::
 * ```
 */
const orientation = ref<NonNullable<FieldGroupProps["orientation"]>>("horizontal");
const orientations = ["horizontal", "vertical", "responsive"];
const block = ref(false);
const named = ref(true);

const currencies = [
	{ value: "eur", label: "EUR" },
	{ value: "usd", label: "USD" },
	{ value: "gbp", label: "GBP" },
];
const CURRENCY = "Currency to convert from";
const AMOUNT = "Amount to convert";

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

interface FrameworkCode {
	/** Its code's language, named the way the page's own examples name it. */
	language: string;
	/** The three controls, the way you'd write them in the framework. */
	controls: Array<string>;
}

const components = (language: string, options: string, mode = "inputmode"): FrameworkCode => ({
	language,
	controls: [
		`<Select aria-label="${CURRENCY}" ${options} />`,
		`<Input aria-label="${AMOUNT}" ${mode}="decimal" />`,
		'<Button color="primary">Convert</Button>',
	],
});
const REACT = components("tsx", "options={currencies}", "inputMode");
const FRAMEWORKS = new Map<string, FrameworkCode>(
	Object.entries({
		react: REACT,
		vue: components("vue", ':options="currencies"'),
		svelte: components("svelte", "options={currencies}"),
		angular: {
			language: "angular-html",
			controls: [
				`<div appSelect [options]="currencies"><select aria-label="${CURRENCY}"></select></div>`,
				`<div appInput><input aria-label="${AMOUNT}" inputmode="decimal" /></div>`,
				'<button appButton color="primary">Convert</button>',
			],
		},
		solid: components("tsx", "options={currencies}"),
		astro: components("astro", "options={currencies}"),
		vanilla: {
			language: "html",
			controls: [
				'<div class="select" data-size="md" data-state="closed" data-native>…</div>',
				'<div class="input" data-size="md">',
				`  <input data-slot="control" type="text" aria-label="${AMOUNT}" inputmode="decimal" />`,
				"</div>",
				'<button class="button" type="button" data-variant="solid" data-color="primary" data-size="md">',
				'  <span data-slot="label">Convert</span>',
				"</button>",
			],
		},
	}),
);

const language = computed(() => (FRAMEWORKS.get(framework.value) ?? REACT).language);

// The markup from the DOM contract, which is what Vanilla writes out.
const markup = () =>
	[
		'<div class="field-group"',
		...(named.value ? ['role="group" aria-label="Convert money"'] : []),
		`data-orientation="${orientation.value}"`,
		...(block.value ? ['data-block=""'] : []),
	].join(" ");

// The FieldGroup with only the props that differ from the defaults, the way you'd write it.
const tag = (angular: boolean) =>
	[
		angular ? "<div appFieldGroup" : "<FieldGroup",
		...(named.value ? ['label="Convert money"'] : []),
		...(orientation.value === "horizontal" ? [] : [`orientation="${orientation.value}"`]),
		...(block.value ? [angular ? '[block]="true"' : "block"] : []),
	].join(" ");

const code = computed(() => {
	const { controls } = FRAMEWORKS.get(framework.value) ?? REACT;
	const element = framework.value === "angular" || framework.value === "vanilla";
	return [
		`${framework.value === "vanilla" ? markup() : tag(element)}>`,
		...controls.map((line) => `  ${line}`),
		element ? "</div>" : "</FieldGroup>",
	].join("\n");
});
</script>

<template>
	<div class="field-group-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Block" size="sm">
				<USwitch v-model="block" />
			</UFormField>
			<UFormField label="Label" size="sm">
				<USwitch v-model="named" />
			</UFormField>
		</div>

		<div class="flex min-h-40 items-center justify-center p-6">
			<FieldGroup
				:label="named ? 'Convert money' : undefined"
				:orientation="orientation"
				:block="block"
			>
				<Select :aria-label="CURRENCY" :options="currencies" model-value="eur" />
				<Input :aria-label="AMOUNT" inputmode="decimal" model-value="100" />
				<Button color="primary">Convert</Button>
			</FieldGroup>
		</div>

		<ProsePre
			:code="code"
			:language="language"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.field-group-playground {
	color-scheme: light;
}
.dark .field-group-playground {
	color-scheme: dark;
}
/* The docs' page color, which is what's behind the group here. */
.field-group-playground .field-group {
	--field-group--focus-band: var(--ui-bg);
}
</style>
