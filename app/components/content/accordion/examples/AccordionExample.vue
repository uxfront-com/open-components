<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Accordion page, the same as ButtonExample
 * on the Button page: the example, drawn with the reference implementation, above
 * the code that renders it, which is the page's `::framework-switcher`. Nest it with
 * as many colons as the example:
 *
 * ```md
 * ::accordion-open-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <Accordion>…</Accordion>
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="accordion-example not-prose relative flex justify-center rounded-md border border-muted p-4"
			:class="{ 'rounded-b-none border-b-0': $slots.code }"
		>
			<slot />
		</div>

		<div
			v-if="$slots.code"
			class="[&>div>pre]:rounded-t-none [&>div]:my-0 [&>p]:my-0 [&>p]:border-x [&>p]:border-muted [&>p]:px-4 [&>p]:py-2"
		>
			<slot name="code" />
		</div>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.accordion-example {
	color-scheme: light;
}
.dark .accordion-example {
	color-scheme: dark;
}
/* The docs' reset takes the underline off links, and a link inside a section's text needs it. */
.accordion-example .accordion a {
	text-decoration: underline;
	text-underline-offset: 0.2em;
}
</style>
