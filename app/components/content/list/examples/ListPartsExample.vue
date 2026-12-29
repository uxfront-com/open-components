<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";

import { PEOPLE } from "../people";

/** `::list-parts-example`: one person's row with a label alone, then with one more part each time. */
const ada = PEOPLE.slice(0, 1);
const labels = ada.map(({ id, label, initials }) => ({ id, label, initials }));
const described = ada.map(({ meta: _meta, href: _href, ...person }) => person);
const detailed = ada.map(({ href: _href, ...person }) => person);
</script>

<template>
	<ListExample>
		<div class="grid gap-3">
			<List :items="labels" label="Label" />
			<List :items="labels" label="Picture and label">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
			</List>
			<List :items="described" label="Picture, label and description">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
			</List>
			<List :items="detailed" label="Picture, label, description and detail">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
			</List>
			<List :items="detailed" label="Every part">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
				<template #actions="{ item }">
					<Button size="sm" variant="outline" :aria-label="`Message ${item.label}`">Message</Button>
				</template>
			</List>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
