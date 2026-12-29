<script setup lang="ts">
import List from "~/reference/list/List.vue";

/** `::list-sizes-example`: the three sizes, each without lines and then with them. */
const FILES = [
	{ id: "budget", label: "Budget.xlsx", description: "Changed by Ada", meta: "24 KB" },
	{ id: "contract", label: "Contract.pdf", description: "Changed by Alan", meta: "1.2 MB" },
];
const SIZES = ["sm", "md", "lg"] as const;
</script>

<template>
	<ListExample>
		<div class="grid gap-x-6 gap-y-4 sm:grid-cols-2">
			<template v-for="size in SIZES" :key="size">
				<List :items="FILES" :size="size" :label="`Files, ${size}`">
					<template #media><ListIcon name="file" /></template>
				</List>
				<List :items="FILES" :size="size" :label="`Files, ${size} with lines`" divided>
					<template #media><ListIcon name="file" /></template>
				</List>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
