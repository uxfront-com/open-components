<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";

import { TEAM } from "../team";

/** `::avatar-group-plain-example`: a plain count, in a link to the team's page. */
</script>

<template>
	<AvatarGroupExample>
		<div class="flex justify-center">
			<a class="avatar-group-team-link" href="#use-a-plain-count-with-care">
				<span>Design team</span>
				<AvatarGroup label="Members" :people="TEAM" :max="4" size="sm" plain />
			</a>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>

<style scoped>
.avatar-group-team-link {
	display: inline-flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.75rem;
	padding: 0.5rem 0.75rem;
	border-radius: 0.5rem;
	color: var(--color--neutral-text);
	font-weight: 500;
	text-decoration: underline;
	text-underline-offset: 0.2em;
}
.avatar-group-team-link:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
