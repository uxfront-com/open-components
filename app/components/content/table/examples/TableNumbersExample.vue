<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

/** `::table-numbers-example`: numbers that line up at the end, text that wraps, and stripes. */
interface Part {
	id: string;
	part: string;
	note: string;
	stock: number;
	price: number;
}

const columns: Array<TableColumn> = [
	{ key: "part", label: "Part" },
	{ key: "note", label: "Note" },
	{ key: "stock", label: "In stock", align: "end" },
	{ key: "price", label: "Price", align: "end" },
];
const parts: Array<Part> = [
	{ id: "wheel", part: "Figure wheel", note: "Brass", stock: 1024, price: 4.5 },
	{
		id: "column",
		part: "Carry column",
		note: "Made to order, so it leaves the workshop two weeks later",
		stock: 8,
		price: 1180,
	},
	{ id: "handle", part: "Crank handle", note: "Oak and iron", stock: 96, price: 32.25 },
	{ id: "plate", part: "Printing plate", note: "Copper", stock: 311, price: 210 },
];
const number = new Intl.NumberFormat("en-US");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
</script>

<template>
	<TableExample>
		<Table id="parts" caption="Parts" :columns="columns" :rows="parts" striped>
			<template #cell="{ row, column, value }">
				<template v-if="column.key === 'stock'">{{ number.format(row.stock) }}</template>
				<template v-else-if="column.key === 'price'">{{ money.format(row.price) }}</template>
				<template v-else>{{ value }}</template>
			</template>
		</Table>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
