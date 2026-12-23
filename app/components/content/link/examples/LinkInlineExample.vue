<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-inline-example`: links in a paragraph narrow enough that the second one wraps. */
</script>

<template>
	<LinkExample>
		<p class="max-w-72">
			We email you a receipt after every payment. You can change the address in your
			<Link label="notification settings" href="#notification-settings" />, and read
			<Link label="how long we keep your billing details" href="#billing-details" />
			before you add a card.
		</p>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
