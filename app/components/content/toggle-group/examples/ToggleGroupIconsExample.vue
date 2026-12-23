<script setup lang="ts">
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const view = ref("list");
const views = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board" },
	{ value: "map", label: "Map" },
];

const marks = ref({ sm: ["bold"], md: ["bold"], lg: ["bold"] });
const styles = [
	{ value: "bold", label: "Bold" },
	{ value: "italic", label: "Italic" },
	{ value: "underline", label: "Underline" },
];
const viewIcons = new Map([
	["list", "i-lucide-list"],
	["board", "i-lucide-columns-3"],
	["map", "i-lucide-map"],
]);
const styleIcons = new Map([
	["bold", "i-lucide-bold"],
	["italic", "i-lucide-italic"],
	["underline", "i-lucide-underline"],
]);
const sizes = ["sm", "md", "lg"] as const;

/** `::toggle-group-icons-example`: an icon before each label, then icons alone at each size. */
</script>

<template>
	<ToggleGroupExample>
		<div class="flex flex-col items-center gap-4">
			<ToggleGroup v-model="view" :options="views" label="View">
				<template #leading="{ option }"
					><UIcon :name="viewIcons.get(option.value)!" mode="svg"
				/></template>
			</ToggleGroup>
			<div class="flex flex-wrap items-center justify-center gap-6">
				<ToggleGroup
					v-for="size in sizes"
					:key="size"
					v-model="marks[size]"
					multiple
					icon-only
					:size="size"
					:options="styles"
					:label="`Text style, ${size}`"
				>
					<template #leading="{ option }"
						><UIcon :name="styleIcons.get(option.value)!" mode="svg"
					/></template>
				</ToggleGroup>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
