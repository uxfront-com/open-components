<script setup lang="ts">
import Pagination from "~/reference/pagination/Pagination.vue";

/** `::pagination-in-place-example`: a list whose results change with no new address. */
const PER_PAGE = 3;
const TOTAL = 28;

const page = ref(1);
const pages = Math.ceil(TOTAL / PER_PAGE);
const orders = computed(() =>
	Array.from({ length: TOTAL }, (_, index) => `Order ${1001 + index}`).slice(
		(page.value - 1) * PER_PAGE,
		page.value * PER_PAGE,
	),
);

const list = useTemplateRef("list");

// Back to the start of the results, only when it's above what people can see.
async function showResults() {
	await nextTick();
	if ((list.value?.getBoundingClientRect().top ?? 0) < 0) {
		list.value?.scrollIntoView();
	}
}
</script>

<template>
	<PaginationExample>
		<!-- As tall as a full page, so the row stays put on the last one, which is shorter. -->
		<ul
			ref="list"
			class="min-h-24 scroll-mt-32 divide-y divide-muted"
			role="list"
			aria-label="Orders"
		>
			<li v-for="order in orders" :key="order" class="py-1.5">{{ order }}</li>
		</ul>
		<Pagination
			v-model:page="page"
			:pages="pages"
			label="Orders pages"
			@update:page="showResults"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</PaginationExample>
</template>
