<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";

import { linked, TEAM } from "../team";

/**
 * `::avatar-group-count-example`: 8 people with a "+3" that opens the hidden names, a team of 248
 * the app has loaded 8 of, and a count that links to a page with everyone.
 */
const SECTION = "#list-the-hidden-people";
const people = linked(SECTION);
</script>

<template>
	<AvatarGroupExample>
		<div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
			<AvatarGroup label="Team" :people="people" />
			<AvatarGroup label="Company" :people="TEAM" :total="248" />
			<AvatarGroup label="Followers" :people="TEAM" :total="248" :count-href="SECTION" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>
