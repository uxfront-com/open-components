<script setup lang="ts">
/** `::app-layout-folded-example`: a Sidebar that starts folded. Its column is as wide as its rail from the first paint, with the content at its edge. */
</script>

<template>
	<AppLayoutExample>
		<AppLayoutDemo id="app-layout-folded" folded />
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
