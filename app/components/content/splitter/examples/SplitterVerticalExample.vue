<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";

/** `::splitter-vertical-example`: one panel over the other, with a height from a class. */
const lines = ["12 tests passed", "1 test failed: opens at 8 on weekdays", "Ran in 2 seconds"];
</script>

<template>
	<SplitterExample>
		<Splitter class="splitter-tall" label="Editor height" orientation="vertical" :value="60">
			<template #start><SplitterText /></template>
			<template #end>
				<ul class="splitter-log" role="list" aria-label="Test results">
					<li v-for="line in lines" :key="line">{{ line }}</li>
				</ul>
			</template>
		</Splitter>
		<template v-if="$slots.default" #code><slot /></template>
	</SplitterExample>
</template>

<style>
/* On top of the reference's `components` layer, as a class of the reader's own would be. */
.splitter-tall {
	--splitter--height: 20rem;
}
.splitter-log {
	padding: 0.75rem;
	font-family: var(--font-mono);
	font-size: 0.8125rem;
}
</style>
