<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import { fileOf } from "~/reference/file-upload/files";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

import { beach, forest } from "../pictures";

/** `::file-upload-images-example`: a small picture beside each name, for the ones people add too. */
const files = ref<Array<FileUploadItem>>([
	{ id: "beach", name: "beach.jpg", size: 2_400_000, image: beach },
	{ id: "forest", name: "forest.jpg", size: 3_100_000, image: forest },
]);

/** A picture 96px on its short side, small enough for a list of twenty. */
async function thumbnail(file: File) {
	const picture = await createImageBitmap(file);
	const scale = 96 / Math.min(picture.width, picture.height);
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(picture.width * scale);
	canvas.height = Math.round(picture.height * scale);
	canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
	picture.close();
	return canvas.toDataURL("image/webp", 0.8);
}

async function onFiles(next: Array<FileUploadItem>) {
	const known = new Set(files.value.map(({ id }) => id));
	files.value = next;
	for (const { id } of next.filter((item) => !known.has(item.id))) {
		const file = fileOf(id);
		// A picture the browser can't draw goes without one.
		const image = file && (await thumbnail(file).catch(() => undefined));
		files.value = files.value.map((item) => (item.id === id ? { ...item, image } : item));
	}
}
</script>

<template>
	<FileUploadExample>
		<Field id="album" class="max-w-md" label="Album" hint="Images, up to 10 MB each.">
			<FileUpload
				id="album"
				:files="files"
				accept="image/*"
				multiple
				:max-size="10_000_000"
				@update:files="onFiles"
			/>
		</Field>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
