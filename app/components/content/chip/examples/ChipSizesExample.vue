<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-sizes-example`: the five sizes, as counts and as dots. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
</script>

<template>
	<ChipExample>
		<div class="flex flex-wrap items-center justify-center gap-6">
			<Chip v-for="size in sizes" :key="size" :size="size" label="99+">
				<Button variant="outline" size="lg" icon-only :label="`Inbox, 99+ unread, ${size}`">
					<template #leading><UIcon name="i-lucide-inbox" mode="svg" /></template>
				</Button>
			</Chip>
		</div>
		<div class="flex flex-wrap items-center justify-center gap-6">
			<Chip v-for="size in sizes" :key="size" :size="size" dot>
				<Button variant="outline" size="lg" icon-only :label="`Updates, new, ${size}`">
					<template #leading><UIcon name="i-lucide-gift" mode="svg" /></template>
				</Button>
			</Chip>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
