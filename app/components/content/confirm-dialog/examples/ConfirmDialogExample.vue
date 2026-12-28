<script setup lang="ts">
/**
 * The frame around each live example on the Confirm Dialog pages: the example, drawn with the
 * reference implementation, above the code that renders it, which is the page's
 * `::framework-switcher`. Nest it with as many colons as the example:
 *
 * ```md
 * ::confirm-dialog-row-example
 * ::framework-switcher
 * #vue
 * …
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="not-prose relative rounded-md border border-muted p-6"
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
