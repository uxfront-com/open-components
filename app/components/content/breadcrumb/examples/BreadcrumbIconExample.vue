<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";
import Link from "~/reference/link/Link.vue";

/** `::breadcrumb-icon-example`: a house beside the word "Home", on a Link of the page's own. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
</script>

<template>
	<BreadcrumbExample>
		<Breadcrumb label="Breadcrumb, with an icon" :items="items">
			<template #item="{ item, current }">
				<Link
					variant="standalone"
					:label="item.label"
					:href="item.href"
					:aria-current="current ? 'page' : undefined"
				>
					<template v-if="item.href === '#home'" #leading
						><UIcon name="i-lucide-house" mode="svg"
					/></template>
				</Link>
			</template>
		</Breadcrumb>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
