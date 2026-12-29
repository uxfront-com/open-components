<script setup lang="ts">
import HamburgerMenu from "~/reference/hamburger-menu/HamburgerMenu.vue";

/**
 * `::hamburger-menu-list-example`: a list in place. The browser opens it from `popovertarget`,
 * and its `toggle` event keeps the bars in step.
 */
const open = ref(false);
const id = useId();
const links = [
	{ label: "Products", href: "#products" },
	{ label: "Pricing", href: "#pricing" },
	{ label: "Support", href: "#support" },
];

// The pages don't exist, so a link closes the list, as it does with a router, and stays here.
function follow(event: MouseEvent) {
	event.preventDefault();
	(event.currentTarget as HTMLElement).closest<HTMLElement>("[popover]")?.hidePopover();
}
</script>

<template>
	<HamburgerMenuExample>
		<nav aria-label="Shop" class="flex">
			<HamburgerMenu v-model:open="open" :aria-controls="id" :popovertarget="id" />
			<ul
				:id="id"
				class="hamburger-menu-example-list"
				popover="auto"
				role="list"
				@toggle="open = $event.newState === 'open'"
			>
				<li v-for="link in links" :key="link.href">
					<a :href="link.href" @click="follow">{{ link.label }}</a>
				</li>
			</ul>
		</nav>
		<template v-if="$slots.default" #code><slot /></template>
	</HamburgerMenuExample>
</template>

<style scoped>
.hamburger-menu-example-list {
	min-width: 12rem;
	padding: 0.5rem;
	border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	border-radius: 0.5rem;
	background: Canvas;
	color: CanvasText;
	font-size: 0.875rem;
	list-style: none;
}
/* Under its button. A browser that doesn't know position-area shows it in the middle of the screen. */
@supports (position-area: bottom) {
	.hamburger-menu-example-list {
		inset: auto;
		margin: 0.25rem 0 0;
		position-area: self-block-end span-self-inline-end;
		position-try-fallbacks: flip-block;
	}
}
.hamburger-menu-example-list a {
	display: block;
	padding: 0.5rem 0.75rem;
	border-radius: 0.25rem;
}
.hamburger-menu-example-list a:hover {
	text-decoration: underline;
}
.hamburger-menu-example-list a:focus-visible {
	outline: 2px solid var(--color--focus);
}
</style>
