<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { toast } from "~/reference/toast/toast";

/**
 * `::toast-queue-example`: three toasts in quick succession, then a fourth that waits its turn,
 * each announced in order as it shows.
 */
const MESSAGES = ["Changes saved", "3 files uploaded", "Link copied", "Project shared"];
// Close enough together that a screen reader is still reading the first as the next arrives.
const GAP = 150;

function burst() {
	MESSAGES.forEach((message, index) => setTimeout(() => toast(message), index * GAP));
}
</script>

<template>
	<ToastExample>
		<Button @click="burst">Show four in a row</Button>
		<template v-if="$slots.default" #code><slot /></template>
	</ToastExample>
</template>
