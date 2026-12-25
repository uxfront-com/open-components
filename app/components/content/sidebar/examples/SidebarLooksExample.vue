<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem, SidebarProps } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** The three sizes, and a dark sidebar whose class sets its color scheme. They stay in the page on a phone too. */
const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
	{ id: "search", label: "Search", href: "#search" },
	{ id: "settings", label: "Settings", href: "#settings" },
];
const looks: Array<{ id: string; label: string; size?: SidebarProps["size"]; dark?: boolean }> = [
	{ id: "sm", label: "Small", size: "sm" },
	{ id: "md", label: "Medium", size: "md" },
	{ id: "lg", label: "Large", size: "lg" },
	{ id: "dark", label: "Dark", dark: true },
];
const current = ref("#inbox");
</script>

<template>
	<SidebarExample class="sidebar-looks-example" @go="current = $event">
		<Sidebar
			v-for="look in looks"
			:id="`looks-${look.id}`"
			:key="look.id"
			:label="look.label"
			:items="[{ heading: look.label, items } as SidebarItem]"
			:current="current"
			:drawer="false"
			:size="look.size"
			:class="{ 'sidebar-looks-dark': look.dark }"
		>
			<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
		</Sidebar>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>

<style>
/* One class more than the frame's own styles, so these win. */
.sidebar-looks-example > .sidebar-example:not(.sidebar-example-small) {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
}
.sidebar-looks-example .sidebar-example .sidebar {
	--sidebar--width: auto;
	--sidebar--height: 13rem;
}
.sidebar-looks-example .sidebar-example .sidebar-looks-dark {
	--sidebar--background: #18181b;

	color-scheme: dark;
}
</style>
