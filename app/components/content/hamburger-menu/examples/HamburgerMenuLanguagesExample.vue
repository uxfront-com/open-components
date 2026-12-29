<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/** `::hamburger-menu-languages-example`: German, and Arabic from right to left. */
</script>

<template>
	<HamburgerMenuExample>
		<div class="flex flex-wrap items-center gap-6">
			<HamburgerMenu lang="de" label="Menü" show-label />
			<HamburgerMenu lang="ar" dir="rtl" label="القائمة" show-label />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>
