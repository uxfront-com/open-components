<script setup lang="ts">
import Table from "~/reference/table/Table.vue";
import type { TableProps } from "~/reference/table/Table.vue";

import { COLUMNS, PEOPLE } from "../people";
import type { Person } from "../people";

/** `::table-sizes-example`: the three sizes, from the tightest to the roomiest. */
const sizes: Array<NonNullable<TableProps<Person>["size"]>> = ["sm", "md", "lg"];
const rows = PEOPLE.slice(0, 2);
</script>

<template>
	<TableExample>
		<div class="grid gap-8">
			<Table
				v-for="size in sizes"
				:id="`sizes-${size}`"
				:key="size"
				:caption="`Team, ${size}`"
				:columns="COLUMNS"
				:rows="rows"
				:size="size"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
