<script setup lang="ts">
/** The icons in the Sidebar's examples: line drawings in the text's color, so they follow light, dark and forced colors. */
export type SidebarIconName =
	| "logo"
	| "inbox"
	| "search"
	| "reports"
	| "team"
	| "settings"
	| "person"
	| "more";

defineProps<{ name: SidebarIconName }>();

const PATHS: Record<SidebarIconName, string> = {
	logo: "M8 1.5 14 5v6l-6 3.5L2 11V5zM2 5l6 3.5L14 5M8 8.5v6",
	inbox: "M2 9h3.5L7 11h2l1.5-2H14M4 3h8l2 6v4H2V9z",
	search: "M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14",
	reports: "M2 14h12M4 11V7M8 11V3M12 11V5",
	team: "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5a4.5 4.5 0 0 1 9 0M11 2.8a2.5 2.5 0 0 1 0 4.4M12.5 9.6a4.5 4.5 0 0 1 2 3.9",
	settings:
		"M2 4.5h7M13 4.5h1M2 11.5h1M7 11.5h7M11 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 13.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
	person: "M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 14a5.5 5.5 0 0 1 11 0",
	more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
};
</script>

<template>
	<svg
		class="sidebar-example-icon"
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path :d="PATHS[name]" />
	</svg>
</template>

<style>
.sidebar-example-icon {
	flex: none;
	width: 1rem;
	height: 1rem;
}
</style>
