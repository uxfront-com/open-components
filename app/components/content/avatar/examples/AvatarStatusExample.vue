<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

/** `::avatar-status-example`: the four statuses, each with its shape and its word. */
const people = [
	{ alt: "Ada Lovelace", initials: "AL", status: "online" },
	{ alt: "Grace Hopper", initials: "GH", status: "away" },
	{ alt: "Alan Turing", initials: "AT", status: "busy" },
	{ alt: "Mary Jackson", initials: "MJ", status: "offline" },
] as const;
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Avatar v-for="person in people" :key="person.status" v-bind="person" size="lg" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
