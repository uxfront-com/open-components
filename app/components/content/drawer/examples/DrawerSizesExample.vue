<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Drawer from "~/reference/drawer/Drawer.vue";
import type { DrawerProps } from "~/reference/drawer/Drawer.vue";

/** `::drawer-sizes-example`: a Button that opens a drawer at each size. */
const sizes = ["sm", "md", "lg"] as const satisfies Array<DrawerProps["size"]>;
const open = ref<DrawerProps["size"]>();
</script>

<template>
	<DrawerExample>
		<div class="flex flex-wrap justify-center gap-3">
			<template v-for="size in sizes" :key="size">
				<Button variant="outline" @click="open = size">Open {{ size }}</Button>
				<Drawer
					:id="`sizes-${size}`"
					:title="`A ${size} drawer`"
					:size="size"
					:open="open === size"
					@close="open = undefined"
				>
					<p>It gets as wide as its size allows, and never wider than the screen.</p>
					<template #actions>
						<Button @click="open = undefined">Done</Button>
					</template>
				</Drawer>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DrawerExample>
</template>
