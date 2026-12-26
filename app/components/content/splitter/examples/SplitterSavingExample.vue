<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";
import type { SplitterCommit } from "~/reference/splitter/Splitter.vue";

/** `::splitter-saving-example`: what the app would save, after each `commit`. */
const saved = ref<SplitterCommit>({ value: 35, folded: false });
</script>

<template>
	<SplitterExample>
		<Splitter
			label="File list width"
			foldable="start"
			:value="saved.value"
			:folded="saved.folded"
			@commit="saved = $event"
		>
			<template #start><SplitterFiles /></template>
			<template #end><SplitterText /></template>
		</Splitter>
		<p class="mt-3 text-sm">To save: <code>{{ JSON.stringify(saved) }}</code></p>
		<template v-if="$slots.default" #code><slot /></template>
	</SplitterExample>
</template>
