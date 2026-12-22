<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

/** `::alert-content-example`: a message alone, one with a heading, and one with actions. */
</script>

<template>
	<AlertExample>
		<Alert>Invoices are sent on the first of the month.</Alert>
		<Alert type="success" heading="Payment received">Your plan is active.</Alert>
		<Alert type="warning" heading="Storage is almost full">
			You've used 9.5 of your 10 GB.
			<template #actions>
				<Button size="sm" variant="outline">Upgrade</Button>
				<Button size="sm" variant="ghost">See what's using it</Button>
			</template>
		</Alert>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>
