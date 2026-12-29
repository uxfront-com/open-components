<script setup lang="ts">
import List from "~/reference/list/List.vue";

/** `::list-groups-example`: a List for each day, named by its heading. */
const TODAY = [
	{ id: "pull", label: "Ada approved your pull request", meta: "9:41" },
	{ id: "comment", label: "Alan left a comment on the Table", meta: "8:15" },
	{ id: "invite", label: "Grace invited you to Compilers", meta: "7:02" },
];
const YESTERDAY = [
	{ id: "release", label: "Version 4.2 is out", meta: "17:30" },
	{ id: "build", label: "The nightly build passed", meta: "02:00" },
];
</script>

<template>
	<ListExample>
		<h4 id="list-today" class="px-3 font-semibold">Today</h4>
		<List :items="TODAY" aria-labelledby="list-today" />
		<h4 id="list-yesterday" class="mt-4 px-3 font-semibold">Yesterday</h4>
		<List :items="YESTERDAY" aria-labelledby="list-yesterday" />
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
