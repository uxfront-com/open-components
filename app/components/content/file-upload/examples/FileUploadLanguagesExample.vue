<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

import { german, persian } from "../labels";

/** `::file-upload-languages-example`: in German, and in Persian from right to left. */
const uploads = [
	{
		id: "files-de",
		locale: "de-DE",
		dir: "ltr",
		label: "Belege",
		error: "Die Verbindung wurde unterbrochen",
		labels: german,
	},
	{
		id: "files-fa",
		locale: "fa-IR",
		dir: "rtl",
		label: "رسیدها",
		error: "ارتباط قطع شد",
		labels: persian,
	},
];
const filesOf = (error: string): Array<FileUploadItem> => [
	{ id: "hotel", name: "hotel.pdf", size: 1_240_000, status: "uploading", progress: 40 },
	{ id: "taxi", name: "taxi.jpg", size: 310_000, status: "error", error },
];
</script>

<template>
	<FileUploadExample>
		<div class="flex max-w-md flex-col gap-6">
			<div
				v-for="{ id, label, dir, locale, labels, error } in uploads"
				:key="id"
				:dir="dir"
				:lang="locale"
			>
				<Field :id="id" :label="label">
					<FileUpload :id="id" :files="filesOf(error)" multiple :locale="locale" :labels="labels" />
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
