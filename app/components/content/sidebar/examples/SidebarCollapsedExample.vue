<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** The rail. Hover an icon for its name, or press the group to open the sidebar with it. */
const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
	{
		id: "reports",
		label: "Reports",
		children: [
			{ id: "sales", label: "Sales", href: "#sales" },
			{ id: "costs", label: "Costs", href: "#costs" },
		],
	},
	{ id: "team", label: "Team", href: "#team" },
	{ id: "settings", label: "Settings", href: "#settings" },
];
const current = ref("#sales");
const collapsed = ref(true);
</script>

<template>
	<SidebarExample :page="current" @go="current = $event">
		<Sidebar
			id="collapsed-example"
			v-model:collapsed="collapsed"
			label="Acme"
			:items="items"
			:current="current"
			collapsible
		>
			<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
			<template #footer>
				<span class="sidebar-example-part"
					><SidebarIcon name="person" /><span data-slot="label">Ana Pop</span></span
				>
			</template>
		</Sidebar>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>
