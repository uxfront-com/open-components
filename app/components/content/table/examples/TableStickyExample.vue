<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

/** `::table-sticky-example`: forty rows, whose headers and names stay in view as the rest scrolls. */
const ROWS = 40;
const CITIES = ["London", "Bucharest", "Nairobi", "Lima", "Osaka"];
const CARRIERS = ["Road", "Rail", "Sea"];

const columns: Array<TableColumn> = [
	{ key: "order", label: "Order" },
	{ key: "city", label: "City" },
	{ key: "carrier", label: "Carrier" },
	{ key: "status", label: "Status" },
	{ key: "weight", label: "Weight in kilograms", align: "end" },
];
const rows = Array.from({ length: ROWS }, (_, index) => ({
	id: `order-${index + 1}`,
	order: `Order ${index + 1}`,
	city: CITIES[index % CITIES.length],
	carrier: CARRIERS[index % CARRIERS.length],
	status: index % 4 ? "Delivered" : "On its way",
	weight: ((index * 37) % 90) + 10,
}));
const selected = ref<Array<string>>([]);
</script>

<template>
	<TableExample>
		<Table
			id="orders"
			v-model:selected="selected"
			class="table-sticky-example-orders"
			caption="Orders"
			:columns="columns"
			:rows="rows"
			selectable
			sticky-header
			sticky-column
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>

<style scoped>
.table-sticky-example-orders {
	--table--max-height: 20rem;
}
</style>
