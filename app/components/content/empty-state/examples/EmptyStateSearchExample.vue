<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";

import EmptyStatePicture from "./EmptyStatePicture.vue";

/**
 * `::empty-state-search-example`: a search that starts with results. The count says how many a
 * search finds, and the Empty State says when it finds none, so each search is heard once. Every
 * search gives it a new key, or a second one that finds nothing would be silent.
 */
const PROJECTS = ["Website redesign", "Spring campaign", "Mobile app", "Annual report"];

const query = ref("");
const search = ref({ words: "", count: 0 });
const results = computed(() => {
	const wanted = search.value.words.toLowerCase();
	return PROJECTS.filter((project) => project.toLowerCase().includes(wanted));
});
const count = computed(() => {
	const found = results.value.length;
	return found ? `${found} ${found === 1 ? "project" : "projects"}` : "";
});

function onSearch() {
	search.value = { words: query.value.trim(), count: search.value.count + 1 };
}
// "Clear search" goes with the Empty State, so focus goes back to the field.
const form = useTemplateRef<HTMLFormElement>("form");
function clear() {
	query.value = "";
	onSearch();
	form.value?.querySelector("input")?.focus();
}
</script>

<template>
	<EmptyStateExample>
		<form ref="form" class="flex items-end gap-2" role="search" @submit.prevent="onSearch">
			<Field id="empty-state-search" class="grow" label="Search projects">
				<Input v-model="query" name="q" type="search" autocomplete="off" />
			</Field>
			<Button type="submit" variant="outline">Search</Button>
		</form>
		<!-- There from the start, so screen readers hear it change. It's empty when nothing matches. -->
		<p class="mt-4 text-sm" role="status">{{ count }}</p>
		<ul v-if="results.length" class="mt-2 divide-y divide-muted text-sm">
			<li v-for="project in results" :key="project" class="py-2">{{ project }}</li>
		</ul>
		<EmptyState
			v-else
			:key="search.count"
			:heading="`No projects match “${search.words}”`"
			announce="polite"
		>
			<template #media><EmptyStatePicture name="search" /></template>
			Check the spelling, or try fewer words.
			<template #actions>
				<Button size="sm" variant="outline" @click="clear">Clear search</Button>
			</template>
		</EmptyState>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>
