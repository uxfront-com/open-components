<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-shapes-example`: a count on a square button and on a round avatar. */
</script>

<template>
	<ChipExample>
		<Chip color="error" label="5">
			<Button variant="outline" size="lg" icon-only label="Inbox, 5 unread">
				<template #leading><UIcon name="i-lucide-inbox" mode="svg" /></template>
			</Button>
		</Chip>
		<Chip color="error" shape="circle" label="3">
			<Avatar alt="Ada Lovelace, 3 unread messages" initials="AL" size="lg" />
		</Chip>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
