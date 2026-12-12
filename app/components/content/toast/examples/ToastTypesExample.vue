<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { toast } from "~/reference/toast/toast";
import type { ToastType } from "~/reference/toast/toast";

/**
 * `::toast-types-example`: a toast of each type, each with its own icon shape, and its type said
 * before the message.
 */
const messages: Record<ToastType, string> = {
	info: "A new version is ready",
	success: "Changes saved",
	warning: "Storage is almost full",
	error: "Couldn't sync, retrying",
};
const types = Object.keys(messages) as Array<ToastType>;
</script>

<template>
	<ToastExample>
		<div class="flex flex-wrap gap-2">
			<Button
				v-for="type in types"
				:key="type"
				variant="outline"
				@click="toast(messages[type], { type })"
				>{{ type }}</Button
			>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToastExample>
</template>
