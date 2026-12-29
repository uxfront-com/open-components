<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import ToolbarSeparator from "~/reference/toolbar/ToolbarSeparator.vue";
import Tooltip from "~/reference/tooltip/Tooltip.vue";

const groups = [
	[
		{ label: "Zoom in", icon: "i-lucide-zoom-in" },
		{ label: "Zoom out", icon: "i-lucide-zoom-out" },
	],
	[
		{ label: "Rotate left", icon: "i-lucide-rotate-ccw" },
		{ label: "Rotate right", icon: "i-lucide-rotate-cw" },
	],
];

/** `::toolbar-vertical-example`: a column of icon-only tools, whose tooltips show their names. */
</script>

<template>
	<ToolbarExample>
		<Toolbar label="Canvas" orientation="vertical">
			<template v-for="(tools, index) in groups" :key="index">
				<ToolbarSeparator v-if="index" />
				<Tooltip
					v-for="{ label, icon } in tools"
					:key="label"
					v-slot="{ trigger }"
					:label="label"
					type="label"
					placement="end"
				>
					<Button v-bind="trigger" :label="label" variant="ghost" icon-only>
						<template #leading><UIcon :name="icon" mode="svg" /></template>
					</Button>
				</Tooltip>
			</template>
		</Toolbar>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>
