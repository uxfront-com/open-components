<script setup lang="ts">
import "~/reference/button/tokens.css";

/**
 * The frame around StepperInPlaceExample, which the reference's tests fill in: the example, drawn
 * with the reference implementation, above any code in its `code` slot.
 */
</script>

<template>
	<div class="my-5">
		<div
			class="stepper-example not-prose relative rounded-md border border-muted p-4"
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
.stepper-example {
	color-scheme: light;
}
.dark .stepper-example {
	color-scheme: dark;
}
</style>
