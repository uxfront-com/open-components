<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import { fileOf } from "~/reference/file-upload/files";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

/** `::file-upload-server-example`: two files already on the server, and what Save would tell it. */
const files = ref<Array<FileUploadItem>>([
	{ id: "file-31", name: "contract.pdf", size: 120_000, status: "done" },
	{ id: "file-32", name: "floor-plan.png", size: 860_000, status: "done" },
]);
const removed = ref<Array<string>>([]);
const kept = computed(() => files.value.filter(({ id }) => !fileOf(id)));

/** The names of the files, or the ids, in one line. A form with no new file sends an empty one. */
function list(values: Array<FormDataEntryValue>) {
	const names = values.map((value) => (typeof value === "string" ? value : value.name));
	return names.filter(Boolean).join(", ") || "none";
}

const saved = ref<{ kept: string; removed: string; added: string }>();
function onSubmit(event: Event) {
	const data = new FormData(event.target as HTMLFormElement);
	saved.value = {
		kept: list(data.getAll("kept")),
		removed: list(removed.value),
		added: list(data.getAll("documents")),
	};
}
function onRemove(id: string) {
	if (!fileOf(id)) {
		removed.value.push(id);
	}
}
</script>

<template>
	<FileUploadExample>
		<form class="flex max-w-md flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field id="documents" class="w-full" label="Documents">
				<FileUpload
					id="documents"
					v-model:files="files"
					name="documents"
					multiple
					@remove="onRemove"
				/>
			</Field>
			<input v-for="{ id } in kept" :key="id" type="hidden" name="kept" :value="id" />
			<Button type="submit">Save</Button>
			<dl v-if="saved" class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
				<template v-for="(names, kind) in saved" :key="kind">
					<dt>{{ kind }}</dt>
					<dd>
						<code>{{ names }}</code>
					</dd>
				</template>
			</dl>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
