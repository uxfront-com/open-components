<script setup lang="ts">
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

import "~/reference/button/tokens.css";

/**
 * A list of files to right-click, hold, or press Shift+F10 on, with the reference Context
 * Menu, and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::context-menu-playground
 * ::
 * ```
 */
const files = ["report.pdf", "budget.xlsx", "photo.jpg"];
const file = ref("");
const ran = ref("");
const run = (action: string, name: string) => {
	ran.value = `You ran ${action} on ${name}`;
};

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

const LIST = [
	'<ul id="files">',
	'  <li data-context-value="report">',
	'    <a href="/files/report">report.pdf</a>',
	"    <!-- A More actions button, with the same items in a Dropdown Menu -->",
	"  </li>",
	"</ul>",
];

// How each framework listens for `open` and `select`.
const LISTENERS = new Map<string, { open: string; select: (action: string) => string }>(
	Object.entries({
		react: { open: " onOpen={setFile}", select: (action: string) => ` onSelect={${action}}` },
		vue: { open: ' @open="file = $event"', select: (action: string) => ` @select="${action}"` },
		svelte: {
			open: " onopen={(value) => (file = value)}",
			select: (action: string) => ` onselect={${action}}`,
		},
		angular: {
			open: ' (open)="file.set($event)"',
			select: (action: string) => ` (select)="${action}()"`,
		},
		solid: { open: " onOpen={setFile}", select: (action: string) => ` onSelect={${action}}` },
		astro: { open: "", select: () => "" },
	}),
);

// An item's markup, from the DOM contract.
const itemMarkup = (label: string, attrs = "") => [
	`  <button type="button" role="menuitem" tabindex="-1" data-slot="item"${attrs}>`,
	'    <span data-slot="mark" aria-hidden="true"></span>',
	`    <span data-slot="label">${label}</span>`,
	"  </button>",
];

// The Context Menu as you'd write it in each framework, or for Vanilla, the markup from the
// DOM contract.
const code = computed(() => {
	const fw = framework.value;
	const listeners = LISTENERS.get(fw);
	const jsx = fw === "react" || fw === "solid";
	const list = jsx ? LIST.map((line) => line.replace("<!--", "{/*").replace("-->", "*/}")) : LIST;
	if (!listeners) {
		return [
			...list,
			'<div class="context-menu dropdown-menu" id="file-menu" role="menu" aria-label="File actions" popover="manual" data-state="closed">',
			...itemMarkup("Rename"),
			...itemMarkup("Duplicate"),
			'  <div role="separator" data-slot="separator"></div>',
			...itemMarkup("Delete file", " data-destructive"),
			"</div>",
		].join("\n");
	}
	const angular = fw === "angular";
	const item = (label: string, action: string, attrs = "") =>
		angular
			? `  <button appDropdownMenuItem${attrs}${listeners.select(action)}>${label}</button>`
			: `  <DropdownMenuItem${attrs}${listeners.select(action)}>${label}</DropdownMenuItem>`;
	const props = ` id="file-menu" area="files" label="File actions"${listeners.open}`;
	return [
		...list,
		angular ? `<div appContextMenu${props}>` : `<ContextMenu${props}>`,
		item("Rename", "rename"),
		item("Duplicate", "duplicate"),
		angular ? "  <div appDropdownMenuSeparator></div>" : "  <DropdownMenuSeparator />",
		item("Delete file", "remove", " destructive"),
		angular ? "</div>" : "</ContextMenu>",
	].join("\n");
});
</script>

<template>
	<div
		class="context-menu-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="flex min-h-56 flex-col items-center justify-center gap-3 p-6">
			<ul id="playground-files" class="w-full max-w-sm">
				<ContextMenuRow
					v-for="(name, index) in files"
					:id="`playground-actions-${index}`"
					:key="name"
					:name="name"
					:value="name"
				>
					<template #actions>
						<DropdownMenuItem @select="run('Rename', name)">Rename</DropdownMenuItem>
						<DropdownMenuItem @select="run('Duplicate', name)">Duplicate</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem destructive @select="run('Delete file', name)"
							>Delete file</DropdownMenuItem
						>
					</template>
				</ContextMenuRow>
			</ul>
			<ContextMenu
				id="playground-menu"
				area="playground-files"
				label="File actions"
				@open="file = $event"
			>
				<DropdownMenuItem @select="run('Rename', file)">Rename</DropdownMenuItem>
				<DropdownMenuItem @select="run('Duplicate', file)">Duplicate</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem destructive @select="run('Delete file', file)"
					>Delete file</DropdownMenuItem
				>
			</ContextMenu>
			<p role="status" class="min-h-5 text-sm text-muted">{{ ran }}</p>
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
.context-menu-playground {
	color-scheme: light;
}
.dark .context-menu-playground {
	color-scheme: dark;
}
</style>
