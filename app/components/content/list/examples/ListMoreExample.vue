<script setup lang="ts">
// Nuxt imports these too. The reference's tests mount this example without Nuxt.
import { computed, nextTick, ref, useTemplateRef } from "vue";

import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";

import ListExample from "./ListExample.vue";

/**
 * `::list-more-example`: files that load three at a time. Each press of "Load more" moves focus to
 * the first new row, and the line under the list says how many there are.
 */
const PAGE = 3;
const NAMES = [
	"Budget.xlsx",
	"Contract.pdf",
	"Drawings.zip",
	"Engine.svg",
	"Invoice.pdf",
	"Minutes.docx",
	"Notes.md",
	"Offer.pdf",
];
const FILES = NAMES.map((label, index) => ({ id: `${index}`, label, href: `#${label}` }));

const count = ref(PAGE);
const files = computed(() => FILES.slice(0, count.value));
const section = useTemplateRef<HTMLElement>("section");

async function loadMore() {
	const first = files.value.length;
	count.value = Math.min(first + PAGE, FILES.length);
	// The new rows have to be in the page before one of them can take focus.
	await nextTick();
	const rows = section.value?.querySelectorAll('[data-slot="item"]');
	rows?.[first]?.querySelector<HTMLElement>("a")?.focus();
}
</script>

<template>
	<ListExample>
		<section ref="section">
			<h4 id="list-files" class="px-3 font-semibold">Files</h4>
			<List :items="files" aria-labelledby="list-files" @click.prevent />
			<div class="flex items-center gap-3 px-3 pt-3">
				<p class="text-sm" role="status">{{ files.length }} of {{ FILES.length }} files</p>
				<Button v-if="files.length < FILES.length" size="sm" variant="outline" @click="loadMore"
					>Load more</Button
				>
			</div>
		</section>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
