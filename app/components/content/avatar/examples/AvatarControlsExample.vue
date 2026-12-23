<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";

import { portrait } from "../photos";

/** `::avatar-controls-example`: a link and a menu button, each around an avatar that names it. */
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-6">
			<a class="avatar-control" href="#put-the-link-or-the-button-around-it">
				<Avatar :src="portrait(20)" alt="Grace Hopper" initials="GH" />
			</a>
			<button
				id="avatar-account-trigger"
				class="avatar-control"
				type="button"
				popovertarget="avatar-account"
				aria-haspopup="menu"
			>
				<Avatar alt="Account, Ada Lovelace" initials="AL" color="primary" />
			</button>
			<DropdownMenu id="avatar-account">
				<DropdownMenuItem>Your profile</DropdownMenuItem>
				<DropdownMenuItem>Settings</DropdownMenuItem>
				<DropdownMenuItem>Sign out</DropdownMenuItem>
			</DropdownMenu>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>

<style scoped>
/* A square box around a round avatar, so all of it is there to press. */
.avatar-control {
	display: inline-flex;
	padding: 0.25rem;
	border-radius: 0.5rem;
	cursor: pointer;
}
.avatar-control:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
