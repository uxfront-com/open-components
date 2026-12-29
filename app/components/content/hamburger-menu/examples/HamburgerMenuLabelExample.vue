<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/** `::hamburger-menu-label-example`: the bars alone, and with the word beside them. */
</script>

<template>
	<HamburgerMenuExample>
		<div class="flex flex-wrap items-center gap-6">
			<HamburgerMenu />
			<HamburgerMenu show-label />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>
