<script setup lang="ts">
// Nuxt imports these too. The reference's tests mount this example without Nuxt.
import { nextTick, ref, useTemplateRef } from "vue";

import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";
import List from "~/reference/list/List.vue";

import { PEOPLE } from "../people";
import ListExample from "./ListExample.vue";

/**
 * `::list-removal-example`: removing a row moves focus to the next row's button, or to the previous
 * one's after the last. With no rows left, an Empty State takes the list's place, and its heading
 * takes focus.
 */
const people = ref(PEOPLE.map(({ id, label, description }) => ({ id, label, description })));
const section = useTemplateRef<HTMLElement>("section");

async function remove(id: string) {
	const index = people.value.findIndex((person) => person.id === id);
	people.value = people.value.filter((person) => person.id !== id);
	await nextTick();
	const buttons = section.value?.querySelectorAll<HTMLElement>('[data-slot="actions"] button');
	const next = buttons?.[Math.min(index, buttons.length - 1)];
	(next ?? section.value?.querySelector<HTMLElement>('[data-slot="heading"]'))?.focus();
}
</script>

<template>
	<ListExample>
		<section ref="section" aria-label="Reviewers">
			<List v-if="people.length" :items="people" label="Reviewers" divided>
				<template #actions="{ item }">
					<Button
						size="sm"
						variant="outline"
						:aria-label="`Remove ${item.label}`"
						@click="remove(item.id)"
						>Remove</Button
					>
				</template>
			</List>
			<EmptyState v-else size="sm" heading="No reviewers yet" :heading-level="4">
				People you add show up here.
			</EmptyState>
		</section>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
