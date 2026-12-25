<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import type { AvatarGroupProps } from "~/reference/avatar-group/AvatarGroup.vue";

import { TEAM } from "../team";

/** `::avatar-group-sizes-example`: the five sizes, from `xs` to `xl`. */
const sizes: Array<NonNullable<AvatarGroupProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
</script>

<template>
	<AvatarGroupExample>
		<div class="grid justify-items-center gap-4">
			<AvatarGroup
				v-for="size in sizes"
				:key="size"
				:label="`Team, ${size}`"
				:people="TEAM"
				:size="size"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>
