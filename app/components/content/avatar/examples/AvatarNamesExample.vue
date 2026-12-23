<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

import { portrait } from "../photos";

/** `::avatar-names-example`: an avatar beside a name, which is hidden, and one on its own, which has an alt. */
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
			<p class="flex items-center gap-2 text-sm">
				<Avatar :src="portrait(277)" initials="AL" />
				Ada Lovelace
			</p>
			<p class="flex items-center gap-2 text-sm">
				Assigned to
				<Avatar :src="portrait(20)" alt="Grace Hopper" initials="GH" />
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
