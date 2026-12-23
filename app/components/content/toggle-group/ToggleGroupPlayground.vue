<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import type { ToggleGroupProps } from "~/reference/toggle-group/ToggleGroup.vue";

import "~/reference/button/tokens.css";

/**
 * Pick the props, and see the reference ToggleGroup and its code, in the framework picked in
 * the Framework select. It's a view, List, Board or Map, and starts with List on.
 *
 * ```md
 * ::toggle-group-playground
 * ::
 * ```
 */
const multiple = ref(false);
const iconOnly = ref(false);
const disabled = ref(false);
const size = ref<NonNullable<ToggleGroupProps["size"]>>("md");
const orientation = ref<NonNullable<ToggleGroupProps["orientation"]>>("horizontal");
const sizes = ["sm", "md", "lg"];
const orientations = ["horizontal", "vertical"];

const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];
const icons = new Map([
	["list", "i-lucide-list"],
	["board", "i-lucide-columns-3"],
	["map", "i-lucide-map"],
]);

// One value for each way of picking, so switching between them keeps both.
const one = ref("list");
const several = ref(["list"]);
const value = computed({
	get: () => (multiple.value ? several.value : one.value),
	set: (next: string | Array<string>) => {
		if (Array.isArray(next)) {
			several.value = next;
		} else {
			one.value = next;
		}
	},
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

const isOn = (option: string) =>
	multiple.value ? several.value.includes(option) : one.value === option;

// The markup from the DOM contract, which is what Vanilla writes out.
function markup() {
	const attrs = [
		`role="${multiple.value ? "group" : "radiogroup"}"`,
		'aria-label="View"',
		`data-orientation="${orientation.value}"`,
		`data-size="${size.value}"`,
		...(iconOnly.value ? ['data-icon-only=""'] : []),
	];
	const off = disabled.value ? " disabled" : "";
	return [
		`<div class="toggle-group" ${attrs.join(" ")}>`,
		...views.flatMap(({ value: option, label }) => [
			multiple.value
				? `  <button type="button" data-slot="item" aria-pressed="${isOn(option)}"${off}>`
				: '  <label data-slot="item">',
			...(multiple.value
				? []
				: [
						`    <input type="radio" data-slot="control" name="view" value="${option}"${isOn(option) ? " checked" : ""}${off} />`,
					]),
			...(iconOnly.value
				? ['    <span data-slot="leading" aria-hidden="true"><svg>…</svg></span>']
				: []),
			`    <span data-slot="label">${label}</span>`,
			multiple.value ? "  </button>" : "  </label>",
		]),
		"</div>",
	].join("\n");
}

// The ToggleGroup with only the props that differ from the defaults, the way you'd write it
// in each framework.
const BINDINGS = new Map<string, string>(
	Object.entries({
		react: "options={views} value={view} onValueChange={setView}",
		vue: 'v-model="view" :options="views"',
		svelte: "options={views} bind:value={view}",
		angular: '[options]="views" [(value)]="view"',
		solid: "options={views} value={view()} onValueChange={setView}",
	}),
);
const ICONS = new Map<string, [string, string]>(
	Object.entries({
		react: [" leading={({ option }) => <ItemIcon name={option.value} />}", ""],
		vue: ["", '<template #leading="{ option }"><ItemIcon :name="option.value" /></template>'],
		svelte: ["", "{#snippet leading({ option })}<ItemIcon name={option.value} />{/snippet}"],
		angular: [
			"",
			'<ng-template leading let-option="option"><app-item-icon [name]="option.value" /></ng-template>',
		],
		solid: [" leading={({ option }) => <ItemIcon name={option.value} />}", ""],
		astro: [
			"",
			'<Fragment slot="leading">{({ option }) => <ItemIcon name={option.value} />}</Fragment>',
		],
	}),
);
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return markup();
	}
	const angular = fw === "angular";
	const start = multiple.value ? `{${JSON.stringify(several.value)}}` : `"${one.value}"`;
	const bool = (name: string) => (angular ? ` [${name}]="true"` : ` ${name}`);
	const props = [
		` ${BINDINGS.get(fw) ?? `options={views} value=${start}`}`,
		' label="View"',
		...(multiple.value ? [bool("multiple")] : []),
		...(iconOnly.value ? [bool(fw === "vue" ? "icon-only" : "iconOnly")] : []),
		...(orientation.value === "horizontal" ? [] : [` orientation="${orientation.value}"`]),
		...(size.value === "md" ? [] : [` size="${size.value}"`]),
		...(disabled.value ? [bool("disabled")] : []),
	].join("");
	const [prop, child] = iconOnly.value ? (ICONS.get(fw) ?? ["", ""]) : ["", ""];
	const open = `<${angular ? "div appToggleGroup" : "ToggleGroup"}${props}${prop}`;
	const close = angular ? "</div>" : "</ToggleGroup>";
	if (child) {
		return `${open}>\n  ${child}\n${close}`;
	}
	return angular ? `${open}>${close}` : `${open} />`;
});
</script>

<template>
	<div
		class="toggle-group-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-5">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Multiple" size="sm">
				<USwitch v-model="multiple" />
			</UFormField>
			<UFormField label="Icon only" size="sm">
				<USwitch v-model="iconOnly" />
			</UFormField>
			<UFormField label="Disabled" size="sm">
				<USwitch v-model="disabled" />
			</UFormField>
		</div>

		<div class="flex min-h-40 items-center justify-center p-6">
			<!-- Its key starts it over when `multiple` changes, since the items are other elements. -->
			<ToggleGroup
				:key="String(multiple)"
				v-model="value"
				:options="views"
				label="View"
				:multiple="multiple"
				:icon-only="iconOnly"
				:orientation="orientation"
				:size="size"
				:disabled="disabled"
			>
				<template v-if="iconOnly" #leading="{ option }"
					><UIcon :name="icons.get(option.value)!" mode="svg"
				/></template>
			</ToggleGroup>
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
.toggle-group-playground {
	color-scheme: light;
}
.dark .toggle-group-playground {
	color-scheme: dark;
}
</style>
