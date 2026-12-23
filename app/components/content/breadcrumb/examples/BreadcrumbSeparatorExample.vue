<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-separator-example`: a slash in place of the chevron. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
</script>

<template>
	<BreadcrumbExample>
		<Breadcrumb label="Breadcrumb, with slashes" :items="items">
			<template #separator>/</template>
		</Breadcrumb>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
