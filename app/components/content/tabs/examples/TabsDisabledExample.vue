<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";

/** `::tabs-disabled-example`: a disabled tab, which the arrow keys reach and nothing opens. */
const tabs = [
	{ value: "details", label: "Details" },
	{ value: "invoices", label: "Invoices", disabled: true },
	{ value: "members", label: "Members" },
];
const text = new Map([
	["details", "This team is on the free plan. Invoices open once it's on a paid one."],
	["invoices", "Every invoice, newest first."],
	["members", "The four people on this team."],
]);
</script>

<template>
	<TabsExample>
		<Tabs id="plan" label="Team" :tabs="tabs">
			<template #panel="{ tab }">
				<p>{{ text.get(tab.value) }}</p>
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
