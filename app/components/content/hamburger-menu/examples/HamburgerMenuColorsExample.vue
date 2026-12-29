<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/** `::hamburger-menu-colors-example`: each color on the surface it's for. */
</script>

<template>
	<HamburgerMenuExample>
		<div class="flex flex-wrap items-center gap-6">
			<HamburgerMenu show-label />
			<div class="rounded-md bg-white p-3">
				<HamburgerMenu color="light" show-label />
			</div>
			<div class="rounded-md bg-zinc-900 p-3">
				<HamburgerMenu color="dark" show-label />
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>
