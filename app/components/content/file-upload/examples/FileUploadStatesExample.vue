<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";

/** `::file-upload-states-example`: one with an error from the server, a disabled one and one people can only look at. */
const contract = { id: "contract", name: "contract.pdf", size: 120_000 };
</script>

<template>
	<FileUploadExample>
		<div class="flex max-w-md flex-col gap-5">
			<Field
				id="state-error"
				label="Your passport"
				error="We couldn't read the photo page. Add a sharper scan."
			>
				<FileUpload id="state-error" accept=".pdf,image/*" />
			</Field>
			<Field id="state-disabled" label="Your visa" disabled>
				<FileUpload id="state-disabled" />
			</Field>
			<Field id="state-readonly" label="Your contract">
				<FileUpload id="state-readonly" :files="[contract]" readonly />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
