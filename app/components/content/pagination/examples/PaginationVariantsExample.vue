<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-variants-example`: the six variants, each on page 2. */
const variants = ["solid", "outline", "soft", "subtle", "ghost", "link"] as const;
const page = ref(2);
</script>

<template>
	<PaginationExample>
		<Pagination
			v-for="variant in variants"
			:key="variant"
			v-model:page="page"
			:pages="5"
			:variant="variant"
			:label="`Orders, ${variant}`"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
