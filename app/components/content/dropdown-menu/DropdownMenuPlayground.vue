<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import type { DropdownMenuProps } from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuCheckboxItem from "~/reference/dropdown-menu/DropdownMenuCheckboxItem.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuRadioGroup from "~/reference/dropdown-menu/DropdownMenuRadioGroup.vue";
import DropdownMenuRadioItem from "~/reference/dropdown-menu/DropdownMenuRadioItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a placement and what goes inside, then press the trigger to open the reference
 * Dropdown Menu, and see its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::dropdown-menu-playground
 * ::
 * ```
 */
type Placement = NonNullable<DropdownMenuProps["placement"]>;
type Content = "actions" | "options";

const placement = ref<Placement>("bottom");
const content = ref<Content>("actions");

const placements: Array<Placement> = ["top", "bottom", "start", "end"];
const contents: Array<Content> = ["actions", "options"];

// The two things menus most often hold: actions on a file, and options for a view.
const scenarios = {
	actions: { id: "playground-actions", opener: "Actions" },
	options: { id: "playground-view", opener: "View" },
} as const;
const scenario = computed(() => scenarios[content.value]);
const showArchived = ref(false);
const sort = ref("name");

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

// How each framework writes a part: its tag, how it listens for `select`, and how it binds
// `checked` and `value`, as the DX page's examples do. Vanilla writes out the DOM contract.
const parts = {
	react: {
		tag: (name: string) => name,
		select: (fn: string) => `onSelect={${fn}}`,
		checked: "checked={showArchived} onCheckedChange={setShowArchived}",
		value: "value={sort} onValueChange={setSort}",
	},
	vue: {
		tag: (name: string) => name,
		select: (fn: string) => `@select="${fn}"`,
		checked: 'v-model:checked="showArchived"',
		value: 'v-model="sort"',
	},
	svelte: {
		tag: (name: string) => name,
		select: (fn: string) => `onselect={${fn}}`,
		checked: "bind:checked={showArchived}",
		value: "bind:value={sort}",
	},
	solid: {
		tag: (name: string) => name,
		select: (fn: string) => `onSelect={${fn}}`,
		checked: "checked={showArchived()} onCheckedChange={setShowArchived}",
		value: "value={sort()} onValueChange={setSort}",
	},
	astro: {
		tag: (name: string) => name,
		select: (fn: string) => `data-action="${fn}"`,
		checked: "",
		value: "",
	},
	angular: {
		tag: (name: string) => name,
		select: (fn: string) => `(select)="${fn}()"`,
		checked: '[(checked)]="showArchived"',
		value: '[(value)]="sort"',
	},
} as const;

// A Vanilla item, written out from the DOM contract.
const vanillaItem = (label: string, attrs = "", role = "menuitem", extra: Array<string> = []) => [
	`  <button type="button" role="${role}" tabindex="-1" data-slot="item"${attrs}>`,
	'    <span data-slot="mark" aria-hidden="true"></span>',
	`    <span data-slot="label">${label}</span>`,
	...extra.map((line) => `    ${line}`),
	"  </button>",
];

const code = computed(() => {
	const fw = framework.value;
	const { id, opener } = scenario.value;
	const target = `${fw === "react" ? "popoverTarget" : "popovertarget"}="${id}"`;
	const where =
		placement.value === "bottom"
			? ""
			: ` ${fw === "vanilla" ? "data-placement" : "placement"}="${placement.value}"`;

	if (fw === "vanilla") {
		const separator = ['  <div role="separator" data-slot="separator"></div>'];
		const body =
			content.value === "actions"
				? [
						...vanillaItem("Edit", ` aria-describedby="${id}-shortcut-0"`, "menuitem", [
							`<kbd id="${id}-shortcut-0" data-slot="shortcut" aria-hidden="true">⌘E</kbd>`,
						]),
						...vanillaItem("Duplicate"),
						...separator,
						...vanillaItem("Delete file", ' data-destructive="true"'),
					]
				: [
						...vanillaItem("Show archived", ' aria-checked="false"', "menuitemcheckbox"),
						...separator,
						`  <div role="group" data-slot="group" aria-labelledby="${id}-group-0">`,
						`    <div id="${id}-group-0" data-slot="group-label" aria-hidden="true">Sort by</div>`,
						...vanillaItem("Name", ' aria-checked="true"', "menuitemradio").map(
							(line) => `  ${line}`,
						),
						...vanillaItem("Date", ' aria-checked="false"', "menuitemradio").map(
							(line) => `  ${line}`,
						),
						"  </div>",
					];
		return [
			"<!-- popovertarget opens it, before any script loads. -->",
			`<button class="button" type="button" id="${id}-trigger" ${target} aria-haspopup="menu" data-variant="outline" data-color="neutral" data-size="md">`,
			`  <span data-slot="label">${opener}</span>`,
			"</button>",
			`<div class="dropdown-menu" id="${id}" role="menu" aria-labelledby="${id}-trigger" popover="auto" data-state="closed" data-placement="${placement.value}">`,
			...body,
			"</div>",
		].join("\n");
	}

	const p = parts[fw as keyof typeof parts];
	const angular = fw === "angular";
	// Angular puts each part on its native element, the rest use a component of that name.
	const open = (name: string, attrs: string) =>
		angular
			? `<${name === "DropdownMenuSeparator" || name === "DropdownMenu" || name === "DropdownMenuRadioGroup" ? "div" : "button"} app${name}${attrs}`
			: `<${p.tag(name)}${attrs}`;
	const close = (name: string) =>
		angular
			? `</${name === "DropdownMenu" || name === "DropdownMenuRadioGroup" ? "div" : "button"}>`
			: `</${p.tag(name)}>`;
	const line = (name: string, attrs: string, label: string) =>
		`  ${open(name, attrs)}>${label}${close(name)}`;
	const separator = angular
		? "  <div appDropdownMenuSeparator></div>"
		: "  <DropdownMenuSeparator />";
	const body =
		content.value === "actions"
			? [
					line("DropdownMenuItem", ` shortcut="⌘E" ${p.select("edit")}`, "Edit"),
					line("DropdownMenuItem", ` ${p.select("duplicate")}`, "Duplicate"),
					separator,
					line("DropdownMenuItem", ` destructive ${p.select("confirmDelete")}`, "Delete file"),
				]
			: [
					line("DropdownMenuCheckboxItem", p.checked && ` ${p.checked}`, "Show archived"),
					separator,
					`  ${open("DropdownMenuRadioGroup", ` label="Sort by"${p.value && ` ${p.value}`}`)}>`,
					`  ${line("DropdownMenuRadioItem", ` value="name"${fw === "astro" ? " checked" : ""}`, "Name")}`,
					`  ${line("DropdownMenuRadioItem", ' value="date"', "Date")}`,
					`  ${close("DropdownMenuRadioGroup")}`,
				];
	const trigger = angular
		? `<button appButton ${target} aria-haspopup="menu" variant="outline">${opener}</button>`
		: `<Button ${target} aria-haspopup="menu" variant="outline">${opener}</Button>`;
	return [
		...(fw === "astro" ? ["<!-- popovertarget opens it, before any script loads. -->"] : []),
		trigger,
		`${open("DropdownMenu", ` id="${id}"${where}`)}>`,
		...body,
		close("DropdownMenu"),
	].join("\n");
});
</script>

<template>
	<div
		class="dropdown-menu-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4">
			<UFormField label="Placement" size="sm">
				<USelect v-model="placement" :items="placements" class="w-full" />
			</UFormField>
			<UFormField label="Content" size="sm">
				<USelect v-model="content" :items="contents" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-56 items-center justify-center p-6">
			<Button :popovertarget="scenario.id" aria-haspopup="menu" variant="outline">{{
				scenario.opener
			}}</Button>
			<DropdownMenu :id="scenario.id" :key="scenario.id" :placement="placement">
				<template v-if="content === 'actions'">
					<DropdownMenuItem shortcut="⌘E">Edit</DropdownMenuItem>
					<DropdownMenuItem>Duplicate</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem destructive>Delete file</DropdownMenuItem>
				</template>
				<template v-else>
					<DropdownMenuCheckboxItem v-model:checked="showArchived"
						>Show archived</DropdownMenuCheckboxItem
					>
					<DropdownMenuSeparator />
					<DropdownMenuRadioGroup v-model="sort" label="Sort by">
						<DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
						<DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
					</DropdownMenuRadioGroup>
				</template>
			</DropdownMenu>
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
.dropdown-menu-playground {
	color-scheme: light;
}
.dark .dropdown-menu-playground {
	color-scheme: dark;
}
</style>
