<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

/** `::command-palette-restyle-example`: a palette with roomier commands and a thicker highlight, from its variables. */
const open = ref(false);
const said = ref("");

const commands = [
	{ value: "new", label: "New project", shortcut: "⌘N" },
	{ value: "duplicate", label: "Duplicate project", shortcut: "⌘D" },
	{ value: "settings", label: "Open settings" },
];

function run(value: string) {
	said.value = `${commands.find((command) => command.value === value)?.label} ran`;
}
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button @click="open = true">Search commands</Button>
		<CommandPalette
			id="restyled-commands"
			v-model:open="open"
			class="command-palette-restyle-example-roomy"
			open-shortcut=""
			:commands="commands"
			@run="run"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>

<style scoped>
.command-palette-restyle-example-roomy {
	--dialog--width: 40rem;
	--dialog--padding: 1rem;
	--command-palette--option--min-height: 3rem;
	--command-palette--option--radius: 0.5rem;
	--command-palette--option--active--outline-color: var(--color--primary);
	--command-palette--option--active--outline-width: 3px;
}
</style>
