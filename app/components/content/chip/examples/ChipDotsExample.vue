<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-dots-example`: a dot on a whole button, and one on the icon inside a button. */
</script>

<template>
	<ChipExample>
		<Chip dot>
			<Button variant="outline" icon-only label="Notifications, new">
				<template #leading><UIcon name="i-lucide-bell" mode="svg" /></template>
			</Button>
		</Chip>
		<Button variant="outline">
			<template #leading>
				<Chip dot size="xs"><UIcon name="i-lucide-gift" mode="svg" class="size-full" /></Chip>
			</template>
			Updates<span class="sr-only">, new</span>
		</Button>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
