<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Progress pages, the same as ButtonExample
 * on the Button page: the example, drawn with the reference implementation, above
 * the code that renders it, which is the page's `::framework-switcher`. Nest it with
 * as many colons as the example:
 *
 * ```md
 * ::progress-values-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <Progress label="Photos" :value="45" />
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="progress-example not-prose flex justify-center rounded-md border border-muted p-6 text-sm"
			:class="{ 'rounded-b-none border-b-0': $slots.code }"
		>
			<!-- A bar is as wide as what holds it, so the examples give it a width. -->
			<div class="flex w-full max-w-sm flex-col gap-5">
				<slot />
			</div>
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
.progress-example {
	color-scheme: light;
}
.dark .progress-example {
	color-scheme: dark;
}
</style>
