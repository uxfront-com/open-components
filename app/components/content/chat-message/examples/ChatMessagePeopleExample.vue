<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";

/** `::chat-message-people-example`: two people on two sides, and a second message in a row from one of them. */
</script>

<template>
	<ChatMessageExample>
		<section class="grid gap-4" aria-label="Conversation with Ada">
			<ChatMessage author="Ada Lovelace" time="10:41" datetime="2026-12-29T10:41">
				<template #avatar><Avatar size="sm" initials="AL" /></template>
				Is the report ready?
			</ChatMessage>
			<ChatMessage
				class="-mt-3"
				author="Ada Lovelace"
				continued
				time="10:42"
				datetime="2026-12-29T10:42"
			>
				<template #avatar><Avatar size="sm" initials="AL" /></template>
				No rush, I'm here all day.
			</ChatMessage>
			<ChatMessage author="You" side="end" time="10:43" datetime="2026-12-29T10:43">
				<template #avatar><Avatar size="sm" initials="Y" /></template>
				Nearly. I'll send it before lunch.
			</ChatMessage>
		</section>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
