<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

import engine from "./engine.svg?url";

/**
 * `::page-hero-content-example`: a heading and a sentence, which is all many pages need, then
 * a hero with every part filled.
 */
</script>

<template>
	<PageHeroExample>
		<PageHero heading="Pattern library" :heading-level="2" size="sm">
			<p>Every card pattern we've punched so far, ready to copy.</p>
		</PageHero>
		<hr class="border-muted" />
		<PageHero heading="Programs for the Analytical Engine" :heading-level="2">
			<template #eyebrow><Badge label="New" color="primary" /></template>
			<p>Write a program on cards, and run it on the Engine.</p>
			<template #actions>
				<Button color="primary" href="#examples">Write a program</Button>
				<Button variant="outline" href="#examples">See how it works</Button>
			</template>
			<template #media><img :src="engine" alt="" width="960" height="600" /></template>
		</PageHero>
		<template v-if="$slots.default" #code><slot /></template>
	</PageHeroExample>
</template>
