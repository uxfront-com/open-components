<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-sizes-example`: the three sizes, each named after its size, since a page's navigations need names of their own. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
const sizes = ["sm", "md", "lg"] as const;
</script>

<template>
	<BreadcrumbExample>
		<div class="flex flex-col gap-4">
			<Breadcrumb
				v-for="size in sizes"
				:key="size"
				:label="`Breadcrumb, ${size}`"
				:size="size"
				:items="items"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
