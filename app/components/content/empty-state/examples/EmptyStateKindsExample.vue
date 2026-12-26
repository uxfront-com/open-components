<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./EmptyStatePicture.vue";

/**
 * `::empty-state-kinds-example`: the five kinds, there on load, so none of them is announced.
 * They differ only in their words, their picture and their action.
 */
</script>

<template>
	<EmptyStateExample>
		<div class="grid gap-3 sm:grid-cols-2">
			<EmptyState heading="No projects yet">
				<template #media><EmptyStatePicture name="folder" /></template>
				Projects hold your team's work.
				<template #actions><Button size="sm">Add project</Button></template>
			</EmptyState>
			<EmptyState heading="No projects match">
				<template #media><EmptyStatePicture name="search" /></template>
				Check the spelling, or try fewer words.
				<template #actions><Button size="sm" variant="outline">Clear search</Button></template>
			</EmptyState>
			<EmptyState heading="You're all caught up">
				<template #media><EmptyStatePicture name="check" /></template>
				New notifications show up here.
			</EmptyState>
			<EmptyState heading="You need access to billing">
				<template #media><EmptyStatePicture name="lock" /></template>
				Ada Lovelace owns this team and can give it to you.
				<template #actions><Button size="sm" variant="outline">Ask for access</Button></template>
			</EmptyState>
			<EmptyState heading="Projects didn't load">
				<template #media><EmptyStatePicture name="cloud" /></template>
				Check your connection, then try again.
				<template #actions><Button size="sm" variant="outline">Try again</Button></template>
			</EmptyState>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>
