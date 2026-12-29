<script setup lang="ts">
import { computed, ref } from "vue";

import List from "~/reference/list/List.vue";

/** `::list-buttons-example`: messages beside the one that's open. A button in each label opens it. */
const MESSAGES = [
	{
		id: "budget",
		label: "Ada Lovelace",
		description: "The budget for the engine",
		meta: "9:41",
		body: "The numbers are in. We can build the mill this year, and the store next year.",
	},
	{
		id: "review",
		label: "Alan Turing",
		description: "Your review",
		meta: "8:15",
		body: "Thanks for the notes. I rewrote the second proof, and it's half as long now.",
	},
	{
		id: "compiler",
		label: "Grace Hopper",
		description: "The compiler works",
		meta: "Sunday",
		body: "It ran the whole payroll last night, with no errors. Come and see it.",
	},
];
const open = ref("budget");
const message = computed(() => MESSAGES.find(({ id }) => id === open.value));
</script>

<template>
	<ListExample>
		<div class="grid gap-4 sm:grid-cols-2">
			<List :items="MESSAGES" label="Messages" :current="open">
				<template #labelContent="{ item }">
					<button
						type="button"
						:aria-current="item.id === open ? 'true' : undefined"
						@click="open = item.id"
					>
						{{ item.label }}
					</button>
				</template>
			</List>
			<section class="rounded-md bg-muted p-4 text-sm" aria-label="Open message">
				<p class="font-semibold">{{ message?.description }}</p>
				<p class="mt-2">{{ message?.body }}</p>
			</section>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
