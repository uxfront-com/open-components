<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";

/** `::tabs-icons-example`: an icon before each label, and a count that makes sense when it's read. */
const tabs = [
	{ value: "inbox", label: "Inbox" },
	{ value: "sent", label: "Sent" },
	{ value: "archive", label: "Archive" },
];
const icons = new Map([
	["inbox", "i-lucide-inbox"],
	["sent", "i-lucide-send"],
	["archive", "i-lucide-archive"],
]);
const text = new Map([
	["inbox", "Three messages you haven't read."],
	["sent", "Everything you sent."],
	["archive", "Messages you're done with."],
]);
</script>

<template>
	<TabsExample>
		<Tabs id="mail" label="Mail" :tabs="tabs">
			<template #leading="{ tab }"><UIcon :name="icons.get(tab.value)!" mode="svg" /></template>
			<template #tab="{ tab }">
				{{ tab.label }}
				<span v-if="tab.value === 'inbox'" class="tabs-count"
					>3 <span class="sr-only">unread</span></span
				>
			</template>
			<template #panel="{ tab }">
				<p>{{ text.get(tab.value) }}</p>
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>

<style>
/* A stand-in for the Badge, until it has its page. */
.tabs-count {
	min-width: 1.25rem;
	padding-inline: 0.375rem;
	border: 1px solid transparent;
	border-radius: 999px;
	background-color: color-mix(in srgb, currentColor 10%, transparent);
	font-size: 0.75rem;
	text-align: center;
}
</style>
