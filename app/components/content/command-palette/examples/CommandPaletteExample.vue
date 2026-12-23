<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around each live example on the Command Palette's pages, the same as
 * AccordionExample on the Accordion's: the button that opens the palette, what ran last, and
 * under them the code, which is the page's `::framework-switcher`. Nest it with as many
 * colons as the example:
 *
 * ```md
 * ::command-palette-recent-example
 * ::framework-switcher
 * #vue
 * ```vue
 * <CommandPalette id="commands" :commands="commands" />
 * ```
 * ::
 * ::
 * ```
 *
 * The site's own search opens with ⌘K, so no example uses the palette's default shortcut.
 */
defineProps<{
	/** What the page says once a command has run, like "Duplicate project ran". */
	said?: string;
}>();
</script>

<template>
	<div class="my-5">
		<div
			class="command-palette-example not-prose relative flex flex-col items-center gap-3 rounded-md border border-muted p-6"
			:class="{ 'rounded-b-none border-b-0': $slots.code }"
		>
			<div class="flex flex-wrap items-center justify-center gap-3">
				<slot />
			</div>
			<!-- The palette can't know whether a command worked, so the page says so. -->
			<p role="status" class="min-h-5 text-sm text-muted">{{ said }}</p>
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
.command-palette-example {
	color-scheme: light;
}
.dark .command-palette-example {
	color-scheme: dark;
}
</style>
