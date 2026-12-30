<script setup lang="ts">
/** `::app-layout-page-example`: the page scrolls under a Navbar that stays, with links to its headings. The box stands in for the page, so it's the box that scrolls. */
</script>

<template>
	<AppLayoutExample>
		<AppLayoutDemo id="app-layout-page" aside />
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
