<script lang="ts">
/** The words a demo shows and names its parts with, so one can be in another language. */
export interface AppLayoutDemoText {
	brand: string;
	help: string;
	workspace: string;
	sidebar: string;
	menu: string;
	close: string;
	links: Array<string>;
	sections: Array<string>;
	line: string;
	link: string;
	skip?: string;
	details: string;
	detail: string;
	footer: string;
	box: string;
}

const ENGLISH: AppLayoutDemoText = {
	brand: "Acme",
	help: "Help",
	workspace: "Workspace",
	sidebar: "Sidebar",
	menu: "Menu",
	close: "Close",
	links: ["Inbox", "Orders", "Team", "Settings"],
	sections: ["Delivery", "Returns", "Repairs"],
	line: "A line about this, with",
	link: "a link to its heading",
	details: "Details",
	detail: "What supports the page goes here, like the order people picked.",
	footer: "Terms",
	box: "A page that scrolls",
};
const FALLBACK_ICON = "i-lucide-inbox";
const ICONS = [FALLBACK_ICON, "i-lucide-package", "i-lucide-users", "i-lucide-settings"];
</script>

<script setup lang="ts">
import AppLayout from "~/reference/app-layout/AppLayout.vue";
import type { AppLayoutProps } from "~/reference/app-layout/AppLayout.vue";
import Navbar from "~/reference/navbar/Navbar.vue";
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem } from "~/reference/sidebar/Sidebar.vue";

/**
 * One frame in a box, with the reference Navbar and Sidebar in it as they are, for every demo on
 * the App Layout pages. A box stands in for the screen: its class sets `--app-layout--height`, and
 * when the page scrolls, the box does.
 */
const {
	id,
	scroll = "page",
	footerAnchor = "content",
	sticky = true,
	aside = false,
	footer = false,
	folded = false,
	small = false,
	text = ENGLISH,
} = defineProps<{
	/** Starts every ID in the demo, so two demos can share a page. */
	id: string;
	scroll?: AppLayoutProps["scroll"];
	footerAnchor?: AppLayoutProps["footerAnchor"];
	/** Whether the Navbar stays. */
	sticky?: boolean;
	aside?: boolean;
	footer?: boolean;
	/** Starts the Sidebar folded to its rail. */
	folded?: boolean;
	/** Shows the frame as a small screen does, whatever the reader's screen is. */
	small?: boolean;
	text?: AppLayoutDemoText;
}>();

const items = computed<Array<SidebarItem>>(() =>
	text.links.map((label, index) => ({
		id: `${id}-link-${index}`,
		label,
		href: `#${id}-page-${index}`,
	})),
);
const current = ref(`#${id}-page-0`);
const collapsed = ref(folded);
const iconOf = (item: { id: string }) => ICONS[Number(item.id.split("-").at(-1))] ?? FALLBACK_ICON;

// The Sidebar's links go nowhere here. This stops each press, as a router does, and moves `current`.
function follow(event: MouseEvent) {
	const href = (event.target as Element).closest(".sidebar a[href]")?.getAttribute("href");
	if (href && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
		event.preventDefault();
		current.value = href;
	}
}
</script>

<template>
	<!-- A box that scrolls has to take focus, so people who use the keyboard can scroll it. -->
	<div
		class="app-layout-box"
		:class="{ 'app-layout-box-small': small }"
		:role="scroll === 'page' ? 'region' : undefined"
		:aria-label="scroll === 'page' ? text.box : undefined"
		:tabindex="scroll === 'page' ? 0 : undefined"
		:data-scroll="scroll"
	>
		<AppLayout
			:scroll="scroll"
			:footer-anchor="footerAnchor"
			:skip-label="text.skip"
			:aside-label="aside ? text.details : undefined"
			@click="follow"
		>
			<template #header>
				<Navbar :position="sticky ? 'sticky' : 'static'">
					<template #brand>
						<a :href="`#${id}-home`">
							<svg
								viewBox="0 0 20 20"
								width="20"
								height="20"
								fill="currentColor"
								aria-hidden="true"
							>
								<path d="M10 1 19 18H14L10 10 6 18H1Z" />
							</svg>
							{{ text.brand }}
						</a>
					</template>
					<template #actions>
						<a class="app-layout-box-link" :href="`#${id}-help`">{{ text.help }}</a>
					</template>
				</Navbar>
			</template>
			<template #sidebar>
				<Sidebar
					:id="`${id}-sidebar`"
					v-model:collapsed="collapsed"
					:label="text.workspace"
					:items="items"
					:current="current"
					:collapsible="folded"
					:toggle-label="text.sidebar"
					:open-label="text.menu"
					:close-label="text.close"
				>
					<template #icon="{ item }"><UIcon :name="iconOf(item)" mode="svg" /></template>
				</Sidebar>
			</template>

			<div class="app-layout-box-page">
				<template v-for="(section, index) in text.sections" :key="section">
					<h4 :id="`${id}-section-${index}`">{{ section }}</h4>
					<p v-for="line in 4" :key="line">
						{{ text.line }}
						<a class="app-layout-box-link" :href="`#${id}-section-${index}`">{{ text.link }}</a>.
					</p>
				</template>
			</div>

			<template v-if="aside" #aside>
				<div class="app-layout-box-page">
					<h4>{{ text.details }}</h4>
					<p>{{ text.detail }}</p>
				</div>
			</template>
			<template v-if="footer" #footer>
				<div class="app-layout-box-footer">
					<a class="app-layout-box-link" :href="`#${id}-terms`">{{ text.footer }}</a>
				</div>
			</template>
		</AppLayout>
	</div>
</template>

<style>
/* The box is the demo's screen, so the frame is as tall as the box. The frame's tokens are set on
   the frame, where its own defaults are. */
.app-layout-box {
	--app-layout-box--height: 26rem;

	height: var(--app-layout-box--height);
	font-size: 0.875rem;
}
.app-layout-box > .app-layout {
	--app-layout--height: var(--app-layout-box--height);
	--app-layout--aside--width: 11rem;
}
.app-layout-box .sidebar {
	--sidebar--width: 11rem;
	--sidebar--background: var(--ui-bg);
}
/* When the page scrolls, the box does, and it keeps focus and headings clear of a bar that stays. */
.app-layout-box[data-scroll="page"] {
	overflow: auto;
	scroll-padding-top: calc(var(--navbar--height, 3.5rem) + 0.5rem);
}
.app-layout-box[data-scroll="page"]:focus-visible,
.app-layout-box-link:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: -2px;
}
.app-layout-box-page {
	display: grid;
	gap: 0.75rem;
	padding: 1rem;
}
.app-layout-box-page h4 {
	font-size: 1rem;
	font-weight: 600;
}
.app-layout-box-footer {
	padding: 0.75rem 1rem;
	border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	background: var(--ui-bg);
}
.app-layout-box-link {
	text-decoration: underline;
}

/* What the frame and the Sidebar do under 768px, in a box, since a media query reads the whole
   screen and not the box. */
.app-layout-box-small {
	width: min(22rem, 100%);
	margin-inline: auto;
	border-inline: 1px solid var(--ui-border-accented);
}
.app-layout-box-small .app-layout {
	grid-template:
		"header" auto
		"sidebar" auto
		"main" 1fr
		"aside" auto
		"footer" auto
		/ minmax(0, 1fr);
}
.app-layout-box-small .app-layout > :is([data-slot="sidebar"], [data-slot="aside"]) {
	position: static;
	width: auto;
	height: auto;
	overflow: visible;
}
.app-layout-box-small .app-layout > [data-slot="aside"] {
	border-inline-start: 0;
	border-block-start: 1px solid var(--app-layout--aside--border-color);
}
.app-layout-box-small .sidebar {
	position: static;
	width: auto;
	height: auto;
	border-inline-end-width: 0;
}
.app-layout-box-small .sidebar > [data-slot="bar"] {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	padding: var(--sidebar--padding);
}
.app-layout-box-small .sidebar[data-drawer] > [data-slot="panel"] {
	display: none;
}
</style>
