<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

/** `::avatar-sizes-example`: the five sizes, whose initials and dot grow with them. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Avatar
				v-for="size in sizes"
				:key="size"
				:size="size"
				alt="Ada Lovelace"
				initials="AL"
				status="online"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
