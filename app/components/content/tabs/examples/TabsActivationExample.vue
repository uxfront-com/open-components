<script setup lang="ts">
import Spinner from "~/reference/spinner/Spinner.vue";
import Tabs from "~/reference/tabs/Tabs.vue";

/**
 * `::tabs-activation-example`: `manual`, with panels that take a second to load the first time
 * they open, so the arrow keys move past a tab without loading it.
 */
const LOAD_TIME = 1000;
const tabs = [
	{ value: "day", label: "Today" },
	{ value: "week", label: "This week" },
	{ value: "month", label: "This month" },
];
const visits = new Map([
	["day", "128 visits"],
	["week", "1,024 visits"],
	["month", "4,096 visits"],
]);
const period = ref("day");
const loaded = ref(new Set(["day"]));
const timers: Array<ReturnType<typeof setTimeout>> = [];

watch(period, (value) => {
	if (!loaded.value.has(value)) {
		timers.push(setTimeout(() => loaded.value.add(value), LOAD_TIME));
	}
});
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
	<TabsExample>
		<Tabs id="visits" v-model="period" label="Visits" :tabs="tabs" activation="manual">
			<template #panel="{ tab }">
				<p v-if="loaded.has(tab.value)">{{ visits.get(tab.value) }}</p>
				<Spinner v-else label="Loading visits" />
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
