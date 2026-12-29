<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import { announce } from "~/reference/button/announce";
import Button from "~/reference/button/Button.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

import ChatMessageCopy from "./ChatMessageCopy.vue";

/** `::chat-message-actions-example`: "Copy" and a menu on each of three messages, named after the message. */
const messages = [
	{ id: "actions-1", author: "Ada", whose: "Ada's", time: "10:41", text: "Is the report ready?" },
	{ id: "actions-2", author: "Ada", whose: "Ada's", time: "10:42", text: "No rush." },
	{ id: "actions-3", author: "You", whose: "your", time: "10:43", text: "It's in your inbox." },
];
</script>

<template>
	<ChatMessageExample>
		<div class="grid gap-4">
			<ChatMessage
				v-for="(message, index) in messages"
				:key="message.id"
				:author="message.author"
				:heading-level="4"
				:continued="message.author === messages[index - 1]?.author"
				:side="message.author === 'You' ? 'end' : 'start'"
				:time="message.time"
			>
				<template #avatar><Avatar size="sm" :initials="message.author.slice(0, 1)" /></template>
				{{ message.text }}
				<template #actions>
					<ChatMessageCopy
						:label="`Copy ${message.whose} message from ${message.time}`"
						:text="message.text"
					/>
					<Button
						size="xs"
						variant="ghost"
						icon-only
						:label="`More for ${message.whose} message from ${message.time}`"
						aria-haspopup="menu"
						:popovertarget="message.id"
					>
						<template #leading>
							<svg viewBox="0 0 24 24" fill="currentColor">
								<path
									d="M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"
								/>
							</svg>
						</template>
					</Button>
					<DropdownMenu :id="message.id">
						<DropdownMenuItem @select="announce('Pinned')">Pin</DropdownMenuItem>
						<DropdownMenuItem @select="announce('Marked as unread')"
							>Mark as unread</DropdownMenuItem
						>
					</DropdownMenu>
				</template>
			</ChatMessage>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
