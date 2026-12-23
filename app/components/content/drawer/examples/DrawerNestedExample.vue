<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Dialog from "~/reference/dialog/Dialog.vue";
import type { DialogCloseReason } from "~/reference/dialog/Dialog.vue";
import Drawer from "~/reference/drawer/Drawer.vue";
import Input from "~/reference/input/Input.vue";

/**
 * `::drawer-nested-example`: a drawer whose "Discard changes" button opens a Dialog that
 * asks first. With changes in it, so does every other way out.
 */
const SAVED = "Website redesign";

const open = ref(false);
const asking = ref(false);
const name = ref(SAVED);

function close(reason: DialogCloseReason) {
	// The browser has already closed it for `closed`, so there's nothing left to ask.
	if (reason !== "closed" && name.value !== SAVED) {
		asking.value = true;
	} else {
		open.value = false;
	}
}

// The Dialog closes first, and the drawer after it. While the Dialog is open, the page is
// out of reach, so the drawer couldn't give focus back to the button that opened it.
async function discard() {
	asking.value = false;
	await nextTick();
	open.value = false;
	name.value = SAVED;
}
</script>

<template>
	<DrawerExample>
		<Button variant="outline" @click="open = true">Edit project</Button>
		<Drawer id="nested-project" title="Edit project" :open="open" @close="close">
			<div class="flex flex-col gap-1.5">
				<label for="nested-name" class="text-sm font-medium">Project name</label>
				<Input id="nested-name" v-model="name" autocomplete="off" />
			</div>
			<template #actions>
				<Button variant="outline" @click="asking = true">Discard changes</Button>
				<Button color="primary" @click="open = false">Save changes</Button>
			</template>
		</Drawer>
		<Dialog
			id="nested-discard"
			role="alertdialog"
			size="sm"
			title="Discard changes?"
			description="The project keeps the name it had."
			:open="asking"
			@close="asking = false"
		>
			<template #actions>
				<Button variant="outline" @click="asking = false">Keep editing</Button>
				<Button color="error" @click="discard">Discard changes</Button>
			</template>
		</Dialog>
		<template v-if="$slots.default" #code><slot /></template>
	</DrawerExample>
</template>
