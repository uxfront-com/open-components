<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";
import type { TabsProps } from "~/reference/tabs/Tabs.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size, an orientation and when tabs open, then use the reference Tabs, and see its
 * code, in the framework picked in the Framework select.
 *
 * ```md
 * ::tabs-playground
 * ::
 * ```
 */
type Size = NonNullable<TabsProps["size"]>;
type Orientation = NonNullable<TabsProps["orientation"]>;
type Activation = NonNullable<TabsProps["activation"]>;

const size = ref<Size>("md");
const orientation = ref<Orientation>("horizontal");
const activation = ref<Activation>("automatic");

const sizes: Array<Size> = ["sm", "md", "lg"];
const orientations: Array<Orientation> = ["horizontal", "vertical"];
const activations: Array<Activation> = ["automatic", "manual"];

const tabs = [
	{ value: "profile", label: "Profile" },
	{ value: "billing", label: "Billing" },
	{ value: "security", label: "Security" },
];
const text = new Map([
	["profile", "Your name, your photo and what people see about you."],
	["billing", "Your plan, your card and your invoices."],
	["security", "Your password and the devices you're signed in on."],
]);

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

// The DOM contract, before the script runs, with the first tab open.
const vanilla = computed(() => {
	const vertical = orientation.value === "vertical" ? ' aria-orientation="vertical"' : "";
	return [
		`<div class="tabs" data-orientation="${orientation.value}" data-activation="${activation.value}" data-size="${size.value}">`,
		`  <div data-slot="list" role="tablist" aria-label="Account"${vertical}>`,
		...tabs.map(
			({ value, label }, index) =>
				`    <a data-slot="tab" role="tab" id="account-tab-${value}" href="#account-${value}" aria-controls="account-${value}" aria-selected="${index === 0}" tabindex="0">${label}</a>`,
		),
		"  </div>",
		'  <div data-slot="panels">',
		...tabs.flatMap(({ value }, index) => [
			`    <div data-slot="item" data-state="${index === 0 ? "open" : "closed"}">`,
			`      <div data-slot="panel" role="tabpanel" id="account-${value}" aria-labelledby="account-tab-${value}" tabindex="0">…</div>`,
			"    </div>",
		]),
		"  </div>",
		"</div>",
	].join("\n");
});

// The Tabs with only the props that differ from the defaults, the way you'd write them in each
// framework.
const code = computed(() => {
	const props = [
		orientation.value !== "horizontal" && ` orientation="${orientation.value}"`,
		activation.value !== "automatic" && ` activation="${activation.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
	]
		.filter(Boolean)
		.join("");
	const start = '<Tabs id="account" label="Account"';
	const jsx = `${start} tabs={tabs}${props} panel={({ tab }) => <AccountPanel name={tab.value} />} />`;
	const frameworks = new Map<string, string>(
		Object.entries({
			react: jsx,
			solid: jsx,
			vue: `${start} :tabs="tabs"${props}>\n  <template #panel="{ tab }"><AccountPanel :name="tab.value" /></template>\n</Tabs>`,
			svelte: `${start} {tabs}${props}>\n  {#snippet panel({ tab })}<AccountPanel name={tab.value} />{/snippet}\n</Tabs>`,
			angular: `<div appTabs id="account" label="Account" [tabs]="tabs"${props}>\n  <ng-template #panel let-tab="tab"><app-account-panel [name]="tab.value" /></ng-template>\n</div>`,
			astro: `${start} tabs={tabs}${props}>\n  <fragment slot="panel">{({ tab }) => <AccountPanel name={tab.value} />}</fragment>\n</Tabs>`,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="tabs-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Activation" size="sm">
				<USelect v-model="activation" :items="activations" class="w-full" />
			</UFormField>
		</div>

		<div class="min-h-48 p-6 text-sm">
			<Tabs
				id="account"
				label="Account"
				:tabs="tabs"
				:size="size"
				:orientation="orientation"
				:activation="activation"
			>
				<template #panel="{ tab }">
					<p>{{ text.get(tab.value) }}</p>
				</template>
			</Tabs>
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
.tabs-playground {
	color-scheme: light;
}
.dark .tabs-playground {
	color-scheme: dark;
}
</style>
