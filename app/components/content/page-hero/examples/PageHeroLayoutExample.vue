<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import engine from "./engine.svg?url";

/**
 * `::page-hero-layout-example`: the image beside the text. People can drag the box's corner to
 * see the two columns become one.
 */
</script>

<template>
	<PageHeroExample>
		<div class="max-w-full resize-x overflow-auto">
			<PageHero
				heading="Programs for the Analytical Engine"
				:heading-level="2"
				orientation="horizontal"
				size="sm"
				class="layout-hero"
			>
				<p>Write a program on cards, and run it on the Engine.</p>
				<template #actions>
					<Button color="primary" href="#layout">Write a program</Button>
				</template>
				<template #media><img :src="engine" alt="" width="960" height="600" /></template>
			</PageHero>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PageHeroExample>
</template>

<style scoped>
/* The docs' column is narrow, so its two columns need less room than a page's. */
.layout-hero {
	--page-hero--column--min-width: 16rem;
}
</style>
