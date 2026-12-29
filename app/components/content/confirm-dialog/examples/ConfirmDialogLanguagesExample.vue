<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";

/** `::confirm-dialog-languages-example`: German, with its long words, and Arabic, from right to left. */
function askInGerman() {
	void confirmDialog({
		title: "Benutzerkonto löschen?",
		description:
			"Das Konto und alle Projektdateien werden gelöscht. Das lässt sich nicht rückgängig machen.",
		confirmLabel: "Benutzerkonto löschen",
		destructive: true,
	});
}

function askInArabic() {
	void confirmDialog({
		title: "حذف المشروع؟",
		description: "سيُحذف المشروع وملفاته لدى الجميع. لا يمكن التراجع عن ذلك.",
		confirmLabel: "حذف المشروع",
		destructive: true,
	});
}
</script>

<template>
	<ConfirmDialogExample>
		<div class="flex flex-wrap items-center gap-3">
			<ConfirmDialogStage
				id="german-example"
				lang="de"
				cancel-label="Abbrechen"
				busy-label="Wird bearbeitet"
				error-message="Das hat nicht geklappt. Versuche es noch einmal."
			>
				<Button
					color="error"
					variant="outline"
					label="Benutzerkonto löschen"
					@click="askInGerman"
				/>
			</ConfirmDialogStage>
			<ConfirmDialogStage
				id="arabic-example"
				lang="ar"
				dir="rtl"
				cancel-label="إلغاء"
				busy-label="جارٍ التنفيذ"
				error-message="لم ينجح ذلك. حاول مرة أخرى."
			>
				<Button color="error" variant="outline" label="حذف المشروع" @click="askInArabic" />
			</ConfirmDialogStage>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>
