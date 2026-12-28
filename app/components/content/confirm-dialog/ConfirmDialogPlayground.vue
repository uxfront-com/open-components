<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { confirmDialog } from "~/reference/confirm-dialog/confirm";
import type { ConfirmDialogOptions } from "~/reference/confirm-dialog/confirm";
import type { ConfirmDialogProps } from "~/reference/confirm-dialog/ConfirmDialog.vue";

/**
 * Pick what a question has and how its action goes, ask it, and see what it answered. The code is
 * the call that asks, or for Astro, the page that does.
 *
 * ```md
 * ::confirm-dialog-playground
 * ::
 * ```
 */
const ACTIONS = ["none", "works", "fails"] as const;
const SIZES: Array<NonNullable<ConfirmDialogProps["size"]>> = ["sm", "md", "lg"];
const DURATION = 1500;

const title = ref("Delete Atlas?");
const description = ref(
	"This deletes the project and its 12 files for everyone. You can't undo it.",
);
const confirmLabel = ref("Delete project");
const cancelLabel = ref("Keep project");
const destructive = ref(true);
const action = ref<(typeof ACTIONS)[number]>("none");
const size = ref(SIZES[0]);
const answer = ref("Nothing asked yet");

const ERROR = "Atlas is still here. Try again.";

const options = computed<ConfirmDialogOptions>(() => ({
	title: title.value,
	description: description.value,
	confirmLabel: confirmLabel.value,
	cancelLabel: cancelLabel.value,
	destructive: destructive.value,
	...(action.value !== "none" && { onConfirm: run, errorMessage: ERROR }),
}));

async function run() {
	await new Promise((resolve) => {
		setTimeout(resolve, DURATION);
	});
	if (action.value === "fails") {
		throw new Error("503");
	}
}

async function ask() {
	answer.value = "Waiting";
	answer.value = String(await confirmDialog(options.value));
}

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

const page = () =>
	[
		"---",
		'import Button from "../components/Button.astro";',
		"---",
		"",
		`<h1>${title.value}</h1>`,
		description.value && `<p>${description.value}</p>`,
		'<form method="post">',
		`  <Button href="/projects/atlas" variant="outline">${cancelLabel.value || "Cancel"}</Button>`,
		`  <Button type="submit"${destructive.value ? ' color="error"' : ' color="primary"'}>${confirmLabel.value}</Button>`,
		"</form>",
	]
		.filter((line) => line !== "" || description.value)
		.join("\n");

const call = () =>
	[
		"const yes = await confirmDialog({",
		`  title: ${JSON.stringify(title.value)},`,
		description.value && `  description: ${JSON.stringify(description.value)},`,
		`  confirmLabel: ${JSON.stringify(confirmLabel.value)},`,
		cancelLabel.value && `  cancelLabel: ${JSON.stringify(cancelLabel.value)},`,
		destructive.value && "  destructive: true,",
		action.value !== "none" && "  onConfirm: () => deleteProject(),",
		action.value !== "none" && `  errorMessage: ${JSON.stringify(ERROR)},`,
		"});",
	]
		.filter(Boolean)
		.join("\n");

const code = computed(() => (framework.value === "astro" ? page() : call()));
const language = computed(() => {
	if (framework.value === "astro") {
		return "astro";
	}
	return framework.value === "vanilla" ? "js" : "ts";
});
</script>

<template>
	<div class="not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-1 items-end gap-3 border-b border-muted p-4 sm:grid-cols-2">
			<UFormField label="Title" size="sm">
				<UInput v-model="title" class="w-full" />
			</UFormField>
			<UFormField label="Description" size="sm">
				<UInput v-model="description" class="w-full" />
			</UFormField>
			<UFormField label="Confirm label" size="sm">
				<UInput v-model="confirmLabel" class="w-full" />
			</UFormField>
			<UFormField label="Cancel label" size="sm">
				<UInput v-model="cancelLabel" class="w-full" />
			</UFormField>
			<UFormField label="Action" size="sm">
				<USelect v-model="action" :items="[...ACTIONS]" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="SIZES" class="w-full" />
			</UFormField>
			<USwitch v-model="destructive" label="Destructive" size="sm" />
		</div>

		<ConfirmDialogStage
			id="playground-question"
			:size="size"
			class="flex min-h-32 flex-col items-center justify-center gap-3 p-6"
		>
			<Button
				:color="destructive ? 'error' : 'primary'"
				variant="outline"
				label="Ask"
				@click="ask"
			/>
			<p role="status" class="text-sm">Answer: <code>{{ answer }}</code></p>
		</ConfirmDialogStage>

		<ProsePre
			:code="code"
			:language="language"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>
