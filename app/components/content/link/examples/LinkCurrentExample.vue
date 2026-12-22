<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-current-example`: a menu whose link to the current page has `aria-current="page"`. */
const pages = [
	{ label: "Profile", href: "#profile" },
	{ label: "Billing", href: "#billing", current: true },
	{ label: "Notifications", href: "#notifications" },
];
</script>

<template>
	<LinkExample>
		<nav aria-label="Account">
			<ul class="flex flex-wrap gap-x-6 gap-y-2">
				<li v-for="page in pages" :key="page.href">
					<Link
						variant="standalone"
						:label="page.label"
						:href="page.href"
						:aria-current="page.current ? 'page' : undefined"
					/>
				</li>
			</ul>
		</nav>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
