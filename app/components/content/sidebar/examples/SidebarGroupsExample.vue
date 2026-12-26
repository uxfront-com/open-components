<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** Two sections with headings, and two groups. The current page is in the first one. */
const items: Array<SidebarItem> = [
	{
		heading: "Work",
		items: [
			{ id: "inbox", label: "Inbox", href: "#inbox" },
			{
				id: "reports",
				label: "Reports",
				children: [
					{ id: "sales", label: "Sales", href: "#sales", badge: "2", badgeLabel: "2 drafts" },
					{ id: "costs", label: "Costs", href: "#costs" },
				],
			},
		],
	},
	{
		heading: "Company",
		items: [
			{
				id: "team",
				label: "Team",
				children: [
					{ id: "people", label: "People", href: "#people" },
					{ id: "roles", label: "Roles", href: "#roles" },
				],
			},
			{ id: "settings", label: "Settings", href: "#settings" },
		],
	},
];
const current = ref("#sales");
</script>

<template>
	<SidebarExample :page="current" @go="current = $event">
		<Sidebar id="groups-example" label="Workspace" :items="items" :current="current">
			<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
		</Sidebar>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>
