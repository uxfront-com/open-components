<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import type { ChatMessageStatus } from "~/reference/chat-message/ChatMessage.vue";

/**
 * `::chat-message-states-example`: each status, and an edited message. "Try again" goes once it's
 * pressed, so focus moves to its message, which then waits, streams and finishes. The failed message
 * was there when the page loaded, so it has nothing to announce until people try again.
 */
const WAIT = 1500;
const status = ref<ChatMessageStatus>("failed");
const retried = ref(false);
const failed = useTemplateRef<{ $el: HTMLElement }>("failed");
let timer: ReturnType<typeof setTimeout> | undefined;

async function retry() {
	retried.value = true;
	status.value = "waiting";
	timer = setTimeout(() => {
		status.value = "streaming";
		timer = setTimeout(() => (status.value = "done"), WAIT);
	}, WAIT);
	await nextTick();
	failed.value?.$el.focus();
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
	<ChatMessageExample>
		<div class="grid gap-5">
			<ChatMessage author="Claude" :heading-level="4" status="waiting" />
			<ChatMessage author="Claude" :heading-level="4" status="streaming">
				The first step is to
			</ChatMessage>
			<ChatMessage author="Claude" :heading-level="4" status="stopped">
				There are three ways to
			</ChatMessage>
			<ChatMessage
				ref="failed"
				author="Claude"
				:heading-level="4"
				:status="status"
				:announce="retried ? 'status' : undefined"
				:labels="{ failed: 'Couldn\'t reach the server' }"
			>
				<template v-if="status !== 'failed'" #default>Here's the plan for the launch.</template>
				<template v-if="status === 'failed'" #actions>
					<Button size="sm" variant="outline" @click="retry">Try again</Button>
				</template>
			</ChatMessage>
			<ChatMessage author="Ada Lovelace" :heading-level="4" time="10:42" edited>
				Let's meet at three.
			</ChatMessage>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
