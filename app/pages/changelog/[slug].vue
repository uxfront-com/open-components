<script setup lang="ts">
import { changelogLinks } from "~/lib/changelog";

// One entry, from content/changelog/<slug>.md. /changelog links to each one, and
// the prerender crawler follows those links.
const route = useRoute();
const path = `/changelog/${route.params.slug}`;

const { data: entry } = await useAsyncData(path, () =>
	queryCollection("changelog").path(path).first(),
);

if (!entry.value) {
	throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}

useSeo({
	title: entry.value.title,
	description: entry.value.description,
	publishedAt: entry.value.date,
});
defineOgImage("Docs.takumi", {
	headline: "Changelog",
	title: entry.value.title,
	description: entry.value.description,
});
</script>

<template>
	<ChangelogPage v-if="entry" :back="{ label: 'Back to the changelog', to: '/changelog' }">
		<ChangelogEntry
			:entry="entry"
			:badge="entry.category"
			locale="en-GB"
			:links="changelogLinks(entry)"
		/>
	</ChangelogPage>
</template>
