<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-languages-example`: every word in Arabic, from right to left. */
const page = ref(2);
</script>

<template>
	<PaginationExample>
		<div dir="rtl" lang="ar">
			<Pagination
				v-model:page="page"
				:pages="10"
				label="صفحات الطلبات"
				previous-label="السابق"
				next-label="التالي"
				page-label="الصفحة {page}"
				changed-label="الصفحة {page} من {pages}"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
