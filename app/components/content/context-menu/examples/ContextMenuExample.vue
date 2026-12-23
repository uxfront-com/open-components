<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Context Menu page, the same as ButtonExample
 * on the Button page: the example, drawn with the reference implementation, above the code
 * that renders it, which is the page's `::framework-switcher`. Nest it with as many colons
 * as the example. Under the example, it says what the last action was, for examples with
 * nothing real to act on:
 *
 * ```md
 * ::context-menu-native-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <ContextMenu id="page-menu" area="pages" label="Page actions">…</ContextMenu>
 * ```
 * ::
 * ::
 * ```
 */
const { ran = "" } = defineProps<{
	/** What people last ran, like "Rename on report.pdf". */
	ran?: string;
}>();
</script>

<template>
	<div class="my-5">
		<div
			class="context-menu-example not-prose relative flex flex-col items-center gap-3 rounded-md border border-muted p-4"
			:class="{ 'rounded-b-none border-b-0': $slots.code }"
		>
			<slot />
			<p role="status" class="min-h-5 text-sm text-muted">{{ ran && `You ran ${ran}` }}</p>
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
.context-menu-example {
	color-scheme: light;
}
.dark .context-menu-example {
	color-scheme: dark;
}
</style>
