<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

/** `::command-palette-pages-example`: "Assign to…", which opens a second step with people to pick from. */
const open = ref(false);
const said = ref("");

const people = [
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
	{ value: "katherine", label: "Katherine Johnson" },
	{ value: "margaret", label: "Margaret Hamilton" },
];
const commands = [
	{ value: "assign", label: "Assign to…", keywords: ["owner", "person"], page: people },
	{ value: "rename", label: "Rename task" },
	{ value: "close", label: "Close task", keywords: ["done", "finish"] },
];

function run(value: string) {
	const person = people.find((one) => one.value === value);
	const command = commands.find((one) => one.value === value);
	said.value = person ? `Assigned to ${person.label}` : `${command?.label} ran`;
}
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button @click="open = true">Search task commands</Button>
		<CommandPalette
			id="task-commands"
			v-model:open="open"
			title="Task commands"
			open-shortcut=""
			:commands="commands"
			@run="run"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>
