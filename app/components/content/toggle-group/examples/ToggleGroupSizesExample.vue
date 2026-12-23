<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const view = ref({ sm: "list", md: "list", lg: "list" });
const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];
const sizes = ["sm", "md", "lg"] as const;

/** `::toggle-group-sizes-example`: the three sizes. */
</script>

<template>
	<ToggleGroupExample>
		<div class="flex flex-col items-center gap-4">
			<ToggleGroup
				v-for="size in sizes"
				:key="size"
				v-model="view[size]"
				:size="size"
				:options="views"
				:label="`View, ${size}`"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
