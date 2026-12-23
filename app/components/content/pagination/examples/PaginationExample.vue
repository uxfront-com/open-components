<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Pagination pages, the same as ButtonExample
 * on the Button page: the example, drawn with the reference implementation, above
 * the code that renders it, which is the page's `::framework-switcher`. Nest it with
 * as many colons as the example:
 *
 * ```md
 * ::pagination-sizes-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <Pagination v-model:page="page" :pages="10" size="sm" />
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="pagination-example not-prose flex flex-col gap-5 rounded-md border border-muted p-6 text-sm"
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
.pagination-example {
	color-scheme: light;
}
.dark .pagination-example {
	color-scheme: dark;
}
</style>
