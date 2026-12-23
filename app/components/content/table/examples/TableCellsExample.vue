<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";
import type { BadgeProps } from "~/reference/badge/Badge.vue";
import Button from "~/reference/button/Button.vue";
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

/** `::table-cells-example`: a Badge in one column, and a Button in another. */
interface Invoice {
	id: string;
	number: string;
	status: "Paid" | "Due" | "Overdue";
}

const columns: Array<TableColumn> = [
	{ key: "number", label: "Invoice" },
	{ key: "status", label: "Status" },
	{ key: "file", label: "File" },
];
const invoices: Array<Invoice> = [
	{ id: "1042", number: "INV-1042", status: "Paid" },
	{ id: "1043", number: "INV-1043", status: "Due" },
	{ id: "1044", number: "INV-1044", status: "Overdue" },
];
const colors: Record<Invoice["status"], BadgeProps["color"]> = {
	Paid: "success",
	Due: "neutral",
	Overdue: "error",
};
</script>

<template>
	<TableExample>
		<Table id="invoices" caption="Invoices" :columns="columns" :rows="invoices">
			<template #cell="{ row, column, value }">
				<Badge
					v-if="column.key === 'status'"
					variant="soft"
					:color="colors[row.status]"
					:label="row.status"
				/>
				<Button
					v-else-if="column.key === 'file'"
					size="xs"
					variant="outline"
					:label="`Download ${row.number}`"
				/>
				<template v-else>{{ value }}</template>
			</template>
		</Table>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
