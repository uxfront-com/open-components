<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";
import type { TabsProps } from "~/reference/tabs/Tabs.vue";

/** `::tabs-sizes-example`: the same tabs in each of the three sizes. */
const sizes: Array<NonNullable<TabsProps["size"]>> = ["sm", "md", "lg"];
const tabs = [
	{ value: "overview", label: "Overview" },
	{ value: "activity", label: "Activity" },
	{ value: "files", label: "Files" },
];
const text = new Map([
	["overview", "What the project is about, and who's on it."],
	["activity", "What changed this week."],
	["files", "Everything people attached."],
]);
</script>

<template>
	<TabsExample>
		<div class="grid gap-8">
			<Tabs
				v-for="size in sizes"
				:id="`project-${size}`"
				:key="size"
				:label="`Project, ${size}`"
				:tabs="tabs"
				:size="size"
			>
				<template #panel="{ tab }">
					<p>{{ text.get(tab.value) }}</p>
				</template>
			</Tabs>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
