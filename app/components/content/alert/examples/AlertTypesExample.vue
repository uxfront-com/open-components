<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";

/** `::alert-types-example`: an alert of each type, there on load, so none of them is announced. */
</script>

<template>
	<AlertExample>
		<Alert heading="A new version is ready">Reload the page to get it.</Alert>
		<Alert type="success" heading="Payment received">Your plan is active.</Alert>
		<Alert type="warning" heading="Storage is almost full">You've used 9.5 of your 10 GB.</Alert>
		<Alert type="error" heading="Payment failed"
			>Your bank declined the card. Try another one.</Alert
		>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>
