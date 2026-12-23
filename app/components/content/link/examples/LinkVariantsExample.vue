<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-variants-example`: an `inline` link in a sentence, and `standalone` ones in a list of links. */
</script>

<template>
	<LinkExample>
		<div class="flex flex-wrap gap-x-16 gap-y-6">
			<p class="max-w-56">
				Your plan renews in March. Read
				<Link label="how billing works" href="#how-billing-works" /> before you change it.
			</p>
			<nav aria-label="Billing">
				<ul class="flex flex-col">
					<li><Link variant="standalone" label="Invoices" href="#invoices" /></li>
					<li><Link variant="standalone" label="Payment methods" href="#payment-methods" /></li>
					<li><Link variant="standalone" label="Tax details" href="#tax-details" /></li>
				</ul>
			</nav>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
