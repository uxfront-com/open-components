<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Form pages: the example, drawn with the reference
 * implementation, above the code that renders it, which is the page's `::framework-switcher`.
 * Nest it with as many colons as the example:
 *
 * ```md
 * ::form-errors-example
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
			class="form-example not-prose relative rounded-md border border-muted p-6"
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
.form-example {
	color-scheme: light;
}
.dark .form-example {
	color-scheme: dark;
}
.form-example form.form {
	max-width: 26rem;
}
</style>
