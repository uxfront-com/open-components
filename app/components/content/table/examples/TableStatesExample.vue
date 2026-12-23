<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Table from "~/reference/table/Table.vue";

import { COLUMNS, PEOPLE } from "../people";
import type { Person } from "../people";

/**
 * `::table-states-example`: a table that loads, comes back empty or fails, with "Try again",
 * which leaves focus on the table.
 */
const LOADING_TIME = 1500;
const FAILED = "Couldn't load the team. Check your connection.";

const rows = ref<Array<Person>>([]);
const loading = ref(false);
const error = ref<string>(FAILED);

let timer: ReturnType<typeof setTimeout> | undefined;
function load(found: Array<Person>, failure = "") {
	clearTimeout(timer);
	loading.value = true;
	timer = setTimeout(() => {
		loading.value = false;
		error.value = failure;
		if (!failure) {
			rows.value = found;
		}
	}, LOADING_TIME);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
	<TableExample>
		<div class="mb-4 flex flex-wrap gap-2">
			<Button size="sm" variant="outline" label="Load the team" @click="load(PEOPLE.slice(0, 3))" />
			<Button size="sm" variant="outline" label="Load no one" @click="load([])" />
			<Button size="sm" variant="outline" label="Fail to load" @click="load([], FAILED)" />
		</div>
		<Table
			id="team-states"
			caption="Team"
			:columns="COLUMNS"
			:rows="rows"
			:loading="loading"
			:error="error"
			empty-label="No one's on the team yet"
			loaded-label="{count} people"
		>
			<template #errorContent="{ message }">
				<p>{{ message }}</p>
				<Button
					class="mt-2"
					size="sm"
					variant="outline"
					label="Try again"
					@click="load(PEOPLE.slice(0, 3))"
				/>
			</template>
		</Table>
		<template v-if="$slots.default" #code><slot /></template>
	</TableExample>
</template>
