<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-collapsed-example`: seven steps, with the four in the middle behind a button. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Audio", href: "#audio" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Over-ear", href: "#over-ear" },
	{ label: "Wireless", href: "#wireless" },
	{ label: "Studio One", href: "#studio-one" },
];
</script>

<template>
	<BreadcrumbExample>
		<Breadcrumb label="Breadcrumb, collapsed" :max-items="3" :items="items" />
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
