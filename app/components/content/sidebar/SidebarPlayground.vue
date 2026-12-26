<script setup lang="ts">
import Sidebar from "~/reference/sidebar/Sidebar.vue";
import type { SidebarItem, SidebarProps } from "~/reference/sidebar/Sidebar.vue";

import SidebarExample from "./examples/SidebarExample.vue";
import SidebarIcon from "./examples/SidebarIcon.vue";
import type { SidebarIconName } from "./examples/SidebarIcon.vue";

/**
 * Change every prop, and see the reference Sidebar and its code, in the framework picked in the
 * Framework select. "Small screen" shows what people get under 768px, where the Drawer is.
 *
 * ```md
 * ::sidebar-playground
 * ::
 * ```
 */
const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox", badge: "3", badgeLabel: "3 unread" },
	{ id: "search", label: "Search", href: "#search" },
	{
		heading: "Company",
		items: [
			{
				id: "reports",
				label: "Reports",
				children: [
					{ id: "sales", label: "Sales", href: "#sales" },
					{ id: "costs", label: "Costs", href: "#costs" },
				],
			},
			{ id: "settings", label: "Settings", href: "#settings" },
		],
	},
];
const DEFAULTS = { toggleLabel: "Sidebar", openLabel: "Menu", closeLabel: "Close" };

const sizes: Array<NonNullable<SidebarProps["size"]>> = ["sm", "md", "lg"];
const pages = ["/inbox", "/search", "/sales", "/costs", "/settings"];

const size = ref<NonNullable<SidebarProps["size"]>>("md");
const page = ref("/sales");
const label = ref("Workspace");
const toggleLabel = ref(DEFAULTS.toggleLabel);
const openLabel = ref(DEFAULTS.openLabel);
const closeLabel = ref(DEFAULTS.closeLabel);
const collapsible = ref(true);
const collapsed = ref(false);
const drawer = ref(true);
const small = ref(false);
const expanded = ref<Array<string>>([]);
const open = ref(false);

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const LANGUAGES = new Map<string, string>(
	Object.entries({
		react: "tsx",
		vue: "vue",
		svelte: "svelte",
		angular: "angular-html",
		solid: "tsx",
		astro: "astro",
		vanilla: "html",
	}),
);

// How each framework writes a prop's name, and a value that isn't text.
function bound(name: string, value: string) {
	const kebab = name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
	const forms = new Map([
		["vue", `:${kebab}="${value}"`],
		["angular", `[${name}]="${value}"`],
	]);
	return forms.get(framework.value) ?? `${name}={${value}}`;
}
const escaped = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
function text(name: string, value: string) {
	const kebab = name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
	return `${framework.value === "vue" ? kebab : name}="${escaped(value)}"`;
}

const words = computed(() =>
	Object.entries({
		toggleLabel: toggleLabel.value,
		openLabel: openLabel.value,
		closeLabel: closeLabel.value,
	}).filter(([name, value]) => value !== DEFAULTS[name as keyof typeof DEFAULTS]),
);

const link = (href: string, name: string) =>
	`<a id="app-${name.toLowerCase()}" href="${href}" data-slot="link"${page.value === href ? ' aria-current="page"' : ""}>…</a>`;

const vanillaCode = () => {
	const folded = collapsible.value && collapsed.value;
	const flags = `${folded ? " data-collapsed" : ""}${drawer.value ? " data-drawer" : ""}`;
	return [
		`<nav id="app" class="sidebar" aria-label="${escaped(label.value)}" data-size="${size.value}"${flags}>`,
		drawer.value && '  <div data-slot="bar">',
		drawer.value &&
			`    <button type="button" data-slot="open" aria-label="${escaped(openLabel.value)}" aria-haspopup="dialog" aria-expanded="false"><svg>…</svg></button>`,
		drawer.value && "  </div>",
		'  <div data-slot="panel">',
		collapsible.value && '    <div data-slot="header">',
		collapsible.value &&
			`      <button id="app-toggle" type="button" data-slot="toggle" aria-label="${escaped(toggleLabel.value)}" aria-expanded="${!folded}"><svg>…</svg></button>`,
		collapsible.value && "    </div>",
		'    <div data-slot="content">',
		'      <div data-slot="section">',
		'        <ul role="list" data-slot="list">',
		`          <li data-slot="item">${link("/inbox", "Inbox")}</li>`,
		`          <li data-slot="item">${link("/search", "Search")}</li>`,
		"        </ul>",
		"      </div>",
		"      <!-- …the section with a heading and a group -->",
		"    </div>",
		"  </div>",
		drawer.value && `  <!-- …the Drawer, whose close button is named "${closeLabel.value}" -->`,
		"</nav>",
	]
		.filter(Boolean)
		.join("\n");
};

// The sidebar, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const flag = fw === "angular" ? bound("collapsible", "true") : "collapsible";
	const props = [
		'id="app"',
		text("label", label.value),
		bound("items", "items"),
		text("current", page.value),
		collapsible.value && flag,
		collapsible.value && collapsed.value && bound("collapsed", "true"),
		!drawer.value && bound("drawer", "false"),
		size.value !== "md" && `size="${size.value}"`,
		...words.value.map(([name, value]) => text(name, value)),
	].filter(Boolean);
	const [tag, end] = fw === "angular" ? ["<nav appSidebar", "></nav>"] : ["<Sidebar", "/>"];
	return [tag, ...props.map((prop) => `  ${prop}`), end].join("\n");
});
</script>

<template>
	<div class="sidebar-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Current page" size="sm">
				<USelect v-model="page" :items="pages" class="w-full" />
			</UFormField>
			<UFormField label="Label" size="sm">
				<UInput v-model="label" class="w-full" />
			</UFormField>
			<UFormField label="Toggle label" size="sm">
				<UInput v-model="toggleLabel" class="w-full" />
			</UFormField>
			<UFormField label="Open label" size="sm">
				<UInput v-model="openLabel" class="w-full" />
			</UFormField>
			<UFormField label="Close label" size="sm">
				<UInput v-model="closeLabel" class="w-full" />
			</UFormField>
			<USwitch v-model="collapsible" label="Collapsible" size="sm" />
			<USwitch v-model="collapsed" label="Collapsed" size="sm" :disabled="!collapsible" />
			<USwitch v-model="drawer" label="Drawer" size="sm" />
			<USwitch v-model="small" label="Small screen" size="sm" />
		</div>

		<SidebarExample
			class="sidebar-playground-frame"
			:small="small"
			:page="`#${page.slice(1)}`"
			@go="page = `/${$event.slice(1)}`"
		>
			<!-- A small screen has no rail, and the frame can't change what a media query reads. -->
			<Sidebar
				id="playground"
				v-model:collapsed="collapsed"
				v-model:expanded="expanded"
				v-model:open="open"
				:label="label"
				:items="items"
				:current="`#${page.slice(1)}`"
				:collapsible="collapsible && !small"
				:drawer="drawer"
				:toggle-label="toggleLabel"
				:open-label="openLabel"
				:close-label="closeLabel"
				:size="size"
			>
				<template #icon="{ item }"><SidebarIcon :name="item.id as SidebarIconName" /></template>
			</Sidebar>
		</SidebarExample>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The playground has an edge already. */
.sidebar-playground-frame {
	margin-block: 0;
}
.sidebar-playground-frame > .sidebar-example {
	border: 0;
	border-radius: 0;
}
</style>
