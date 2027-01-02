<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import PageHero from "~/reference/page-hero/PageHero.vue";

/** `::page-hero-alignment-example`: the text at the start, in the center and at the end. */
const alignments = ["start", "center", "end"] as const;
</script>

<template>
	<PageHeroExample>
		<div class="divide-y divide-muted">
			<PageHero
				v-for="alignment in alignments"
				:key="alignment"
				heading="Programs for the Analytical Engine"
				:heading-level="2"
				:alignment="alignment"
				size="sm"
			>
				<p>Write a program on cards, and run it on the Engine.</p>
				<template #actions>
					<Button color="primary" href="#alignment">Write a program</Button>
				</template>
			</PageHero>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PageHeroExample>
</template>
