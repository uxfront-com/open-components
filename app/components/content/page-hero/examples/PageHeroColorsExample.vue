<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

/**
 * `::page-hero-colors-example`: a hero that's dark in both color modes. Its `color-scheme` is
 * dark too, so the Buttons in it take the theme's colors for a dark background.
 */
</script>

<template>
	<PageHeroExample>
		<PageHero
			heading="Programs for the Analytical Engine"
			:heading-level="2"
			size="sm"
			class="night"
		>
			<p>Write a program on cards, and run it on the Engine. <a href="#colors">See a card</a></p>
			<template #actions>
				<Button color="primary" href="#colors">Write a program</Button>
				<Button variant="outline" href="#colors">See how it works</Button>
			</template>
		</PageHero>
		<template v-if="$slots.default" #code><slot /></template>
	</PageHeroExample>
</template>

<style scoped>
.night {
	--page-hero--background: oklch(21% 0.034 264.665);
	color-scheme: dark;
}
</style>
