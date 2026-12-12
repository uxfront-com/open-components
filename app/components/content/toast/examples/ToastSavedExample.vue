<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { toast } from "~/reference/toast/toast";

/**
 * `::toast-saved-example`: a Save button that confirms with a toast, while the page keeps
 * saying when it last saved, so the toast can close on its own.
 */
const saved = ref<string>();

function save() {
	saved.value = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	toast("Changes saved", { type: "success" });
}
</script>

<template>
	<ToastExample>
		<div class="flex flex-wrap items-center gap-3">
			<Button @click="save">Save</Button>
			<p class="text-sm">{{ saved ? `Last saved at ${saved}` : "Not saved yet" }}</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToastExample>
</template>
