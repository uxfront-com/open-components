<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";
import Table from "~/reference/table/Table.vue";

/**
 * `::empty-state-table-example`: a Table filtered down to no rows from the start, with an Empty
 * State in its `empty` slot. The Table says `emptyLabel` when the rows go, so the Empty State has
 * no `announce`. It also takes focus when "Clear filter" goes, and says how many rows came back.
 */
const COLUMNS = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];
const TEAM = [
	{ id: "ada", name: "Ada Lovelace", role: "Owner" },
	{ id: "grace", name: "Grace Hopper", role: "Admin" },
	{ id: "alan", name: "Alan Turing", role: "Member" },
];

const filter = ref("Margaret");
const people = computed(() => {
	const wanted = filter.value.trim().toLowerCase();
	return TEAM.filter((person) => person.name.toLowerCase().includes(wanted));
});
</script>

<template>
	<EmptyStateExample>
		<div class="grid gap-4">
			<Field id="empty-state-table-filter" label="Filter by name">
				<Input v-model="filter" name="name" autocomplete="off" />
			</Field>
			<Table
				id="empty-state-team"
				class="empty-state-team"
				caption="Team"
				:columns="COLUMNS"
				:rows="people"
				empty-label="No one matches"
				loaded-label="{count} people"
			>
				<template #empty>
					<EmptyState size="sm" heading="No one matches">
						Try another name.
						<template #actions>
							<Button size="sm" variant="outline" @click="filter = ''">Clear filter</Button>
						</template>
					</EmptyState>
				</template>
			</Table>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>

<style scoped>
/* The docs' own background is what's behind the table. */
.empty-state-team {
	--table--background: var(--ui-bg);
}
</style>
