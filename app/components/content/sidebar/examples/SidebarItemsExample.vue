<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** Icons, badges, an action beside each link, a header and a footer. */
const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
	{ id: "search", label: "Search", href: "#search" },
	{ id: "reports", label: "Reports", href: "#reports", badge: "New" },
	{ id: "settings", label: "Settings", href: "#settings" },
];
const current = ref("#inbox");
const last = ref("");
</script>

<template>
	<SidebarExample :page="current" @go="current = $event">
		<Sidebar id="items-example" label="Acme" :items="items" :current="current">
			<template #header>
				<span class="sidebar-example-part"
					><SidebarIcon name="logo" /><span data-slot="label">Acme</span></span
				>
			</template>
			<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
			<template #action="{ item }">
				<button
					type="button"
					class="sidebar-example-action"
					:aria-label="`More for ${item.label}`"
					@click="last = item.label"
				>
					<SidebarIcon name="more" />
				</button>
			</template>
			<template #footer>
				<span class="sidebar-example-part"
					><SidebarIcon name="person" /><span data-slot="label">Ana Pop</span></span
				>
			</template>
		</Sidebar>
		<template #page>
			<p role="status">{{ last && `You pressed More for ${last}.` }}</p>
		</template>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>
