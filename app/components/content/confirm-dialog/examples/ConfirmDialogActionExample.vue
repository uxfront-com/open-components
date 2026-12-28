<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";

/** `::confirm-dialog-action-example`: an action that takes 2 seconds, fails once, then works. */
const DURATION = 2000;
const answer = ref("");

async function publish() {
	let tries = 0;
	answer.value = "";
	const yes = await confirmDialog({
		title: "Publish version 2.4?",
		description: "Everyone who follows Atlas gets an email. You can't take it back.",
		confirmLabel: "Publish version",
		cancelLabel: "Keep as draft",
		onConfirm: async () => {
			tries += 1;
			await new Promise((resolve) => {
				setTimeout(resolve, DURATION);
			});
			if (tries === 1) {
				throw new Error("503");
			}
		},
		errorMessage: "Version 2.4 is still a draft, since the server didn't answer. Try again.",
	});
	answer.value = yes ? "Version 2.4 is out." : "Version 2.4 is still a draft.";
}
</script>

<template>
	<ConfirmDialogExample>
		<ConfirmDialogStage
			id="action-example"
			busy-label="Publishing"
			class="flex flex-wrap items-center gap-3"
		>
			<Button color="primary" label="Publish version" @click="publish" />
			<p role="status" class="text-sm">{{ answer }}</p>
		</ConfirmDialogStage>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>
