<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

import { BROKEN_PHOTO, portrait } from "../photos";

/** `::avatar-fallback-example`: a photo, one that fails, initials, and the icon. */
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Avatar :src="portrait(277)" alt="Ada Lovelace" initials="AL" size="lg" />
			<Avatar :src="BROKEN_PHOTO" alt="Grace Hopper" initials="GH" size="lg" />
			<Avatar alt="Alan Turing" initials="AT" size="lg" />
			<Avatar alt="Guest" size="lg" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
