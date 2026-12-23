<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

/**
 * `::alert-close-example`: closing an alert removes it, and the app moves focus to what comes
 * next, the heading of the section below it. A button brings it back, to try it again.
 */
const open = ref(true);
const files = useTemplateRef<HTMLElement>("files");

function close() {
	open.value = false;
	files.value?.focus();
}
</script>

<template>
	<AlertExample>
		<Alert
			v-if="open"
			type="warning"
			heading="Storage is almost full"
			closable
			close-label="Close storage warning"
			@close="close"
			>You've used 9.5 of your 10 GB.</Alert
		>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h3 ref="files" class="alert-close-heading font-semibold" tabindex="-1">Files</h3>
			<Button v-if="!open" size="sm" variant="outline" @click="open = true"
				>Show the alert again</Button
			>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>

<style scoped>
.alert-close-heading:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
