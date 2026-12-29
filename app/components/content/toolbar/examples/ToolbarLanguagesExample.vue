<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

const german = {
	label: "Textformatierung",
	style: "Schriftstil",
	undo: "Rückgängig",
	redo: "Wiederherstellen",
	styles: [
		{ value: "bold", label: "Fett" },
		{ value: "italic", label: "Kursiv" },
	],
};
const arabic = {
	label: "تنسيق النص",
	style: "نمط النص",
	undo: "تراجع",
	redo: "إعادة",
	styles: [
		{ value: "bold", label: "غامق" },
		{ value: "italic", label: "مائل" },
	],
};
const germanMarks = ref(["bold"]);
const arabicMarks = ref(["bold"]);

/** `::toolbar-languages-example`: long German words, and Arabic, right to left. */
</script>

<template>
	<ToolbarExample>
		<Toolbar :label="german.label" lang="de">
			<Button variant="outline">{{ german.undo }}</Button>
			<Button variant="outline">{{ german.redo }}</Button>
			<ToolbarSeparator />
			<ToggleGroup v-model="germanMarks" :options="german.styles" :label="german.style" multiple />
		</Toolbar>
		<Toolbar :label="arabic.label" lang="ar" dir="rtl">
			<Button variant="outline">{{ arabic.undo }}</Button>
			<Button variant="outline">{{ arabic.redo }}</Button>
			<ToolbarSeparator />
			<ToggleGroup v-model="arabicMarks" :options="arabic.styles" :label="arabic.style" multiple />
		</Toolbar>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>
