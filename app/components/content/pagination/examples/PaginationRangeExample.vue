<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-range-example`: 20 pages, with 0, 1 and 2 pages on each side of the current one. */
const counts = [0, 1, 2] as const;
const page = ref(5);
</script>

<template>
	<PaginationExample>
		<Pagination
			v-for="siblings in counts"
			:key="siblings"
			v-model:page="page"
			:pages="20"
			:siblings="siblings"
			:label="`Orders, ${siblings} siblings`"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
