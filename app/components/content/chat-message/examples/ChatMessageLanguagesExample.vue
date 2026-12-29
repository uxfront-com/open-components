<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";

/**
 * `::chat-message-languages-example`: a Hebrew message in an English page, an English one in a
 * Hebrew page, where the sides mirror, and a German one with German labels.
 */
const german = { streaming: "Antwortet gerade", edited: "Bearbeitet" };
</script>

<template>
	<ChatMessageExample>
		<div class="grid gap-6">
			<ChatMessage author="Noa" :heading-level="4" time="10:41" lang="he">
				<template #avatar><Avatar size="sm" initials="N" /></template>
				שלום, הדוח מוכן?
			</ChatMessage>
			<div class="grid gap-4" dir="rtl" lang="he">
				<ChatMessage author="נועה" :heading-level="4" time="10:41">
					<template #avatar><Avatar size="sm" initials="נ" /></template>
					הדוח מוכן?
				</ChatMessage>
				<ChatMessage author="את" :heading-level="4" side="end" time="10:42" lang="en">
					<template #avatar><Avatar size="sm" initials="א" /></template>
					Yes, it's in your inbox.
				</ChatMessage>
			</div>
			<div lang="de">
				<ChatMessage author="Claude" :heading-level="4" status="streaming" edited :labels="german">
					<template #avatar><Avatar size="sm" initials="C" /></template>
					Öffne zuerst die Benachrichtigungseinstellungen
				</ChatMessage>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
