<script setup lang="ts">
import Splitter from "~/reference/splitter/Splitter.vue";

import { LANGUAGES } from "../files";

/** `::splitter-languages-example`: German, and Persian, right to left and with its own digits. */
const languages = (["de-DE", "fa-IR"] as const).map((locale) => ({ locale, ...LANGUAGES[locale] }));
</script>

<template>
	<SplitterExample>
		<div class="grid gap-6">
			<Splitter
				v-for="language in languages"
				:key="language.locale"
				:lang="language.locale"
				:dir="language.dir"
				:locale="language.locale"
				:labels="language.labels"
				:label="language.label"
				foldable="start"
				:value="40"
			>
				<template #start><SplitterFiles :locale="language.locale" /></template>
				<template #end><SplitterText :locale="language.locale" /></template>
			</Splitter>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SplitterExample>
</template>
