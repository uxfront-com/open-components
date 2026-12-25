<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./SidebarExample.vue";
import SidebarIcon from "./SidebarIcon.vue";
import type { SidebarIconName } from "./SidebarIcon.vue";

/** German names that wrap, and an Arabic sidebar from right to left, each with a badge, an action and an open group. */
const languages: Array<{
	lang: string;
	dir?: "rtl";
	label: string;
	toggle: string;
	more: string;
	items: Array<SidebarItem>;
}> = [
	{
		lang: "de",
		label: "Arbeitsbereich",
		toggle: "Seitenleiste",
		more: "Mehr zu",
		items: [
			{ id: "inbox", label: "Posteingang", href: "#inbox", badge: "3", badgeLabel: "3 ungelesen" },
			{
				id: "reports",
				label: "Berichte",
				children: [
					{ id: "sales", label: "Umsatzsteuervoranmeldungen", href: "#sales" },
					{ id: "costs", label: "Kosten", href: "#costs" },
				],
			},
			{ id: "settings", label: "Benachrichtigungseinstellungen", href: "#settings" },
		],
	},
	{
		lang: "ar",
		dir: "rtl",
		label: "مساحة العمل",
		toggle: "الشريط الجانبي",
		more: "المزيد عن",
		items: [
			{
				id: "inbox",
				label: "البريد الوارد",
				href: "#inbox",
				badge: "٣",
				badgeLabel: "٣ غير مقروءة",
			},
			{
				id: "reports",
				label: "التقارير",
				children: [
					{ id: "sales", label: "المبيعات", href: "#sales" },
					{ id: "costs", label: "التكاليف", href: "#costs" },
				],
			},
			{ id: "settings", label: "الإعدادات", href: "#settings" },
		],
	},
];
const current = ref("#sales");
</script>

<template>
	<SidebarExample class="sidebar-languages-example" @go="current = $event">
		<div
			v-for="language in languages"
			:key="language.lang"
			:lang="language.lang"
			:dir="language.dir ?? 'ltr'"
		>
			<Sidebar
				:id="`languages-${language.lang}`"
				:label="language.label"
				:toggle-label="language.toggle"
				:items="language.items"
				:current="current"
				:drawer="false"
				collapsible
			>
				<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
				<template #action="{ item }">
					<button
						type="button"
						class="sidebar-example-action"
						:aria-label="`${language.more} ${item.label}`"
					>
						<SidebarIcon name="more" />
					</button>
				</template>
			</Sidebar>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SidebarExample>
</template>

<style>
/* One class more than the frame's own style, so this wins. */
.sidebar-languages-example > .sidebar-example:not(.sidebar-example-small) {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
}
</style>
