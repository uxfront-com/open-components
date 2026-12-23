<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const view = ref("list");
const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board", disabled: true },
	{ value: "map", label: "Map" },
];

const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];

/** `::toggle-group-disabled-example`: a disabled item in the middle, and a whole group. */
</script>

<template>
	<ToggleGroupExample>
		<ToggleGroup v-model="view" :options="views" label="View" />
		<ToggleGroup :model-value="['bold']" multiple disabled :options="styles" label="Text style" />
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
