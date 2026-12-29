<script setup lang="ts">
/** `::app-layout-small-screen-example`: a phone's frame on any screen, so people on a wide one can try it too. */
</script>

<template>
	<AppLayoutExample>
		<AppLayoutDemo id="app-layout-small-screen" small aside footer />
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
