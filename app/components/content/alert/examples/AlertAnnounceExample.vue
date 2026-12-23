<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

/**
 * `::alert-announce-example`: an alert that was there on load, which says nothing, and two
 * buttons that show a polite alert and an urgent one. Each press makes a new alert, by its
 * key, since changing one that's showing isn't announced.
 */
const update = ref(0);
const offline = ref(0);
</script>

<template>
	<AlertExample>
		<Alert>We're down for maintenance on Sunday, from 2 to 4 AM.</Alert>
		<div class="flex flex-wrap gap-2">
			<Button variant="outline" @click="update += 1">Check for updates</Button>
			<Button variant="outline" @click="offline += 1">Lose the connection</Button>
		</div>
		<Alert v-if="update" :key="update" announce="polite" heading="A new version is ready"
			>Reload the page to get it.</Alert
		>
		<Alert v-if="offline" :key="offline" type="error" announce="assertive" heading="You're offline"
			>Changes you make now won't be saved.</Alert
		>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>
