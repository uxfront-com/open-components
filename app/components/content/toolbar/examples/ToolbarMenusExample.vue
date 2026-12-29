<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import Select from "~/reference/select/Select.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

const fonts = [
	{ value: "sans", label: "Sans" },
	{ value: "serif", label: "Serif" },
	{ value: "mono", label: "Mono" },
];
const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
];
const font = ref("sans");
const marks = ref(["bold"]);

/** `::toolbar-menus-example`: a Select and a Dropdown Menu among the tools. */
</script>

<template>
	<ToolbarExample>
		<Toolbar label="Text formatting">
			<Select
				id="toolbar-font"
				v-model="font"
				class="toolbar-menus-font"
				aria-label="Font"
				:options="fonts"
				:native-on-touch="false"
			/>
			<ToolbarSeparator />
			<ToggleGroup v-model="marks" :options="styles" label="Text style" multiple />
			<ToolbarSeparator />
			<Button popovertarget="toolbar-insert" aria-haspopup="menu" variant="outline">Insert</Button>
			<DropdownMenu id="toolbar-insert">
				<DropdownMenuItem>Image</DropdownMenuItem>
				<DropdownMenuItem>Table</DropdownMenuItem>
				<DropdownMenuItem>Divider</DropdownMenuItem>
			</DropdownMenu>
		</Toolbar>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>

<style scoped>
.toolbar-menus-font {
	width: 7rem;
}
</style>
