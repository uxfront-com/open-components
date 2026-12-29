<script setup lang="ts">
import ConfirmDialog from "~/reference/confirm-dialog/ConfirmDialog.vue";
import type { ConfirmDialogProps } from "~/reference/confirm-dialog/ConfirmDialog.vue";

import { activeExample } from "./active";

import "~/reference/button/tokens.css";

/**
 * A place for an example to ask in: its content, and a Confirm Dialog that's in the page from the
 * moment people press or tab into it, until they use another example. An app has one in its layout.
 */
defineProps<ConfirmDialogProps & { id: string; dir?: "ltr" | "rtl"; lang?: string }>();

const me = Symbol("example");
const use = () => (activeExample.value = me);
onBeforeUnmount(() => {
	if (activeExample.value === me) {
		activeExample.value = undefined;
	}
});
</script>

<template>
	<div
		class="confirm-dialog-stage"
		:dir="dir"
		:lang="lang"
		@pointerdown.capture="use"
		@focusin.capture="use"
	>
		<slot />
		<ConfirmDialog
			v-if="activeExample === me"
			:id="id"
			:size="size"
			:cancel-label="cancelLabel"
			:busy-label="busyLabel"
			:error-message="errorMessage"
		/>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.confirm-dialog-stage {
	color-scheme: light;
}
.dark .confirm-dialog-stage {
	color-scheme: dark;
}
</style>
