<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import FileUpload from "~/reference/file-upload/FileUpload.vue";

/** `::file-upload-form-example`: one file in a Field, with what its form sends. */
const sent = ref("");
function onSubmit(event: Event) {
	const cv = new FormData(event.target as HTMLFormElement).get("cv");
	sent.value = cv && typeof cv !== "string" ? `cv=${cv.name}, ${cv.size} bytes` : "";
}
</script>

<template>
	<FileUploadExample>
		<form class="flex max-w-md flex-col items-start gap-4" @submit.prevent="onSubmit">
			<Field id="cv" class="w-full" label="Your CV" hint="A PDF, up to 5 MB." required>
				<FileUpload id="cv" name="cv" accept=".pdf" :max-size="5_000_000" />
			</Field>
			<div class="flex gap-2">
				<Button type="submit">Send</Button>
				<Button type="reset" variant="outline" color="neutral">Reset</Button>
			</div>
			<p role="status">
				<code v-if="sent">{{ sent }}</code>
			</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</FileUploadExample>
</template>
