<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

/** `::command-palette-recent-example`: the last three commands that ran, in a group that comes first. */
const open = ref(false);
const said = ref("");

const all = [
	{ value: "new", label: "New project", keywords: ["create"] },
	{ value: "duplicate", label: "Duplicate project", keywords: ["copy"] },
	{ value: "export", label: "Export project", keywords: ["download"] },
	{ value: "invite", label: "Invite people", keywords: ["share"] },
	{ value: "settings", label: "Open settings", keywords: ["preferences"] },
];
const find = (value: string) => all.find((command) => command.value === value);

const recent = ref(["export", "invite"]);
const commands = computed(() => [
	{
		label: "Recent",
		commands: recent.value.map(find).filter((command) => command !== undefined),
	},
	{ label: "All commands", commands: all },
]);

function run(value: string) {
	recent.value = [value, ...recent.value.filter((other) => other !== value)].slice(0, 3);
	said.value = `${find(value)?.label} ran`;
}
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button @click="open = true">Search commands</Button>
		<CommandPalette
			id="recent-commands"
			v-model:open="open"
			open-shortcut=""
			:commands="commands"
			@run="run"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>
