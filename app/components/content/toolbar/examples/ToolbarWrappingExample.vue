<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];
const alignments = [
	{ value: "left", label: "Left" },
	{ value: "center", label: "Center" },
	{ value: "right", label: "Right" },
];
const marks = ref(["bold"]);
const alignment = ref("left");

/** `::toolbar-wrapping-example`: more tools than fit in a box as narrow as a phone. */
</script>

<template>
	<ToolbarExample>
		<div class="w-full max-w-72 rounded-md border border-dashed border-accented p-3">
			<Toolbar label="Text formatting">
				<ToggleGroup v-model="marks" :options="styles" label="Text style" multiple />
				<ToolbarSeparator />
				<ToggleGroup v-model="alignment" :options="alignments" label="Alignment" />
				<ToolbarSeparator />
				<Button variant="outline">Insert image</Button>
				<Button variant="outline">Clear formatting</Button>
			</Toolbar>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>
