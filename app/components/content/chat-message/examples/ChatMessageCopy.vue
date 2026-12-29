<script setup lang="ts">
import { announce } from "~/reference/button/announce";
import Button from "~/reference/button/Button.vue";

/** The "Copy" action in the Chat Message's examples. It's named after its message, and says how it went. */
const { text } = defineProps<{ label: string; text: string }>();

const COPIED_FOR = 2000;
const copied = ref(false);

async function copy() {
	try {
		await navigator.clipboard.writeText(text);
	} catch {
		announce("Couldn't copy");
		return;
	}
	copied.value = true;
	announce("Copied");
	setTimeout(() => (copied.value = false), COPIED_FOR);
}
</script>

<template>
	<Button size="xs" variant="ghost" icon-only :label="label" @click="copy">
		<template #leading>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path v-if="copied" d="m5 12.5 4.5 4.5L19 7.5" />
				<path v-else d="M9 9h11v11H9ZM15 5V4H4v11h1" />
			</svg>
		</template>
	</Button>
</template>
