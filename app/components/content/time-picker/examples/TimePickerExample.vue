<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Time Picker page, the same as ButtonExample on the Button
 * page: the example, drawn with the reference implementation, above the code that renders it,
 * which is the page's `::framework-switcher`. Nest it with as many colons as the example:
 *
 * ```md
 * ::time-picker-sizes-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <TimePicker id="meeting" size="sm" />
 * ```
 * ::
 * ::
 * ```
 */
</script>

<template>
	<div class="my-5">
		<div
			class="time-picker-example not-prose rounded-md border border-muted p-4 text-sm"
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
.time-picker-example {
	color-scheme: light;
}
.dark .time-picker-example {
	color-scheme: dark;
}
</style>
