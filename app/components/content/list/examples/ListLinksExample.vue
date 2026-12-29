<script setup lang="ts">
import { ref } from "vue";

import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";

import { PEOPLE } from "../people";

/**
 * `::list-links-example`: members whose rows are links, with two actions each. Following a link
 * would leave the page, so here it makes that row the current one, and the line below says what
 * was pressed.
 */
const current = ref("alan");
const pressed = ref("");

function follow(event: MouseEvent) {
	const link = (event.target as Element).closest("a");
	const person = PEOPLE.find(({ href }) => href === link?.getAttribute("href"));
	if (person) {
		event.preventDefault();
		current.value = person.id;
		pressed.value = `Opened ${person.label}`;
	}
}
</script>

<template>
	<ListExample>
		<List :items="PEOPLE" label="Members" :current="current" divided @click="follow">
			<template #media="{ item }"><Avatar :initials="item.initials" /></template>
			<template #actions="{ item }">
				<Button
					icon-only
					size="sm"
					variant="ghost"
					:label="`Message ${item.label}`"
					@click="pressed = `Pressed Message ${item.label}`"
				>
					<template #leading><ListIcon name="chat" /></template>
				</Button>
				<Button
					icon-only
					size="sm"
					variant="ghost"
					:label="`Remove ${item.label}`"
					@click="pressed = `Pressed Remove ${item.label}`"
				>
					<template #leading><ListIcon name="remove" /></template>
				</Button>
			</template>
		</List>
		<p class="mt-3 min-h-5 text-sm text-muted" role="status">{{ pressed }}</p>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
