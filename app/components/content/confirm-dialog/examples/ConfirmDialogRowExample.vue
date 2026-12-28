<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";

/** `::confirm-dialog-row-example`: deleting a row, and focus on the next one's button, or on the list. */
const ALL = ["brief.pdf", "budget.xlsx", "logo.svg"];
const files = ref([...ALL]);
const list = useTemplateRef<HTMLUListElement>("list");

function remove(file: string) {
	const index = files.value.indexOf(file);
	void confirmDialog({
		title: `Delete ${file}?`,
		description: "Nobody can open it after that, and you can't undo it.",
		confirmLabel: "Delete file",
		cancelLabel: "Keep file",
		destructive: true,
		onConfirm: () => {
			files.value = files.value.filter((name) => name !== file);
		},
		// The row that takes its place, or the last one.
		returnFocus: () => {
			const buttons = list.value?.querySelectorAll("button");
			return buttons?.[Math.min(index, buttons.length - 1)];
		},
	});
}
</script>

<template>
	<ConfirmDialogExample>
		<ConfirmDialogStage id="row-example">
			<ul ref="list" role="list" aria-label="Files" class="confirm-dialog-files">
				<li v-for="file in files" :key="file">
					<span>{{ file }}</span>
					<Button size="sm" color="error" variant="ghost" @click="remove(file)">
						Delete<span class="sr-only"> {{ file }}</span>
					</Button>
				</li>
			</ul>
			<Button
				v-if="!files.length"
				size="sm"
				variant="outline"
				label="Bring the files back"
				@click="files = [...ALL]"
			/>
		</ConfirmDialogStage>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>

<style>
.confirm-dialog-files li {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding-block: 0.5rem;
	border-block-end: 1px solid var(--ui-border-muted);
	font-size: 0.875rem;
}
</style>
