<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-colors-example`: the three colors, each on the surface it's for. */
const colors = ["neutral", "light", "dark"] as const;
const page = ref(2);
</script>

<template>
	<PaginationExample>
		<div v-for="color in colors" :key="color" class="surface rounded-md p-4" :class="color">
			<Pagination v-model:page="page" :pages="5" :color="color" :label="`Orders, ${color}`" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>

<style scoped>
/* `neutral` sits on the page's own background. The other two stay as they are in both modes. */
.surface {
	border: 1px solid var(--ui-border);
}
.light {
	background: white;
}
.dark {
	background: oklch(21% 0.006 285.885);
}
</style>
