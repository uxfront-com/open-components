<script setup lang="ts">
/** `::app-layout-panels-example`: an end panel with a name of its own, and a footer. */
</script>

<template>
	<AppLayoutExample>
		<AppLayoutDemo id="app-layout-panels" aside footer />
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
