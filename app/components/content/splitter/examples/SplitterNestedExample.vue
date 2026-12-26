<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";

/** `::splitter-nested-example`: three panels, with a vertical Splitter in the end panel of another. */
</script>

<template>
	<SplitterExample>
		<Splitter label="File list width" :value="30">
			<template #start><SplitterFiles /></template>
			<template #end>
				<Splitter class="splitter-inner" label="File height" orientation="vertical">
					<template #start><SplitterText /></template>
					<template #end>
						<div class="splitter-notes">
							<p class="font-semibold">Comments</p>
							<p>Are we open on December 26?</p>
						</div>
					</template>
				</Splitter>
			</template>
		</Splitter>
		<template v-if="$slots.default" #code><slot /></template>
	</SplitterExample>
</template>

<style>
/* As tall as its panel, and never less than it needs once the outer one stacks. */
.splitter-inner {
	--splitter--height: 100%;
	min-height: 18rem;
}
.splitter-notes {
	display: grid;
	gap: 0.5rem;
	padding: 0.75rem;
	font-size: 0.875rem;
}
</style>
