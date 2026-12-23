<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableProps } from "~/reference/table/Table.vue";

import { COLUMNS, PEOPLE } from "./people";
import type { Person } from "./people";

import "~/reference/button/tokens.css";

/**
 * Pick a size and what the table does, then use the reference Table, and see its code, in the
 * framework picked in the Framework select.
 *
 * ```md
 * ::table-playground
 * ::
 * ```
 */
type Size = NonNullable<TableProps<Person>["size"]>;

const size = ref<Size>("md");
const striped = ref(false);
const selectable = ref(false);
const loading = ref(false);
const empty = ref(false);
const failed = ref(false);

const sizes: Array<Size> = ["sm", "md", "lg"];
const ERROR = "Couldn't load the team.";
const rows = computed(() => (empty.value ? [] : PEOPLE.slice(0, 4)));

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

const box = (name: string) =>
	`<td data-slot="check"><!-- a Checkbox with aria-label="${name}" --></td>`;

// The DOM contract, once the script has measured a table that fits, with its first row.
const vanilla = computed(() => {
	const flags = [striped.value && " data-striped", loading.value && " data-loading"]
		.filter(Boolean)
		.join("");
	const message = loading.value ? "" : failed.value ? ERROR : empty.value ? "Nothing to show" : "";
	const state = failed.value ? "error" : "empty";
	const waiting = loading.value && empty.value;
	return [
		`<div class="table" data-size="${size.value}"${flags}>`,
		'  <div data-slot="scroll">',
		'    <table id="team" data-slot="table">',
		'      <caption data-slot="caption"><span id="team-caption">Team</span></caption>',
		'      <thead data-slot="head">',
		"        <tr>",
		selectable.value && `          ${box("Select all rows")}`,
		'          <th data-slot="column" scope="col"><span data-slot="label">Name</span></th>',
		'          <th data-slot="column" scope="col"><span data-slot="label">Role</span></th>',
		"        </tr>",
		"      </thead>",
		'      <tbody data-slot="body">',
		(message || waiting) &&
			`        <tr data-slot="message" data-state="${waiting ? "loading" : state}"><td colspan="${selectable.value ? 3 : 2}"><div data-slot="content">${message || "Loading"}</div></td></tr>`,
		...(empty.value
			? []
			: [
					'        <tr data-slot="row">',
					selectable.value && `          ${box("Select Ada Lovelace")}`,
					'          <th data-slot="name" scope="row">Ada Lovelace</th>',
					'          <td data-slot="cell">Owner</td>',
					"        </tr>",
					"        <!-- …one <tr> per person -->",
				]),
		"      </tbody>",
		"    </table>",
		"  </div>",
		"</div>",
	]
		.filter(Boolean)
		.join("\n");
});

// The Table with only the props that differ from the defaults, the way you'd write them in each
// framework.
const code = computed(() => {
	const props = [
		size.value !== "md" && ` size="${size.value}"`,
		striped.value && " striped",
		selectable.value && " selectable",
		loading.value && " loading",
		failed.value && ` error="${ERROR}"`,
	]
		.filter(Boolean)
		.join("");
	const start = '<Table id="team" caption="Team"';
	const jsx = `${start} columns={columns} rows={team}${props} />`;
	const frameworks = new Map<string, string>(
		Object.entries({
			react: jsx,
			solid: `${start} columns={columns} rows={team()}${props} />`,
			vue: `${start} :columns="columns" :rows="team"${props} />`,
			svelte: `${start} {columns} rows={team}${props} />`,
			angular: `<div appTable id="team" caption="Team" [columns]="columns" [rows]="team"${props}></div>`,
			astro: jsx,
		}),
	);
	return frameworks.get(framework.value) ?? vanilla.value;
});
</script>

<template>
	<div class="table-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm" class="col-span-full sm:max-w-40">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<USwitch v-model="striped" label="Striped" size="sm" />
			<USwitch v-model="selectable" label="Selectable" size="sm" />
			<USwitch v-model="loading" label="Loading" size="sm" />
			<USwitch v-model="empty" label="No rows" size="sm" />
			<USwitch v-model="failed" label="Failed" size="sm" />
		</div>

		<div class="min-h-64 p-4">
			<Table
				id="team"
				caption="Team"
				:columns="COLUMNS"
				:rows="rows"
				:size="size"
				:striped="striped"
				:selectable="selectable"
				:loading="loading"
				:error="failed ? ERROR : undefined"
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
.table-playground {
	color-scheme: light;
}
.dark .table-playground {
	color-scheme: dark;
}
.table-playground .table {
	--table--background: var(--ui-bg);
}
</style>
