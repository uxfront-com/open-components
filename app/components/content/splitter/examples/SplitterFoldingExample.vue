<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Splitter from "~/reference/splitter/Splitter.vue";

/** `::splitter-folding-example`: a list that folds from the handle, and from a button of the app's. */
const folded = ref(false);
</script>

<template>
	<SplitterExample>
		<Splitter v-model:folded="folded" label="File list width" foldable="start" :value="35">
			<template #start><SplitterFiles /></template>
			<template #end>
				<SplitterText>
					<Button
						class="splitter-fold-files"
						size="sm"
						variant="outline"
						color="neutral"
						@click="folded = !folded"
						>{{ folded ? "Show files" : "Hide files" }}</Button
					>
				</SplitterText>
			</template>
		</Splitter>
		<template v-if="$slots.default" #code><slot /></template>
	</SplitterExample>
</template>

<style>
/* Stacked, both panels show, so there's nothing to hide. */
@container (width < 30rem) {
	.splitter-fold-files {
		display: none;
	}
}
</style>
