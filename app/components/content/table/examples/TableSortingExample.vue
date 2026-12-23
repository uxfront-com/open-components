<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableColumn, TableSort } from "~/reference/table/Table.vue";

import { PEOPLE, formatDay, formatMoney } from "../people";
import type { Person } from "../people";

/** `::table-sorting-example`: names, dates and amounts, which the page sorts and the table shows. */
const columns: Array<TableColumn> = [
	{ key: "name", label: "Name", sortable: true },
	{ key: "joined", label: "Joined", sortable: true },
	{ key: "amount", label: "Spent", sortable: true, align: "end" },
];

const names = new Intl.Collator("en");
// How two rows compare, column by column. A day like 2026-03-02 sorts as text.
const compare = new Map<string, (a: Person, b: Person) => number>([
	["name", (a, b) => names.compare(a.name, b.name)],
	["joined", (a, b) => (a.joined < b.joined ? -1 : 1)],
	["amount", (a, b) => a.amount - b.amount],
]);

const sort = ref<TableSort | undefined>({ key: "name", direction: "ascending" });
const rows = computed(() => {
	const by = compare.get(sort.value?.key ?? "");
	if (!by) {
		return PEOPLE;
	}
	const step = sort.value?.direction === "descending" ? -1 : 1;
	return PEOPLE.toSorted((a, b) => by(a, b) * step);
});
</script>

<template>
	<TableExample>
		<Table id="spending" v-model:sort="sort" caption="Spending" :columns="columns" :rows="rows">
			<template #cell="{ row, column, value }">
				<time v-if="column.key === 'joined'" :datetime="row.joined">{{
					formatDay(row.joined)
				}}</time>
				<template v-else-if="column.key === 'amount'">{{ formatMoney(row.amount) }}</template>
				<template v-else>{{ value }}</template>
			</template>
		</Table>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
