<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import type { AvatarGroupPerson, AvatarGroupProps } from "~/reference/avatar-group/AvatarGroup.vue";

import { INITIALS, TEAM } from "../team";

/**
 * `::avatar-group-looks-example`: the colors in both variants, squares, statuses that no face
 * covers, and a card whose color the ring takes.
 */
const colors: Array<NonNullable<AvatarGroupProps["color"]>> = [
	"neutral",
	"primary",
	"light",
	"dark",
];
const variants: Array<NonNullable<AvatarGroupProps["variant"]>> = ["soft", "solid"];

const STATUSES = ["online", "away", "busy", "offline"] as const;
const withStatus: Array<AvatarGroupPerson> = TEAM.slice(0, 4).map((person, index) => ({
	...person,
	status: STATUSES[index],
}));
</script>

<template>
	<AvatarGroupExample>
		<div class="grid justify-items-center gap-5">
			<div
				v-for="variant in variants"
				:key="variant"
				class="flex flex-wrap justify-center gap-x-6 gap-y-3"
			>
				<AvatarGroup
					v-for="color in colors"
					:key="color"
					:label="`Team, ${variant} ${color}`"
					:people="INITIALS.slice(0, 3)"
					:variant="variant"
					:color="color"
				/>
			</div>
			<div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
				<AvatarGroup label="Teams" :people="INITIALS" :max="3" shape="square" />
				<AvatarGroup label="On call" :people="withStatus" size="lg" />
				<div class="avatar-group-team-card">
					<AvatarGroup label="On this card" :people="withStatus" size="lg" :max="3" />
				</div>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>

<style scoped>
.avatar-group-team-card {
	--team-card--background: light-dark(oklch(93% 0.035 277), oklch(34% 0.06 277));

	padding: 1rem;
	border-radius: 0.5rem;
	background-color: var(--team-card--background);
}
.avatar-group-team-card .avatar-group {
	--avatar-group--ring--color: var(--team-card--background);
}
</style>
