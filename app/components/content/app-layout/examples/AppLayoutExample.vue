<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the App Layout pages, the same as ButtonExample on the
 * Button page: the example, drawn with the reference implementation, above the code that
 * renders it, which is the page's `::framework-switcher`. Nest it with as many colons as the
 * example:
 *
 * ```md
 * ::app-layout-page-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <AppLayout>…</AppLayout>
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="app-layout-example not-prose relative overflow-hidden rounded-md border border-muted"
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

<style src="../site-header.css"></style>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.app-layout-example {
	color-scheme: light;
	color: var(--color--neutral-text);
}
.dark .app-layout-example {
	color-scheme: dark;
}
</style>
