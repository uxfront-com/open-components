<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/** `::hamburger-menu-sizes-example`: the three sizes. */
</script>

<template>
	<HamburgerMenuExample>
		<div class="flex flex-wrap items-center gap-6">
			<HamburgerMenu size="sm" show-label />
			<HamburgerMenu size="md" show-label />
			<HamburgerMenu size="lg" show-label />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>
