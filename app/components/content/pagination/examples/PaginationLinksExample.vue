<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

import { followPage } from "../follow";

/** `::pagination-links-example`: a page with an address each, behind a click listener like a router's. */
const page = ref(1);
</script>

<template>
	<PaginationExample>
		<Pagination
			v-model:page="page"
			:pages="10"
			href="#orders-page-{page}"
			label="Orders"
			@click="followPage($event, (next) => (page = next))"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
