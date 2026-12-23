<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-colors-example`: a `primary` trail, and a `neutral` one in the color of the text around it. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
const colors = ["primary", "neutral"] as const;
</script>

<template>
	<BreadcrumbExample>
		<div class="flex flex-col gap-4">
			<Breadcrumb
				v-for="color in colors"
				:key="color"
				:label="`Breadcrumb, ${color}`"
				:color="color"
				:items="items"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
