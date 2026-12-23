<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

import { BROKEN_PHOTO, portrait } from "../photos";

/** `::avatar-own-image-example`: an `<img>` in the image slot, and one that fails and falls back too. */
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Avatar alt="Ada Lovelace" initials="AL" size="lg">
				<template #image>
					<img :src="portrait(277)" alt="" referrerpolicy="no-referrer" fetchpriority="low" />
				</template>
			</Avatar>
			<Avatar alt="Grace Hopper" initials="GH" size="lg">
				<template #image>
					<img :src="BROKEN_PHOTO" alt="" referrerpolicy="no-referrer" fetchpriority="low" />
				</template>
			</Avatar>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
