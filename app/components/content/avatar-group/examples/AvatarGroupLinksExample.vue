<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import Avatar from "~/reference/avatar/Avatar.vue";

import { linked } from "../team";

/**
 * `::avatar-group-links-example`: faces that are links, at `md` and at `xs`, where they stop
 * overlapping, and a group that draws its own link in the `person` slot, as a router's would be.
 */
const people = linked("#leave-room-to-press");
</script>

<template>
	<AvatarGroupExample>
		<div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
			<AvatarGroup label="Reviewers" :people="people" />
			<AvatarGroup label="Watchers" :people="people" size="xs" />
			<AvatarGroup label="Authors" :people="people" :max="3">
				<template #person="{ person }">
					<a class="avatar-group-own-link" :href="person.href">
						<Avatar :alt="person.name" :src="person.src" :initials="person.initials" />
					</a>
				</template>
			</AvatarGroup>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>

<style scoped>
.avatar-group-own-link {
	display: flex;
}
</style>
