<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import type { AlertType } from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a type and the parts it has, and see the reference Alert and its code, in the framework
 * picked in the Framework select. It's there on load, so it has no `announce`.
 *
 * ```md
 * ::alert-playground
 * ::
 * ```
 */
const type = ref<AlertType>("success");
const heading = ref(true);
const actions = ref(false);
const closable = ref(false);

const types: Array<AlertType> = ["info", "success", "warning", "error"];

// Words for each type, the kind each is for.
const COPY: Record<AlertType, { heading: string; message: string; action: string }> = {
	info: {
		heading: "A new version is ready",
		message: "Reload the page to get it.",
		action: "Reload",
	},
	success: {
		heading: "Payment received",
		message: "Your plan is active.",
		action: "See your plan",
	},
	warning: {
		heading: "Storage is almost full",
		message: "You've used 9.5 of your 10 GB.",
		action: "Upgrade",
	},
	error: {
		heading: "Payment failed",
		message: "Your bank declined the card. Try another one.",
		action: "Change card",
	},
};

// The word said before the text, which Vanilla writes out. `info` has none.
const WORDS: Record<AlertType, string> = {
	info: "",
	success: "Success",
	warning: "Warning",
	error: "Error",
};
const copy = computed(() => COPY[type.value]);

// Close removes the alert, as an app would, and focus goes to the button that brings it back.
const open = ref(true);
const reopen = useTemplateRef<InstanceType<typeof Button>>("reopen");
async function close() {
	open.value = false;
	await nextTick();
	(reopen.value?.$el as HTMLElement | undefined)?.focus();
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

// How each framework listens for `close`. Astro and Vanilla do it from a script, on the button.
const CLOSE = new Map<string, string>(
	Object.entries({
		react: "closable onClose={close}",
		vue: 'closable @close="close"',
		svelte: "closable onclose={close}",
		angular: 'closable (close)="close()"',
		solid: "closable onClose={close}",
		astro: "closable",
	}),
);

// How each framework fills the `actions` slot from inside the tags. React and Solid use a prop.
const ACTIONS = new Map<string, (label: string) => string>(
	Object.entries({
		vue: (label: string) =>
			`<template #actions><Button size="sm" variant="outline">${label}</Button></template>`,
		svelte: (label: string) =>
			`{#snippet actions()}<Button size="sm" variant="outline">${label}</Button>{/snippet}`,
		angular: (label: string) =>
			`<button appButton actions size="sm" variant="outline">${label}</button>`,
		astro: (label: string) =>
			`<Button slot="actions" size="sm" variant="outline">${label}</Button>`,
	}),
);

// The alert, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	const { heading: title, message, action } = copy.value;

	if (fw === "vanilla") {
		const word = WORDS[type.value];
		return [
			`<div class="alert" data-type="${type.value}">`,
			'  <svg data-slot="icon" aria-hidden="true">…</svg>',
			'  <div data-slot="content">',
			word && `    <span data-slot="type">${word}: </span>`,
			heading.value && `    <p data-slot="heading">${title}</p>`,
			`    <div data-slot="body">${message}</div>`,
			"  </div>",
			actions.value && '  <div data-slot="actions">',
			actions.value &&
				`    <button class="button" type="button" data-variant="outline" data-color="neutral" data-size="sm"><span data-slot="label">${action}</span></button>`,
			actions.value && "  </div>",
			closable.value &&
				'  <button class="button" type="button" data-variant="ghost" data-color="neutral" data-size="xs" data-icon-only data-slot="close">…</button>',
			"</div>",
		]
			.filter(Boolean)
			.join("\n");
	}

	const jsx = fw === "react" || fw === "solid";
	const [open, end] = fw === "angular" ? ["<div appAlert", "</div>"] : ["<Alert", "</Alert>"];
	const props = [
		type.value !== "info" && `type="${type.value}"`,
		heading.value && `heading="${title}"`,
		closable.value && CLOSE.get(fw),
		jsx && actions.value && `actions={<Button size="sm" variant="outline">${action}</Button>}`,
	].filter(Boolean);
	return [
		`${[open, ...props].join(" ")}>`,
		`  ${message}`,
		actions.value && ACTIONS.has(fw) && `  ${ACTIONS.get(fw)?.(action)}`,
		end,
	]
		.filter(Boolean)
		.join("\n");
});
</script>

<template>
	<div class="alert-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Type" size="sm">
				<USelect v-model="type" :items="types" class="w-full" />
			</UFormField>
			<USwitch v-model="heading" label="Heading" size="sm" />
			<USwitch v-model="actions" label="Action" size="sm" />
			<USwitch v-model="closable" label="Closable" size="sm" />
		</div>

		<div class="grid min-h-32 items-center p-6">
			<Alert
				v-if="open"
				:type="type"
				:heading="heading ? copy.heading : undefined"
				:closable="closable"
				@close="close"
			>
				{{ copy.message }}
				<template v-if="actions" #actions>
					<Button size="sm" variant="outline">{{ copy.action }}</Button>
				</template>
			</Alert>
			<div v-else class="flex justify-center">
				<Button ref="reopen" variant="outline" @click="open = true">Show the alert again</Button>
			</div>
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
.alert-playground {
	color-scheme: light;
}
.dark .alert-playground {
	color-scheme: dark;
}
</style>
