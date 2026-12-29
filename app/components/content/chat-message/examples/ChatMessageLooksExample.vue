<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import type { ChatMessageProps } from "~/reference/chat-message/ChatMessage.vue";

/** `::chat-message-looks-example`: the three sizes, each on both sides, with the Avatar that fits. */
const sizes = [
	{ size: "sm", avatar: "xs" },
	{ size: "md", avatar: "sm" },
	{ size: "lg", avatar: "md" },
] as const satisfies Array<{ size: ChatMessageProps["size"]; avatar: string }>;
</script>

<template>
	<ChatMessageExample>
		<div class="grid gap-6">
			<div v-for="{ size, avatar } in sizes" :key="size" class="grid gap-3">
				<ChatMessage :size="size" author="Ada" time="10:41">
					<template #avatar><Avatar :size="avatar" initials="A" /></template>
					This is the {{ size }} size.
				</ChatMessage>
				<ChatMessage :size="size" side="end" author="You" time="10:42">
					<template #avatar><Avatar :size="avatar" initials="Y" /></template>
					And this is it on the end side.
				</ChatMessage>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
