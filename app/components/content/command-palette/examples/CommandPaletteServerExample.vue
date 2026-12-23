<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";
import type { Command } from "~/reference/command-palette/CommandPalette.vue";

/**
 * `::command-palette-server-example`: results that come a second after the text changes, as
 * they could from a server. Type "dupl" and press Enter right away: nothing runs until the
 * results are for "dupl".
 */
const ANSWER_TIME = 1000;

const people: Array<Command> = [
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
];
const suggested: Array<Command> = [
	{ value: "sign-out", label: "Sign out everywhere" },
	{ value: "billing", label: "Open billing" },
];
const all: Array<Command> = [
	...suggested,
	{ value: "duplicate", label: "Duplicate project" },
	{ value: "archive", label: "Archive project" },
	{ value: "assign", label: "Assign to…", page: people },
];

const open = ref(false);
const said = ref("");
const text = ref("");
const commands = ref(suggested);
const resultsFor = ref("");
const loading = ref(false);

let answer: ReturnType<typeof setTimeout> | undefined;
watch(text, (asked) => {
	clearTimeout(answer);
	loading.value = true;
	answer = setTimeout(() => {
		const name = asked.trim().toLowerCase();
		commands.value = name
			? all.filter((command) => command.label.toLowerCase().includes(name))
			: suggested;
		resultsFor.value = asked;
		loading.value = false;
	}, ANSWER_TIME);
});
onBeforeUnmount(() => clearTimeout(answer));

function run(value: string) {
	said.value = `${[...all, ...people].find((command) => command.value === value)?.label} ran`;
}
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button @click="open = true">Search commands</Button>
		<CommandPalette
			id="server-commands"
			v-model:open="open"
			v-model:text="text"
			open-shortcut=""
			:filter="false"
			:results-for="resultsFor"
			:loading="loading"
			:commands="commands"
			@run="run"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>
