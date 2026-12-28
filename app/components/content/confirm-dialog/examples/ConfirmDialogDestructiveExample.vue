<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";

/** `::confirm-dialog-destructive-example`: a destructive question beside an ordinary one. */
const answer = ref("");

async function remove() {
	const yes = await confirmDialog({
		title: "Delete Atlas?",
		description: "This deletes the project and its 12 files for everyone. You can't undo it.",
		confirmLabel: "Delete project",
		cancelLabel: "Keep project",
		destructive: true,
	});
	answer.value = yes ? "Atlas would be gone now." : "Nothing changed.";
}

async function send() {
	const yes = await confirmDialog({
		title: "Send the invoice to Ada?",
		description: "Ada gets an email with invoice 204, for €1,200. You can't take it back.",
		confirmLabel: "Send invoice",
		cancelLabel: "Not yet",
	});
	answer.value = yes ? "The invoice would be on its way." : "Nothing was sent.";
}
</script>

<template>
	<ConfirmDialogExample>
		<ConfirmDialogStage id="destructive-example" class="flex flex-wrap items-center gap-3">
			<Button color="error" variant="outline" label="Delete project" @click="remove" />
			<Button variant="outline" label="Send invoice" @click="send" />
			<p role="status" class="text-sm">{{ answer }}</p>
		</ConfirmDialogStage>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>
