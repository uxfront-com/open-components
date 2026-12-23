<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-unknown-example`: nobody knows how many pages there are, only whether there's another. */
const LAST = 6;
const page = ref(1);
</script>

<template>
	<PaginationExample>
		<Pagination v-model:page="page" :has-next="page < LAST" label="Activity" />
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
