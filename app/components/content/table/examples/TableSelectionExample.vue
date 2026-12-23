<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Table from "~/reference/table/Table.vue";

import { COLUMNS, PEOPLE } from "../people";

/** `::table-selection-example`: two pages, whose selections add up, and a count of what's selected. */
const PAGE_SIZE = 3;
const pages = Math.ceil(PEOPLE.length / PAGE_SIZE);

const page = ref(1);
const selected = ref<Array<string>>([]);
const rows = computed(() => PEOPLE.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));
</script>

<template>
	<TableExample>
		<!-- A live region, so screen readers say the new count after each change. -->
		<p class="mb-3 text-sm" role="status">{{ selected.length }} of {{ PEOPLE.length }} selected</p>
		<Table
			id="members"
			v-model:selected="selected"
			:caption="`Members, page ${page} of ${pages}`"
			:columns="COLUMNS"
			:rows="rows"
			selectable
		/>
		<div class="mt-3 flex gap-2">
			<!-- At either end, the button keeps its focus, so people don't lose their place. -->
			<Button
				size="sm"
				variant="outline"
				label="Previous page"
				:disabled="page === 1"
				focusable-when-disabled
				@click="page--"
			/>
			<Button
				size="sm"
				variant="outline"
				label="Next page"
				:disabled="page === pages"
				focusable-when-disabled
				@click="page++"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
