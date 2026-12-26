<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Card from "~/reference/card/Card.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./EmptyStatePicture.vue";

/** `::empty-state-sizes-example`: `sm` in a Card, `md` for a panel and `lg` for a page. */
</script>

<template>
	<EmptyStateExample>
		<div class="grid gap-6">
			<Card as="section" class="mx-auto w-full max-w-xs" heading="Recent activity">
				<EmptyState size="sm" heading="No activity yet">
					<template #media><EmptyStatePicture name="check" /></template>
					What your team does shows up here.
				</EmptyState>
			</Card>
			<EmptyState heading="No projects yet">
				<template #media><EmptyStatePicture name="folder" /></template>
				Projects hold your team's work.
				<template #actions><Button>Add project</Button></template>
			</EmptyState>
			<EmptyState size="lg" heading="No projects yet">
				<template #media><EmptyStatePicture name="folder" /></template>
				Projects hold your team's work.
				<template #actions><Button size="lg">Add project</Button></template>
			</EmptyState>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>
