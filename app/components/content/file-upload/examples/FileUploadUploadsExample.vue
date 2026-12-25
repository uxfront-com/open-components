<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

/**
 * `::file-upload-uploads-example`: three uploads, one that fails the first time, and any file people
 * add. A timer stands in for the server, so nothing leaves the page.
 */
const photos = (): Array<FileUploadItem> => [
	{ id: "beach", name: "beach.jpg", size: 2_400_000 },
	{ id: "forest", name: "forest.jpg", size: 3_100_000 },
	{ id: "city", name: "city.jpg", size: 1_800_000 },
];
const files = ref(photos());
/** How far the first try at each file gets, for the one that fails. */
const failsAt = new Map([["forest", 60]]);
const timers = new Map<string, ReturnType<typeof setInterval>>();

const update = (id: string, change: Partial<FileUploadItem>) => {
	files.value = files.value.map((item) => (item.id === id ? { ...item, ...change } : item));
};

function stop(id: string) {
	clearInterval(timers.get(id));
	timers.delete(id);
}

function send(id: string) {
	stop(id);
	let progress = 0;
	update(id, { status: "uploading", progress, error: undefined });
	const timer = setInterval(() => {
		progress += 5 + Math.round(Math.random() * 10);
		if (progress >= (failsAt.get(id) ?? Infinity)) {
			failsAt.delete(id);
			stop(id);
			update(id, { status: "error", error: "The connection was lost" });
		} else if (progress >= 100) {
			stop(id);
			update(id, { status: "done", progress: undefined });
		} else {
			update(id, { progress });
		}
	}, 300);
	timers.set(id, timer);
}

function sendAll() {
	files.value = photos();
	failsAt.set("forest", 60);
	files.value.forEach(({ id }) => send(id));
}

// Files people add go out at once.
function onFiles(next: Array<FileUploadItem>) {
	const known = new Set(files.value.map(({ id }) => id));
	files.value = next;
	next.filter(({ id }) => !known.has(id)).forEach(({ id }) => send(id));
}

onBeforeUnmount(() => [...timers.keys()].forEach(stop));
</script>

<template>
	<FileUploadExample>
		<div class="flex max-w-md flex-col items-start gap-4">
			<Field
				id="uploads"
				class="w-full"
				label="Photos"
				hint="Nothing leaves this page: a timer stands in for the server."
			>
				<FileUpload
					id="uploads"
					:files="files"
					multiple
					@update:files="onFiles"
					@cancel="stop"
					@retry="send"
				/>
			</Field>
			<Button size="sm" @click="sendAll">Upload the three photos</Button>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
