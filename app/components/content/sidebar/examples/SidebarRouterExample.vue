<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";

/** A router's part, played by the frame: it takes each press, and only `current` changes. */
const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox" },
	{
		id: "reports",
		label: "Reports",
		children: [
			{ id: "sales", label: "Sales", href: "#sales" },
			{ id: "costs", label: "Costs", href: "#costs" },
		],
	},
	{
		id: "team",
		label: "Team",
		children: [
			{ id: "people", label: "People", href: "#people" },
			{ id: "roles", label: "Roles", href: "#roles" },
		],
	},
];
const current = ref("#sales");
const expanded = ref<Array<string>>([]);
const routes = ref(0);

function go(href: string) {
	current.value = href;
	routes.value += 1;
}
</script>

<template>
	<SidebarExample :page="current" @go="go">
		<Sidebar
			id="router-example"
			v-model:expanded="expanded"
			label="Workspace"
			:items="items"
			:current="current"
		/>
		<template #page>
			<p>
				<code>current</code> is <code>/{{ current.slice(1) }}</code>, after {{ routes }}
				{{ routes === 1 ? "route" : "routes" }} and no page load.
			</p>
		</template>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>
