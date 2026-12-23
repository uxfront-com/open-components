<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const view = ref("list");
const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];

const marks = ref(["bold"]);
const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];

/** `::toggle-group-orientation-example`: vertical, with one on, and with several. */
</script>

<template>
	<ToggleGroupExample>
		<ToggleGroup v-model="view" orientation="vertical" :options="views" label="View" />
		<ToggleGroup
			v-model="marks"
			multiple
			orientation="vertical"
			:options="styles"
			label="Text style"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
