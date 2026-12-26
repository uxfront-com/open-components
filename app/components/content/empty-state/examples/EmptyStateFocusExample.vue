<script setup lang="ts">
// Nuxt imports these too. The reference's tests mount this example without Nuxt.
import { nextTick, ref, useTemplateRef } from "vue";

import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./EmptyStatePicture.vue";

/**
 * `::empty-state-focus-example`: a list that starts empty. "Add project" takes the Empty State
 * away, so focus goes to the new project's link. Deleting the last one brings it back, so focus
 * goes to its heading. With projects left, it goes to the list's own heading.
 */
interface Project {
	id: string;
	name: string;
}
const projects = ref<Array<Project>>([]);
const section = useTemplateRef<HTMLElement>("section");
let added = 0;

async function add() {
	added += 1;
	projects.value.push({ id: `empty-state-project-${added}`, name: `Project ${added}` });
	await nextTick();
	section.value?.querySelector<HTMLElement>("li:last-child a")?.focus();
}
async function remove(id: string) {
	projects.value = projects.value.filter((project) => project.id !== id);
	await nextTick();
	// The Empty State's heading or the list's, whichever is there now.
	section.value?.querySelector<HTMLElement>("h3")?.focus();
}
</script>

<template>
	<EmptyStateExample>
		<section ref="section" aria-label="Projects">
			<EmptyState v-if="!projects.length" heading="No projects yet" :heading-level="3">
				<template #media><EmptyStatePicture name="folder" /></template>
				Projects hold your team's work.
				<template #actions><Button @click="add">Add project</Button></template>
			</EmptyState>
			<template v-else>
				<div class="flex items-center justify-between gap-3">
					<h3 class="empty-state-list-heading font-semibold" tabindex="-1">Your projects</h3>
					<Button size="sm" variant="outline" @click="add">Add project</Button>
				</div>
				<ul class="mt-3 divide-y divide-muted">
					<li
						v-for="project in projects"
						:id="project.id"
						:key="project.id"
						class="flex items-center justify-between gap-3 py-2"
					>
						<a class="empty-state-list-link" :href="`#${project.id}`">{{ project.name }}</a>
						<Button
							size="sm"
							variant="ghost"
							:aria-label="`Delete ${project.name}`"
							@click="remove(project.id)"
							>Delete</Button
						>
					</li>
				</ul>
			</template>
		</section>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>

<style scoped>
.empty-state-list-link {
	color: var(--color--primary-text);
	text-decoration: underline;
	text-underline-offset: 0.2em;
}
.empty-state-list-heading:focus-visible,
.empty-state-list-link:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
