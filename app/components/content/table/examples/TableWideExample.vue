<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

/** `::table-wide-example`: more columns than a phone fits, so the table scrolls and the page doesn't. */
const MONTHS = ["January", "February", "March", "April", "May", "June"];

const columns: Array<TableColumn> = [
	{ key: "team", label: "Team" },
	...MONTHS.map((month) => ({ key: month, label: month, align: "end" as const })),
	{ key: "total", label: "Total", align: "end" },
];
const visits = [
	{ id: "design", team: "Design", months: [412, 380, 455, 501, 498, 530] },
	{ id: "docs", team: "Documentation", months: [1210, 1190, 1342, 1405, 1388, 1502] },
	{ id: "support", team: "Support", months: [96, 120, 88, 104, 131, 99] },
];
const rows = visits.map(({ months, ...team }) => ({
	...team,
	...Object.fromEntries(MONTHS.map((month, index) => [month, months[index]])),
	total: months.reduce((sum, count) => sum + count, 0),
}));
</script>

<template>
	<TableExample>
		<Table id="visits" caption="Visits by team" :columns="columns" :rows="rows" />
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
