<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";
import Dialog from "~/reference/dialog/Dialog.vue";
import Input from "~/reference/input/Input.vue";

/** `::confirm-dialog-nested-example`: "Discard changes?" over a Dialog that has unsaved ones. */
const open = ref(false);
const saved = ref("Atlas");
const name = ref("Atlas");

function rename() {
	name.value = saved.value;
	open.value = true;
}

function save() {
	saved.value = name.value;
	open.value = false;
}

async function leave() {
	const discard =
		name.value === saved.value ||
		(await confirmDialog({
			title: "Discard changes?",
			description: `The project keeps its name, ${saved.value}.`,
			confirmLabel: "Discard changes",
			cancelLabel: "Keep editing",
			destructive: true,
		}));
	if (discard) {
		open.value = false;
	}
}
</script>

<template>
	<ConfirmDialogExample>
		<ConfirmDialogStage id="nested-example">
			<Button variant="outline" label="Rename project" @click="rename" />
			<Dialog
				id="nested-example-rename"
				size="sm"
				title="Rename project"
				:open="open"
				@close="leave"
			>
				<div class="flex flex-col gap-1.5">
					<label for="nested-example-name" class="text-sm font-medium">Project name</label>
					<Input id="nested-example-name" v-model="name" autocomplete="off" />
				</div>
				<template #actions>
					<Button variant="outline" label="Cancel" @click="leave" />
					<Button color="primary" label="Save name" @click="save" />
				</template>
			</Dialog>
		</ConfirmDialogStage>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>
