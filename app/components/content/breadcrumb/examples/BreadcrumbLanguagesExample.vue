<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";

/** `::breadcrumb-languages-example`: a trail in Arabic, whose steps and chevrons go from right to left. */
const items = [
	{ label: "الرئيسية", href: "#home-ar" },
	{ label: "إلكترونيات", href: "#electronics-ar" },
	{ label: "سماعات", href: "#headphones-ar" },
	{ label: "ستوديو ون", href: "#studio-one-ar" },
];
</script>

<template>
	<BreadcrumbExample>
		<div dir="rtl" lang="ar">
			<Breadcrumb label="مسار التنقل" :items="items" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>
