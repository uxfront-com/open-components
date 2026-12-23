<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";
import type { CommandPaletteProps } from "~/reference/command-palette/CommandPalette.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a size, open the reference Command Palette from its button, and see its code in the
 * framework picked in the Framework select. Its commands have groups, icons and shortcuts.
 *
 * ```md
 * ::command-palette-playground
 * ::
 * ```
 *
 * The site's own search opens with ⌘K, so the palette's shortcut is turned off here.
 */
const size = ref<NonNullable<CommandPaletteProps["size"]>>("md");
const sizes = ["sm", "md", "lg"];
const open = ref(false);
const said = ref("");

const people = [
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
];
const commands = [
	{
		label: "Project",
		commands: [
			{ value: "new", label: "New project", keywords: ["create", "add"], shortcut: "⌘N" },
			{ value: "duplicate", label: "Duplicate project", keywords: ["copy"], shortcut: "⌘D" },
			{ value: "export", label: "Export project", keywords: ["download", "PDF"] },
			{ value: "archive", label: "Archive project" },
		],
	},
	{
		label: "People",
		commands: [
			{ value: "invite", label: "Invite people", keywords: ["share", "add"] },
			{
				value: "assign",
				label: "Assign to…",
				page: people,
			},
		],
	},
	{
		label: "Account",
		commands: [
			{ value: "settings", label: "Open settings", keywords: ["preferences"], shortcut: "⌘," },
			{ value: "sign-out", label: "Sign out everywhere", keywords: ["log out"] },
		],
	},
];

const ICONS = new Map<string, string>(
	Object.entries({
		new: "i-lucide-plus",
		duplicate: "i-lucide-copy",
		export: "i-lucide-download",
		archive: "i-lucide-archive",
		invite: "i-lucide-user-plus",
		assign: "i-lucide-user-check",
		settings: "i-lucide-settings",
		"sign-out": "i-lucide-log-out",
	}),
);
const icon = (value: string) => ICONS.get(value) ?? "i-lucide-user";

const names = new Map(
	[...commands.flatMap((group) => group.commands), ...people].map(({ value, label }) => [
		value,
		label,
	]),
);
function run(value: string) {
	said.value = `${names.get(value)} ran`;
}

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

// The palette with only the props that differ from the defaults, the way you'd write it in
// each framework, or for Vanilla, the start of the markup from the DOM contract.
const code = computed(() => {
	const prop = size.value === "md" ? "" : ` size="${size.value}"`;
	const samples = new Map<string, Array<string>>(
		Object.entries({
			react: [
				"<Button onClick={() => setOpen(true)}>Search commands</Button>",
				`<CommandPalette id="commands"${prop} commands={commands} open={open} onOpenChange={setOpen} onRun={run} />`,
			],
			vue: [
				'<Button @click="open = true">Search commands</Button>',
				`<CommandPalette id="commands"${prop} :commands="commands" v-model:open="open" @run="run" />`,
			],
			svelte: [
				"<Button onclick={() => (open = true)}>Search commands</Button>",
				`<CommandPalette id="commands"${prop} {commands} bind:open onrun={run} />`,
			],
			angular: [
				'<button appButton (click)="open.set(true)">Search commands</button>',
				`<dialog appCommandPalette id="commands"${prop} [commands]="commands" [(open)]="open" (run)="run($event)"></dialog>`,
			],
			solid: [
				"<Button onClick={() => setOpen(true)}>Search commands</Button>",
				`<CommandPalette id="commands"${prop} commands={commands} open={open()} onOpenChange={setOpen} onRun={run} />`,
			],
			astro: [
				'<Button aria-haspopup="dialog" aria-controls="commands">Search commands</Button>',
				`<CommandPalette id="commands"${prop} commands={commands} />`,
			],
			vanilla: [
				'<button class="button" type="button" aria-haspopup="dialog" aria-controls="commands" data-variant="solid" data-color="neutral" data-size="md">',
				'  <span data-slot="label">Search commands</span>',
				"</button>",
				`<dialog class="dialog command-palette" id="commands" aria-labelledby="commands-title" data-size="${size.value}">`,
				"  …",
				"</dialog>",
			],
		}),
	);
	return samples.get(framework.value)?.join("\n") ?? "";
});
</script>

<template>
	<div
		class="command-palette-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-40 flex-col items-center justify-center gap-3 p-6">
			<Button @click="open = true">Search commands</Button>
			<p role="status" class="min-h-5 text-sm text-muted">{{ said }}</p>
			<CommandPalette
				id="playground-commands"
				v-model:open="open"
				open-shortcut=""
				:size="size"
				:commands="commands"
				@run="run"
			>
				<template #icon="{ command }"><UIcon :name="icon(command.value)" /></template>
			</CommandPalette>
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
.command-palette-playground {
	color-scheme: light;
}
.dark .command-palette-playground {
	color-scheme: dark;
}
</style>
