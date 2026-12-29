<script setup lang="ts">
/** `::app-layout-content-example`: the same page with `scroll="content"`, in a frame of a fixed height. The header and the footer never move, and the `<main>` scrolls. */
</script>

<template>
	<AppLayoutExample>
		<AppLayoutDemo id="app-layout-content" scroll="content" footer />
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
