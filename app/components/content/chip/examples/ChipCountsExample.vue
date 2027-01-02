<script setup lang="ts">
import { announce } from "~/reference/button/announce";
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-counts-example`: a count that a button clears, a capped one and a button with none. */
const unread = ref(5);

function toggle() {
	unread.value = unread.value ? 0 : 5;
	announce(unread.value ? "5 unread notifications" : "No unread notifications");
}
</script>

<template>
	<ChipExample>
		<Chip color="error" :label="unread ? String(unread) : undefined">
			<Button
				variant="outline"
				icon-only
				:label="unread ? `Notifications, ${unread} unread` : 'Notifications'"
			>
				<template #leading><UIcon name="i-lucide-bell" mode="svg" /></template>
			</Button>
		</Chip>
		<Chip color="error" label="99+">
			<Button variant="outline" icon-only label="Inbox, 99+ unread">
				<template #leading><UIcon name="i-lucide-inbox" mode="svg" /></template>
			</Button>
		</Chip>
		<Chip color="error">
			<Button variant="outline" icon-only label="Chat">
				<template #leading><UIcon name="i-lucide-message-circle" mode="svg" /></template>
			</Button>
		</Chip>
		<Button
			variant="soft"
			:label="unread ? 'Mark notifications as read' : 'Mark notifications as unread'"
			@click="toggle"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
