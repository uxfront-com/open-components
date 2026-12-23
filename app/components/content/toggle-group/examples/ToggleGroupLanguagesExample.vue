<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const view = ref("list");
const views = [
	{ value: "list", label: "قائمة" },
	{ value: "board", label: "لوحة" },
	{ value: "map", label: "خريطة" },
];
const viewIcons = new Map([
	["list", "i-lucide-list"],
	["board", "i-lucide-columns-3"],
	["map", "i-lucide-map"],
]);

/** `::toggle-group-languages-example`: Arabic, right to left. */
</script>

<template>
	<ToggleGroupExample>
		<ToggleGroup v-model="view" dir="rtl" lang="ar" :options="views" label="طريقة العرض">
			<template #leading="{ option }"
				><UIcon :name="viewIcons.get(option.value)!" mode="svg"
			/></template>
		</ToggleGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
