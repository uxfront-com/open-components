<script setup lang="ts">
import type { Locale } from "../files";
import { LANGUAGES } from "../files";

/** What the start panel shows in the examples: a list of files. */
const { locale = "en-US" } = defineProps<{ locale?: Locale }>();
const language = computed(() => LANGUAGES[locale]);
</script>

<template>
	<ul class="splitter-files" role="list" :aria-label="language.files">
		<li v-for="(name, index) in language.names" :key="name">
			<a href="#" :aria-current="index === 0 ? 'true' : undefined" @click.prevent>{{ name }}</a>
		</li>
	</ul>
</template>

<style scoped>
.splitter-files {
	padding: 0.5rem;
	font-size: 0.875rem;
}
.splitter-files a {
	display: block;
	padding: 0.375rem 0.5rem;
	border-radius: 0.375rem;
	overflow-wrap: anywhere;
}
.splitter-files a[aria-current] {
	background: color-mix(in srgb, currentColor 8%, transparent);
	font-weight: 600;
}
.splitter-files a:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: -2px;
}
</style>
