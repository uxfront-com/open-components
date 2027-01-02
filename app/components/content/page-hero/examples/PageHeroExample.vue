<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Page Hero pages, the same as ButtonExample on the
 * Button page: the example, drawn with the reference implementation, above the code that
 * renders it, which is the page's `::framework-switcher`. Nest it with as many colons as the
 * example. Every hero in it is an `<h2>` or lower, since the docs page has its own `<h1>`:
 *
 * ```md
 * ::page-hero-layout-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <PageHero heading="Programs for the Analytical Engine" orientation="horizontal" />
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="page-hero-example not-prose overflow-hidden rounded-md border border-muted"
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
.page-hero-example {
	color-scheme: light;
}
.dark .page-hero-example {
	color-scheme: dark;
}
</style>
