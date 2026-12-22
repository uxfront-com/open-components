<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";

/** `::tabs-orientation-example`: vertical tabs beside their panel, or above it with no room there. */
const tabs = [
	{ value: "general", label: "General" },
	{ value: "notifications", label: "Notifications" },
	{ value: "integrations", label: "Integrations" },
];
const text = new Map([
	["general", "The workspace's name, its logo and its time zone."],
	["notifications", "Which emails people get, and how often."],
	["integrations", "The tools this workspace is connected to."],
]);
</script>

<template>
	<TabsExample>
		<Tabs id="workspace" label="Workspace" :tabs="tabs" orientation="vertical">
			<template #panel="{ tab }">
				<p>{{ text.get(tab.value) }}</p>
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
