<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

/** `::avatar-looks-example`: the four colors in both variants, as people, then as teams. */
const colors = ["neutral", "primary", "light", "dark"] as const;
const variants = ["soft", "solid"] as const;
</script>

<template>
	<AvatarExample>
		<div class="grid grid-cols-4 gap-4 sm:grid-cols-8">
			<template v-for="variant in variants" :key="variant">
				<Avatar
					v-for="color in colors"
					:key="color"
					:color="color"
					:variant="variant"
					alt="Ada Lovelace"
					initials="AL"
				/>
			</template>
			<template v-for="variant in variants" :key="variant">
				<Avatar
					v-for="color in colors"
					:key="color"
					shape="square"
					:color="color"
					:variant="variant"
					alt="Design Systems"
					initials="DS"
				/>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
