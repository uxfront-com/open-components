<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import Table from "~/reference/table/Table.vue";
import type { TableColumn } from "~/reference/table/Table.vue";

import { COLUMNS, PEOPLE } from "../people";

/** `::table-actions-example`: a link that opens the row, a button, and a Dropdown Menu for the rest. */
const rows = PEOPLE.slice(0, 3);
const columns: Array<TableColumn> = [
	...COLUMNS,
	{ key: "actions", label: "Actions", hiddenLabel: true, align: "end" },
];
</script>

<template>
	<TableExample>
		<Table id="people" caption="People" :columns="columns" :rows="rows">
			<template #cell="{ row, column, value }">
				<a v-if="column.key === 'name'" class="table-actions-example-link" :href="`#${row.id}`">{{
					row.name
				}}</a>
				<div
					v-else-if="column.key === 'actions'"
					class="table-actions-example-actions inline-flex gap-1"
				>
					<Button size="xs" variant="ghost" :aria-label="`Edit ${row.name}`" label="Edit" />
					<Button
						size="xs"
						variant="ghost"
						icon-only
						:label="`More actions for ${row.name}`"
						:popovertarget="`more-${row.id}`"
						aria-haspopup="menu"
					>
						<template #leading>
							<svg viewBox="0 0 24 24" fill="currentColor">
								<circle cx="5" cy="12" r="1.75" />
								<circle cx="12" cy="12" r="1.75" />
								<circle cx="19" cy="12" r="1.75" />
							</svg>
						</template>
					</Button>
					<DropdownMenu :id="`more-${row.id}`">
						<DropdownMenuItem>Change role</DropdownMenuItem>
						<DropdownMenuItem>Send a message</DropdownMenuItem>
						<DropdownMenuItem destructive>Remove from team</DropdownMenuItem>
					</DropdownMenu>
				</div>
				<template v-else>{{ value }}</template>
			</template>
		</Table>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>

<style scoped>
/* The link covers its whole row, so people can press anywhere in it. */
.table-actions-example-link::after {
	content: "";
	position: absolute;
	inset: 0;
}
/* The row's own controls stay above the link. */
.table-actions-example-actions {
	position: relative;
	z-index: 1;
}
</style>
