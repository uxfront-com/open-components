<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Checkbox from "~/reference/checkbox/Checkbox.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";

const messages = ref(["Invoice for May", "Team lunch on Friday", "Your ticket was answered"]);
const selected = ref<Array<string>>([]);
const status = ref("");
const list = useTemplateRef<HTMLUListElement>("list");

function select(message: string, isOn: boolean) {
	selected.value = isOn
		? [...selected.value, message]
		: selected.value.filter((other) => other !== message);
	const count = selected.value.length;
	status.value = count ? `${count} selected. The actions are before the list.` : "None selected.";
}

// The toolbar goes with the selection, and people were in it. So focus goes to the list, where
// a key that's still held presses nothing.
async function finish(done: string, isRemoved = true) {
	if (isRemoved) {
		messages.value = messages.value.filter((message) => !selected.value.includes(message));
	}
	selected.value = [];
	status.value = done;
	await nextTick();
	list.value?.focus();
}

/**
 * `::toolbar-selection-example`: a list with checkboxes, and a toolbar that comes with the first
 * one that's checked. The status is in the page from the start, and its text comes later.
 */
</script>

<template>
	<ToolbarExample>
		<div class="toolbar-selection grid w-full max-w-sm gap-3">
			<p role="status" class="toolbar-selection-status text-sm text-muted">{{ status }}</p>
			<!-- Its space is there from the start, so the list doesn't move as it comes and goes. -->
			<div class="toolbar-selection-bar">
				<Toolbar v-if="selected.length" label="Selected messages">
					<Button size="sm" variant="outline" @click="finish(`${selected.length} moved.`)"
						>Move</Button
					>
					<Button size="sm" variant="outline" @click="finish(`${selected.length} archived.`)"
						>Archive</Button
					>
					<Button
						size="sm"
						variant="outline"
						color="error"
						@click="finish(`${selected.length} deleted.`)"
						>Delete</Button
					>
					<ToolbarSeparator />
					<Button size="sm" variant="ghost" @click="finish('None selected.', false)">Clear</Button>
				</Toolbar>
			</div>
			<ul ref="list" tabindex="-1" aria-label="Messages" class="grid gap-3 rounded-md">
				<li v-for="message in messages" :key="message">
					<Checkbox
						:checked="selected.includes(message)"
						@update:checked="select(message, $event ?? false)"
						>{{ message }}</Checkbox
					>
				</li>
				<li v-if="!messages.length" class="text-sm text-muted">No messages left</li>
			</ul>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>

<style scoped>
.toolbar-selection-status {
	min-height: 1.25rem;
}
.toolbar-selection-bar {
	min-height: 2.75rem;
}
.toolbar-selection ul:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 4px;
}
</style>
