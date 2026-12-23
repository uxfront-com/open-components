<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

/**
 * `::command-palette-shortcuts-example`: a palette with another shortcut, ⌘⇧E or
 * Ctrl+Shift+E, and one with none, which only its button opens.
 */
const project = ref(false);
const help = ref(false);
const said = ref("");

const projectCommands = [
	{ value: "new", label: "New project" },
	{ value: "duplicate", label: "Duplicate project" },
];
const helpCommands = [
	{ value: "docs", label: "Read the docs" },
	{ value: "contact", label: "Contact support" },
];

// The shortcut as the reader's own keyboard has it, known only once the page is in a browser.
const shortcut = ref("Ctrl+Shift+E");
onMounted(() => {
	if (/Mac|iP/.test(navigator.platform)) {
		shortcut.value = "⌘⇧E";
	}
});

function run(value: string) {
	said.value = `${[...projectCommands, ...helpCommands].find((command) => command.value === value)?.label} ran`;
}
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button @click="project = true">
			Search project commands
			<template #trailing
				><kbd class="command-palette-shortcuts-example-keys">{{ shortcut }}</kbd></template
			>
		</Button>
		<Button variant="outline" @click="help = true">Search help</Button>
		<CommandPalette
			id="project-commands"
			v-model:open="project"
			title="Project commands"
			open-shortcut="mod+shift+e"
			:commands="projectCommands"
			@run="run"
		/>
		<CommandPalette
			id="help-commands"
			v-model:open="help"
			title="Help"
			open-shortcut=""
			:commands="helpCommands"
			@run="run"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>

<style scoped>
/* The Button's trailing slot is as wide as an icon, and a shortcut is wider. */
:deep([data-slot="trailing"]):has(.command-palette-shortcuts-example-keys) {
	width: auto;
	height: auto;
}
.command-palette-shortcuts-example-keys {
	width: auto;
	height: auto;
	font-family: inherit;
	font-size: 0.75rem;
}
</style>
