<script setup lang="ts">
import Breadcrumb from "~/reference/breadcrumb/Breadcrumb.vue";
import Link from "~/reference/link/Link.vue";

/** `::breadcrumb-states-example`: a step at rest, on hover and with focus, and the current page, captioned. */
const states = [
	{ caption: "Rest" },
	{ caption: "Hover", class: "breadcrumb-state-hover" },
	{ caption: "Focus", class: "breadcrumb-state-focus" },
	{ caption: "Current page", current: true },
];
const home = { label: "Home", href: "#home" };
const headphones = { label: "Headphones", href: "#headphones" };
const product = { label: "Studio One", href: "#studio-one" };
</script>

<template>
	<BreadcrumbExample>
		<div class="grid w-full max-w-xl gap-x-6 gap-y-5 sm:grid-cols-2">
			<figure
				v-for="state in states"
				:key="state.caption"
				class="flex flex-col items-start gap-1.5"
			>
				<!-- The state is on the middle step, or on the last one when it's the current page. -->
				<Breadcrumb
					:label="`Breadcrumb, ${state.caption.toLowerCase()}`"
					:items="state.current ? [home, headphones] : [home, headphones, product]"
				>
					<template #item="{ item, current }">
						<Link
							variant="standalone"
							:class="item === headphones && state.class"
							:label="item.label"
							:href="item.href"
							:aria-current="current ? 'page' : undefined"
						/>
					</template>
				</Breadcrumb>
				<figcaption class="text-muted text-xs">{{ state.caption }}</figcaption>
			</figure>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</BreadcrumbExample>
</template>

<style>
/* Drawn as they look in each state, from outside the component's layer. */
.breadcrumb-state-hover {
	text-decoration-line: underline;
}
.breadcrumb-state-focus {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
