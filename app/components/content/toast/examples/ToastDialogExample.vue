<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Dialog from "~/reference/dialog/Dialog.vue";
import { toast } from "~/reference/toast/toast";

/**
 * `::toast-dialog-example`: a toast from inside a modal Dialog, which shows and is announced
 * inside it, since the rest of the page is inert, and moves back to the page once it closes.
 */
const open = ref(false);
</script>

<template>
	<ToastExample>
		<Button @click="open = true">Edit profile</Button>
		<Dialog id="toast-edit-profile" title="Edit profile" :open="open" @close="open = false">
			<p>Copy a link people can use to find you.</p>
			<template #actions>
				<Button variant="outline" @click="toast('Link copied', { type: 'success' })"
					>Copy link</Button
				>
				<Button @click="open = false">Done</Button>
			</template>
		</Dialog>
		<template v-if="$slots.default" #code><slot /></template>
	</ToastExample>
</template>
