<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const notify = ref("mentions");
const options = [
	{ value: "mentions", label: "Nur Erwähnungen und direkte Antworten" },
	{ value: "all", label: "Alle Benachrichtigungen aus meinen gemeinsamen Projekten" },
	{ value: "none", label: "Keine" },
];

/** `::toggle-group-long-labels-example`: German labels that wrap in a narrow column. */
</script>

<template>
	<ToggleGroupExample>
		<ToggleGroup
			v-model="notify"
			class="w-full max-w-64"
			lang="de"
			:options="options"
			label="Benachrichtigungen"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
