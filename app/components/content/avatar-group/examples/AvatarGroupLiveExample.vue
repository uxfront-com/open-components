<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import Button from "~/reference/button/Button.vue";

import { linked } from "../team";

/**
 * `::avatar-group-live-example`: people who join and leave. With focus on a face, the first one
 * leaves after a few seconds, so people can see where focus goes. A button that has nothing left
 * to do is `aria-disabled`, since `disabled` would take its focus away.
 */
const DELAY = 3000;
const ALL = linked("#keep-peoples-place");

const people = ref(ALL.slice(0, 6));
const waiting = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const away = computed(() => ALL.find((person) => !people.value.includes(person)));

function join() {
	if (away.value) {
		people.value = [...people.value, away.value];
	}
}
function leave() {
	people.value = people.value.slice(1);
}
function leaveSoon() {
	if (waiting.value) {
		return;
	}
	waiting.value = true;
	timer = setTimeout(() => {
		waiting.value = false;
		leave();
	}, DELAY);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
	<AvatarGroupExample>
		<div class="grid justify-items-center gap-4">
			<div class="flex min-h-10 items-center">
				<AvatarGroup label="In this call" :people="people" :max="4" />
			</div>
			<div class="flex flex-wrap justify-center gap-2">
				<Button size="sm" variant="outline" :aria-disabled="!away || undefined" @click="join"
					>Someone joins</Button
				>
				<Button
					size="sm"
					variant="outline"
					:aria-disabled="!people.length || undefined"
					@click="leave"
					>The first leaves</Button
				>
				<Button
					size="sm"
					variant="outline"
					:aria-disabled="!people.length || waiting || undefined"
					@click="leaveSoon"
					>The first leaves in 3 seconds</Button
				>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>
