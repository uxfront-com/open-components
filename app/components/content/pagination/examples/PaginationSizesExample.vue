<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-sizes-example`: the three sizes. */
const sizes = ["sm", "md", "lg"] as const;
const page = ref(2);
</script>

<template>
	<PaginationExample>
		<Pagination
			v-for="size in sizes"
			:key="size"
			v-model:page="page"
			:pages="5"
			:size="size"
			:label="`Orders, ${size}`"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
