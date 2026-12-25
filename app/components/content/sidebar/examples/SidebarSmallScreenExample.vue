<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** A phone's width. "Menu" opens the sidebar in a Drawer, over the reader's own screen. */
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
	{ id: "settings", label: "Settings", href: "#settings" },
];
const current = ref("#inbox");
</script>

<template>
	<SidebarExample small class="sidebar-small-screen-example" :page="current" @go="current = $event">
		<Sidebar id="small-screen-example" label="Workspace" :items="items" :current="current">
			<template #bar>
				<span class="sidebar-small-screen-brand"><SidebarIcon name="logo" /> Acme</span>
			</template>
			<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
		</Sidebar>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>

<style>
.sidebar-small-screen-example > .sidebar-example {
	padding: 1.5rem 0;
	background: var(--ui-bg-muted);
}
.sidebar-small-screen-example :is(.sidebar, .sidebar-example-page) {
	box-sizing: border-box;
	width: min(20rem, 100%);
	margin-inline: auto;
	border-inline: 1px solid var(--ui-border-accented);
	background: var(--ui-bg);
}
.sidebar-small-screen-example .sidebar {
	border-top: 1px solid var(--ui-border-accented);
}
.sidebar-small-screen-example .sidebar-example-page {
	min-height: 10rem;
	border-bottom: 1px solid var(--ui-border-accented);
}
.sidebar-small-screen-brand {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	font-weight: 600;
}
</style>
