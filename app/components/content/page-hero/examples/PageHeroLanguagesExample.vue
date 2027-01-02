<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import engine from "./engine.svg?url";

/** `::page-hero-languages-example`: a hero in Arabic, with its text on the right and its image on the left. */
</script>

<template>
	<PageHeroExample>
		<PageHero
			dir="rtl"
			lang="ar"
			heading="برامج للمحرك التحليلي"
			:heading-level="2"
			orientation="horizontal"
			size="sm"
			class="languages-hero"
		>
			<p>اكتب برنامجًا على البطاقات، وشغّله على المحرك.</p>
			<template #actions>
				<Button color="primary" href="#languages-and-direction">اكتب برنامجًا</Button>
				<Button variant="outline" href="#languages-and-direction">شاهد كيف يعمل</Button>
			</template>
			<template #media><img :src="engine" alt="" width="960" height="600" /></template>
		</PageHero>
		<template v-if="$slots.default" #code><slot /></template>
	</PageHeroExample>
</template>

<style scoped>
/* The docs' column is narrow, so its two columns need less room than a page's. */
.languages-hero {
	--page-hero--column--min-width: 16rem;
}
</style>
