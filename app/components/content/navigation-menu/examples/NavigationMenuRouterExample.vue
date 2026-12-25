<script setup lang="ts">
import NavigationMenu from "~/reference/navigation-menu/NavigationMenu.vue";

import { items } from "./items";

/**
 * `::navigation-menu-router-example`: links that change the page with no load, the way a router's
 * do. The section closes, and the marks move to where people went.
 */
const path = ref("#headphones");
</script>

<template>
	<NavigationMenuExample>
		<NavigationMenu :items="items" label="Shop, with a router" :current="path">
			<template #item="{ item, current }">
				<a
					:href="item.href"
					:aria-current="current ? 'page' : undefined"
					@click.prevent="path = item.href"
					>{{ item.label }}</a
				>
			</template>
		</NavigationMenu>
		<p class="mt-4 text-sm text-muted">You're on <code>{{ path.replace("#", "/") }}</code></p>
		<template v-if="$slots.default" #code><slot /></template>
	</NavigationMenuExample>
</template>
