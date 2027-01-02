<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-colors-example`: the seven colors in both variants, each as a count and as a dot. */
const colors = ["primary", "secondary", "neutral", "success", "info", "warning", "error"] as const;
const variants = ["solid", "soft"] as const;
</script>

<template>
	<ChipExample>
		<div
			v-for="variant in variants"
			:key="variant"
			class="flex flex-wrap items-center justify-center gap-x-5 gap-y-4"
		>
			<template v-for="color in colors" :key="color">
				<Chip :color="color" :variant="variant" label="5">
					<Button
						variant="outline"
						size="sm"
						icon-only
						:label="`Inbox, 5 unread, ${color} ${variant}`"
					>
						<template #leading><UIcon name="i-lucide-inbox" mode="svg" /></template>
					</Button>
				</Chip>
				<Chip :color="color" :variant="variant" dot>
					<Button
						variant="outline"
						size="sm"
						icon-only
						:label="`Updates, new, ${color} ${variant}`"
					>
						<template #leading><UIcon name="i-lucide-gift" mode="svg" /></template>
					</Button>
				</Chip>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
