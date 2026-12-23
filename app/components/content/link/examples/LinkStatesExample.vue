<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-states-example`: a link at rest, and as it looks on hover, with focus and once visited, captioned. */
const states = [
	{ caption: "Rest" },
	{ caption: "Hover", class: "state-hover" },
	{ caption: "Focus", class: "state-focus" },
	{ caption: "Visited, once you press it", class: "state-visited" },
];
</script>

<template>
	<LinkExample>
		<div class="grid w-full max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
			<figure
				v-for="state in states"
				:key="state.caption"
				class="flex flex-col items-start gap-1.5"
			>
				<Link :class="state.class" label="Invoices" href="#invoices" />
				<figcaption class="text-muted text-xs">{{ state.caption }}</figcaption>
			</figure>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>

<style>
/* Drawn as they look in each state, from outside the component's layer. */
.state-hover {
	--link--underline--thickness: 2px;
}
.state-focus {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
/* Browsers ignore variables that :visited sets, so it sets the color itself. */
.state-visited:visited {
	color: var(--color--secondary-text);
}
</style>
