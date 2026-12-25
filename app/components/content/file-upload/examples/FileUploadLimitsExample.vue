<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

/**
 * `::file-upload-limits-example`: a type, a size and a count. The button chooses five files, the way
 * the picker does, so people see what's refused without looking for files that break each limit.
 */
const files = ref<Array<FileUploadItem>>([]);
const example = useTemplateRef<HTMLElement>("example");

function chooseFive() {
	const data = new DataTransfer();
	const add = (name: string, type: string, size: number) =>
		data.items.add(new File([new Uint8Array(size)], name, { type }));
	add("receipt.pdf", "application/pdf", 82_000);
	add("notes.txt", "text/plain", 1200);
	add("scan.png", "image/png", 1_340_000);
	add("taxi.jpg", "image/jpeg", 310_000);
	add("hotel.pdf", "application/pdf", 96_000);

	files.value = [];
	const input = example.value?.querySelector<HTMLInputElement>('input[type="file"]');
	if (input) {
		input.files = data.files;
		input.dispatchEvent(new Event("change", { bubbles: true }));
	}
}
</script>

<template>
	<FileUploadExample>
		<div ref="example" class="flex max-w-md flex-col items-start gap-4">
			<Field
				id="receipts"
				class="w-full"
				label="Receipts"
				hint="PDF or images, up to 1 MB each. You can add 2."
			>
				<FileUpload
					id="receipts"
					v-model:files="files"
					accept=".pdf,image/*"
					multiple
					:max-size="1_000_000"
					:max-files="2"
				/>
			</Field>
			<Button variant="outline" color="neutral" size="sm" @click="chooseFive"
				>Choose five files for me</Button
			>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
