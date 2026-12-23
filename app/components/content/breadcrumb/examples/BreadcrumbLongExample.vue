<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-long-example`: a long trail with a long name, in a box as narrow as a phone, so both wrap. */
const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Audio", href: "#audio" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One wireless headphones with noise cancelling", href: "#studio-one" },
];
</script>

<template>
	<BreadcrumbExample>
		<div class="w-full max-w-72">
			<Breadcrumb label="Breadcrumb, wrapping" :items="items" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
