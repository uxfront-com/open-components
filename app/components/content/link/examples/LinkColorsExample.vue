<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-colors-example`: a `primary` link, and a `neutral` one in the color of the text around it. */
</script>

<template>
	<LinkExample>
		<div class="flex flex-col gap-3">
			<p>Read <Link label="how billing works" href="#how-billing-works" /> before you upgrade.</p>
			<p class="text-muted text-xs">
				By upgrading, you agree to the
				<Link color="neutral" label="terms of service" href="#terms-of-service" />.
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
