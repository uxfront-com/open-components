<script setup lang="ts">
import Placeholder from "~/reference/placeholder/Placeholder.vue";

/**
 * `::placeholder-page-example`: a small page wireframe, with a header, a picture and a sidebar
 * nobody has built yet, around a heading and a sentence that are real. The heading is an `<h4>`
 * here, since it's inside the docs page's own outline.
 */
</script>

<template>
	<PlaceholderExample>
		<div class="grid w-full max-w-2xl gap-4 sm:grid-cols-[3fr_1fr]">
			<Placeholder label="Logo, navigation and search" class="sm:col-span-2" />
			<div class="flex flex-col gap-3">
				<Placeholder label="Photo of the team" class="aspect-video" />
				<h4 class="text-lg font-semibold">Meet the team</h4>
				<p>We're twelve people in four time zones.</p>
			</div>
			<Placeholder label="Open roles" class="min-h-24" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</PlaceholderExample>
</template>
