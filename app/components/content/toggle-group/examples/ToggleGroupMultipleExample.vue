<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const marks = ref(["bold"]);
const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];

/** `::toggle-group-multiple-example`: any number of items on, or none. */
</script>

<template>
	<ToggleGroupExample>
		<ToggleGroup v-model="marks" multiple :options="styles" label="Text style" />
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
