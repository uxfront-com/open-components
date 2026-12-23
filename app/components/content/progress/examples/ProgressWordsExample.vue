<script setup lang="ts">
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-words-example`: a value in words that say more than its percentage, on screen and in `valueText`. */
const id = useId();
</script>

<template>
	<ProgressExample>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="id">Uploading files</span>
				<span>3 of 10 files</span>
			</div>
			<Progress :aria-labelledby="id" :value="3" :max="10" value-text="3 of 10 files" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
