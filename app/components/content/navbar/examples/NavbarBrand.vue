<script setup lang="ts">
/** The link home in the Navbar's demos: a logo that takes the text's color, and a name. */
const { name = "Acme" } = defineProps<{ name?: string }>();
</script>

<template>
	<a href="#home">
		<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">
			<path d="M10 1 19 18H14L10 10 6 18H1Z" />
		</svg>
		{{ name }}
	</a>
</template>
