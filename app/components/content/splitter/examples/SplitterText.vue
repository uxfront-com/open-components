<script setup lang="ts">
import type { Locale } from "../files";
import { LANGUAGES } from "../files";

/** What the end panel shows in the examples: the text of a file, after anything in the slot. */
const { locale = "en-US" } = defineProps<{ locale?: Locale }>();
const language = computed(() => LANGUAGES[locale]);
</script>

<template>
	<div class="splitter-text">
		<slot />
		<p class="font-semibold">{{ language.heading }}</p>
		<p>{{ language.text }}</p>
	</div>
</template>

<style scoped>
.splitter-text {
	display: grid;
	gap: 0.5rem;
	justify-items: start;
	padding: 0.75rem;
	font-size: 0.875rem;
}
</style>
