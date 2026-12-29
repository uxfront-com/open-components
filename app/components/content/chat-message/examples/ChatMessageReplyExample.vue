<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import type { ChatMessageStatus } from "~/reference/chat-message/ChatMessage.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";

/**
 * `::chat-message-reply-example`: a reply that waits, streams and finishes, or stops. Each finished
 * paragraph is an element of its own, so text people select in one stays selected as the next one
 * grows. "Stop" stays in the page when there's nothing to stop, so it never takes focus with it.
 */
interface Message {
	id: number;
	author: string;
	status: ChatMessageStatus;
	paragraphs: Array<string>;
}

const REPLY = [
	"A screen reader reads what's added to a live region. When a reply arrives in pieces, it reads each piece.",
	"So the message says two things: that a reply is on its way, and that it's finished.",
];
const WAIT = 1200;
const WORD = 70;

const question = ref("Why shouldn't a chat be a live region?");
const messages = ref<Array<Message>>([]);
const reply = computed(() => messages.value.at(-1));
const running = computed(
	() => reply.value?.status === "waiting" || reply.value?.status === "streaming",
);
let timer: ReturnType<typeof setTimeout> | undefined;

function ask() {
	const text = question.value.trim();
	if (!text || running.value) {
		return;
	}
	const id = messages.value.length;
	messages.value.push(
		{ id, author: "You", status: "done", paragraphs: [text] },
		{ id: id + 1, author: "Claude", status: "waiting", paragraphs: [] },
	);
	question.value = "";
	const words = REPLY.flatMap((paragraph) =>
		paragraph.split(" ").map((word, index) => ({ word, first: index === 0 })),
	);
	timer = setTimeout(() => write(words), WAIT);
}

function write([next, ...rest]: Array<{ word: string; first: boolean }>) {
	const message = reply.value;
	if (!message) {
		return;
	}
	if (!next) {
		message.status = "done";
		return;
	}
	message.status = "streaming";
	if (next.first) {
		message.paragraphs.push(next.word);
	} else {
		message.paragraphs[message.paragraphs.length - 1] += ` ${next.word}`;
	}
	timer = setTimeout(() => write(rest), WORD);
}

function stop() {
	clearTimeout(timer);
	if (reply.value) {
		reply.value.status = "stopped";
	}
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
	<ChatMessageExample>
		<section class="grid gap-4" aria-label="Conversation with Claude">
			<ChatMessage
				v-for="message in messages"
				:key="message.id"
				:author="message.author"
				:heading-level="4"
				:side="message.author === 'You' ? 'end' : 'start'"
				:status="message.status"
				:announce="message.author === 'You' ? undefined : 'status'"
			>
				<template #avatar>
					<Avatar size="sm" :initials="message.author.slice(0, 1)" />
				</template>
				<p v-for="(paragraph, index) in message.paragraphs" :key="index" class="not-first:mt-2">
					{{ paragraph }}
				</p>
			</ChatMessage>
		</section>
		<form
			class="flex flex-wrap items-end gap-2"
			:class="{ 'mt-4': messages.length }"
			@submit.prevent="ask"
		>
			<Field id="chat-message-question" class="min-w-48 flex-1" label="Ask Claude">
				<Input v-model="question" name="question" autocomplete="off" />
			</Field>
			<Button type="submit">Send</Button>
			<Button variant="outline" :disabled="!running" focusable-when-disabled @click="stop">
				Stop
			</Button>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
