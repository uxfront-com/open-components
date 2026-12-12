<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import { toast } from "~/reference/toast/toast";
import type { ToastType } from "~/reference/toast/toast";

import "~/reference/button/tokens.css";

/**
 * Pick a type and whether it has an action, then show a toast from the reference Toaster,
 * and see its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::toast-playground
 * ::
 * ```
 */
const type = ref<ToastType>("success");
const action = ref(false);

const types: Array<ToastType> = ["info", "success", "warning", "error"];

// A message for each type, the kind each is for.
const MESSAGES: Record<ToastType, string> = {
	info: "A new version is ready",
	success: "Changes saved",
	warning: "Storage is almost full",
	error: "Couldn't sync, retrying",
};
const message = computed(() => MESSAGES[type.value]);

function show() {
	toast(message.value, {
		type: type.value,
		action: action.value ? { label: "Undo", onAction: () => {} } : undefined,
	});
}

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const LANGUAGES = new Map<string, string>(
	Object.entries({
		react: "tsx",
		vue: "vue",
		svelte: "svelte",
		angular: "angular-html",
		solid: "tsx",
		astro: "astro",
		vanilla: "html",
	}),
);

// The call, with only the options that differ from the defaults, then the button that makes
// it, the way you'd write it in each framework. Astro and Vanilla call it from a script.
const code = computed(() => {
	const fw = framework.value;
	const quote = fw === "vue" || fw === "angular" ? "'" : '"';
	const options = [
		type.value !== "info" && `type: ${quote}${type.value}${quote}`,
		action.value && `action: { label: ${quote}Undo${quote}, onAction: undo }`,
	].filter(Boolean);
	const call = `toast(${quote}${message.value}${quote}${options.length ? `, { ${options.join(", ")} }` : ""})`;

	switch (fw) {
		case "vue":
			return `<Button @click="${call}">Show toast</Button>`;
		case "svelte":
			return `<Button onclick={() => ${call}}>Show toast</Button>`;
		case "angular":
			return `<button appButton (click)="${call}">Show toast</button>`;
		case "astro":
		case "vanilla":
			return [
				'<button class="button" type="button" id="show-toast">Show toast</button>',
				"<script>",
				'  document.getElementById("show-toast").addEventListener("click", () =>',
				`    ${call},`,
				"  );",
				// Split, so it doesn't end this component's own script.
				"</" + "script>",
			].join("\n");
		default:
			return `<Button onClick={() => ${call}}>Show toast</Button>`;
	}
});
</script>

<template>
	<div class="toast-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4">
			<UFormField label="Type" size="sm">
				<USelect v-model="type" :items="types" class="w-full" />
			</UFormField>
			<USwitch v-model="action" label="Undo action" size="sm" />
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<Button @click="show">Show toast</Button>
		</div>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.toast-playground,
.toast-example {
	color-scheme: light;
}
.dark .toast-playground,
.dark .toast-example {
	color-scheme: dark;
}
</style>
