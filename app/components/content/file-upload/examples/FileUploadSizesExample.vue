<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadProps } from "~/reference/file-upload/FileUpload.vue";

/** `::file-upload-sizes-example`: the same file in the five sizes. */
const sizes: Array<NonNullable<FileUploadProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const file = { id: "cv", name: "cv.pdf", size: 240_000 };
</script>

<template>
	<FileUploadExample>
		<div class="flex max-w-md flex-col gap-5">
			<Field
				v-for="size in sizes"
				:id="`cv-${size}`"
				:key="size"
				:label="`Your CV, ${size}`"
				:size="size"
			>
				<FileUpload :id="`cv-${size}`" :files="[file]" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
