<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Drawer from "~/reference/drawer/Drawer.vue";
import type { DrawerProps } from "~/reference/drawer/Drawer.vue";

/**
 * `::drawer-sides-example`: a Button for each edge. The content is longer than a phone's
 * screen and its only control is a link at the end, so the sentence at the top takes the
 * focus, and the drawer opens at its start.
 */
type Side = NonNullable<DrawerProps["side"]>;

const sides: Array<{ side: Side; label: string }> = [
	{ side: "start", label: "Start" },
	{ side: "end", label: "End" },
	{ side: "top", label: "Top" },
	{ side: "bottom", label: "Bottom" },
];
const open = ref<Side>();

const changes = [
	{ title: "Dark mode", text: "Pick it under Settings, or let the app follow your system's." },
	{ title: "Faster search", text: "Results show as you type, even in projects with many files." },
	{
		title: "Shared folders",
		text: "Invite people to one folder, without the rest of the project.",
	},
	{ title: "Comments on images", text: "Click a spot on an image to leave a comment right there." },
	{ title: "Weekly summary", text: "Get an email on Monday with what changed the week before." },
	{ title: "Keyboard shortcuts", text: "Press ? on any page to see the ones that work there." },
	{
		title: "Bigger uploads",
		text: "Files can now be up to 2 GB, and an upload survives a reload.",
	},
	{ title: "Version history", text: "Go back to any version of a file from the last 90 days." },
	{ title: "Guest access", text: "Guests can now comment, and you choose which files they see." },
];
</script>

<template>
	<DrawerExample>
		<div class="flex flex-wrap justify-center gap-3">
			<template v-for="{ side, label } in sides" :key="side">
				<Button variant="outline" @click="open = side">{{ label }}</Button>
				<Drawer
					:id="`sides-${side}`"
					title="What's new"
					:side="side"
					:open="open === side"
					@close="open = undefined"
				>
					<div class="flex flex-col gap-4">
						<p tabindex="-1" data-autofocus>Version 2.4 is out, with nine changes.</p>
						<section v-for="change in changes" :key="change.title">
							<h3 class="font-semibold">{{ change.title }}</h3>
							<p>{{ change.text }}</p>
						</section>
						<p><a href="/changelog" class="underline underline-offset-2">Read every release</a></p>
					</div>
					<template #actions>
						<Button @click="open = undefined">Done</Button>
					</template>
				</Drawer>
			</template>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DrawerExample>
</template>
