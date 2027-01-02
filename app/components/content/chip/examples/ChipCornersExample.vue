<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-corners-example`: the four corners, and an inset one in a box that cuts off what overflows. */
const positions = ["top-start", "top-end", "bottom-start", "bottom-end"] as const;
</script>

<template>
	<ChipExample>
		<Chip v-for="position in positions" :key="position" :position="position" label="5">
			<Button variant="outline" icon-only :label="`Inbox, 5 unread, ${position}`">
				<template #leading><UIcon name="i-lucide-inbox" mode="svg" /></template>
			</Button>
		</Chip>
		<div class="overflow-hidden rounded-lg">
			<Chip inset label="5">
				<Button variant="soft" size="xl" label="Inbox, 5 unread" />
			</Chip>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
