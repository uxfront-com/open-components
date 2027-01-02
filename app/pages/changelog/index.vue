<script setup lang="ts">
import { changelogLinks } from "~/lib/changelog";

// Every entry, newest first, with its notes in full. The page is prerendered, so
// search engines, in-page search and readers without JavaScript all see them.
const { data: entries } = await useAsyncData("changelog", () =>
	queryCollection("changelog").order("date", "DESC").all(),
);

const title = "Changelog";
const description =
	"Everything new in Open Components, from new guidelines to new components, and what each one means for you and your agents.";

useSeo({ title, description, type: "website" });
defineOgImage("Docs.takumi", { headline: "Open Components", title, description });
</script>

<template>
	<ChangelogPage :title="title" :description="description">
		<ChangelogEntry
			v-for="entry in entries"
			:key="entry.path"
			:entry="entry"
			:badge="entry.category"
			locale="en-GB"
			:links="changelogLinks(entry)"
			listed
		/>
	</ChangelogPage>
</template>
