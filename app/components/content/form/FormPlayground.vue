<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import type { FormProps } from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { checkEmail, checkName, wait } from "./checks";
import { useExampleForm } from "./useExampleForm";

import "~/reference/button/tokens.css";

/**
 * An invitation to fill in and send. Pick the Form's options and what the server answers, and
 * the code for the picked framework follows.
 *
 * ```md
 * ::form-playground
 * ::
 * ```
 */
const SIZES: Array<NonNullable<FormProps["size"]>> = ["sm", "md", "lg"];
const LEVELS: Array<NonNullable<FormProps["headingLevel"]>> = [2, 3, 4, 5, 6];
const ANSWERS = [
	{ label: "Sends it", value: "sent" },
	{ label: "Refuses the email", value: "email" },
	{ label: "The event is full", value: "full" },
];
const DEFAULT_HEADING = "There's a problem";
const DEFAULT_ERROR_LABEL = "Error";

const size = ref<(typeof SIZES)[number]>("md");
const summary = ref(true);
const heading = ref(DEFAULT_HEADING);
const headingLevel = ref<(typeof LEVELS)[number]>(2);
const errorLabel = ref(DEFAULT_ERROR_LABEL);
const sentStatus = ref("Invitation sent");
const answer = ref("sent");

const { errors, loading, status, errorFor, onCheck, onSubmit } = useExampleForm({
	prefix: "playground",
	checks: () => ({
		name: (data) => checkName(String(data.get("name"))),
		email: (data) => checkEmail(String(data.get("email"))),
	}),
	async send(data) {
		await wait(1200);
		if (answer.value === "email") {
			const message = `${data.get("email")} is already invited. Enter another address.`;
			return [{ name: "email", id: "playground-email", message }];
		}
		if (answer.value === "full") {
			return [{ message: "This event is full. Remove a guest, or pick another day." }];
		}
	},
	sent: "sent",
});
const said = computed(() => (status.value ? sentStatus.value : ""));

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

interface Syntax {
	/** How the framework sets a prop to an expression, and to nothing but its name. */
	bind: (name: string, value: string) => string;
	errors: string;
	loading: string;
	status: string;
	check: string;
	submit: string;
	error: (name: string) => string;
}
const curly = (name: string, value: string) => `${name}={${value}}`;
const errorWith = (call: string) => (name: string) => `error={${call}("${name}")}`;
const SYNTAX = {
	react: {
		bind: curly,
		errors: "errors={errors} onErrorsChange={setErrors}",
		loading: "loading={loading}",
		status: "status={status}",
		check: "onCheck={check}",
		submit: "onSubmit={submit}",
		error: errorWith("errorFor"),
	},
	vue: {
		bind: (name, value) =>
			`:${name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}="${value}"`,
		errors: 'v-model:errors="errors"',
		loading: ':loading="loading"',
		status: ':status="status"',
		check: '@check="check"',
		submit: '@submit.prevent="submit"',
		error: (name) => `:error="errorFor('${name}')"`,
	},
	svelte: {
		bind: curly,
		errors: "bind:errors",
		loading: "{loading}",
		status: "{status}",
		check: "oncheck={check}",
		submit: "onsubmit={submit}",
		error: errorWith("errorFor"),
	},
	angular: {
		bind: (name, value) => `[${name}]="${value}"`,
		errors: '[(errors)]="errors"',
		loading: '[loading]="loading()"',
		status: '[status]="status()"',
		check: '(check)="check($event)"',
		submit: '(submit)="submit($event)"',
		error: (name) => `[error]="errorFor('${name}')"`,
	},
	solid: {
		bind: curly,
		errors: "errors={errors()} onErrorsChange={setErrors}",
		loading: "loading={loading()}",
		status: "status={status()}",
		check: "onCheck={check}",
		submit: "onSubmit={submit}",
		error: errorWith("errorFor"),
	},
} satisfies Record<string, Syntax>;

const text = (name: string, value: string) =>
	framework.value === "vue"
		? `${name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}="${value.replaceAll('"', "&quot;")}"`
		: `${name}="${value.replaceAll('"', "&quot;")}"`;

/** The options that aren't at their defaults, as attributes. */
function options(bind: Syntax["bind"]) {
	return [
		size.value !== "md" && text("size", size.value),
		!summary.value && bind("summary", "false"),
		heading.value !== DEFAULT_HEADING && text("heading", heading.value),
		headingLevel.value !== 2 && bind("headingLevel", String(headingLevel.value)),
		errorLabel.value !== DEFAULT_ERROR_LABEL && text("errorLabel", errorLabel.value),
	].filter((option) => option !== false);
}

const page = () =>
	[
		"---",
		"// The page posts to itself, and comes back with the errors.",
		'const errors = Astro.request.method === "POST" ? await invite(await Astro.request.formData()) : [];',
		"const errorFor = (name) => errors.find((error) => error.name === name)?.message;",
		"---",
		"",
		"<Form",
		'  method="post"',
		"  errors={errors}",
		...options(curly).map((option) => `  ${option}`),
		">",
		'  <Field id="name" label="Name" error={errorFor("name")} required>',
		'    {(control) => <Input name="name" autocomplete="name" {...control} />}',
		"  </Field>",
		'  <Field id="email" label="Email address" error={errorFor("email")} required>',
		'    {(control) => <Input name="email" type="email" autocomplete="email" {...control} />}',
		"  </Field>",
		'  <Button type="submit" color="primary">Send invitation</Button>',
		"</Form>",
	].join("\n");

const markup = () =>
	[
		`<form class="form" novalidate data-size="${size.value}" action="/invite" method="post">`,
		"  <!-- After a failed submit, the summary goes here, as in the DOM contract -->",
		'  <div class="field" data-size="md" data-control="text">',
		'    <label data-slot="label" id="name-label" for="name">Name</label>',
		'    <div class="input" data-size="md">',
		'      <input data-slot="control" type="text" id="name" name="name" autocomplete="name" required />',
		"    </div>",
		"  </div>",
		"  <!-- The email address, the same way -->",
		'  <button class="button" type="submit" data-variant="solid" data-color="primary" data-size="md">',
		'    <span data-slot="label">Send invitation</span>',
		"  </button>",
		'  <p data-slot="status" role="status"></p>',
		"</form>",
	].join("\n");

function component({ bind, errors, loading, status, check, submit, error }: Syntax) {
	const angular = framework.value === "angular";
	const attributes = [errors, loading, status, ...options(bind), check, submit];
	const field = (name: string, label: string, control: string) =>
		angular
			? [
					`  <div appField label="${label}" ${error(name)} required>`,
					`    <div appInput><input id="${name}" ${control} /></div>`,
					"  </div>",
				]
			: [
					`  <Field id="${name}" label="${label}" ${error(name)} required>`,
					...inputLines(control),
					"  </Field>",
				];
	const busy = `${loading} ${text("loadingLabel", "Sending")}`;
	return [
		angular ? "<form appForm" : "<Form",
		...attributes.map((attribute) => `  ${attribute}`),
		">",
		...field("name", "Name", `name="name" ${complete("name")}`),
		...field("email", "Email address", `name="email" type="email" ${complete("email")}`),
		angular
			? `  <button appButton type="submit" color="primary" ${busy}>Send invitation</button>`
			: `  <Button type="submit" color="primary" ${busy}>Send invitation</Button>`,
		angular ? "</form>" : "</Form>",
	].join("\n");
}

const complete = (value: string) =>
	`${framework.value === "react" ? "autoComplete" : "autocomplete"}="${value}"`;

// Svelte and Solid hand the Field's attributes to what's inside it.
function inputLines(control: string) {
	if (framework.value === "svelte") {
		return [
			"    {#snippet children(control)}",
			`      <Input ${control} {...control} />`,
			"    {/snippet}",
		];
	}
	return framework.value === "solid"
		? [`    {(control) => <Input ${control} {...control} />}`]
		: [`    <Input ${control} />`];
}

const LANGUAGES = {
	vue: "vue-html",
	svelte: "svelte",
	angular: "angular-html",
	astro: "astro",
	vanilla: "html",
};
const isIn = <Table extends object>(key: PropertyKey, table: Table): key is keyof Table =>
	key in table;
const language = computed(() =>
	isIn(framework.value, LANGUAGES) ? LANGUAGES[framework.value] : "tsx",
);
const code = computed(() => {
	if (isIn(framework.value, SYNTAX)) {
		return component(SYNTAX[framework.value]);
	}
	return framework.value === "astro" ? page() : markup();
});
</script>

<template>
	<div class="not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-1 items-end gap-3 border-b border-muted p-4 sm:grid-cols-2">
			<UFormField label="Heading" size="sm">
				<UInput v-model="heading" class="w-full" />
			</UFormField>
			<UFormField label="Heading level" size="sm">
				<USelect v-model="headingLevel" :items="LEVELS" class="w-full" />
			</UFormField>
			<UFormField label="Error label" size="sm">
				<UInput v-model="errorLabel" class="w-full" />
			</UFormField>
			<UFormField label="Status" size="sm">
				<UInput v-model="sentStatus" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="SIZES" class="w-full" />
			</UFormField>
			<UFormField label="The server's answer" size="sm">
				<USelect v-model="answer" :items="ANSWERS" class="w-full" />
			</UFormField>
			<USwitch v-model="summary" label="Summary" size="sm" />
		</div>

		<div class="form-example p-6">
			<Form
				id="playground"
				v-model:errors="errors"
				:size="size"
				:loading="loading"
				:status="said"
				:summary="summary"
				:heading="heading"
				:heading-level="headingLevel"
				:error-label="errorLabel"
				@check="onCheck"
				@submit="onSubmit"
			>
				<Field id="playground-name" label="Name" :error="errorFor('name')" required>
					<Input name="name" autocomplete="name" />
				</Field>
				<Field id="playground-email" label="Email address" :error="errorFor('email')" required>
					<Input name="email" type="email" autocomplete="email" />
				</Field>
				<Button type="submit" color="primary" :loading="loading" loading-label="Sending">
					Send invitation
				</Button>
			</Form>
		</div>

		<ProsePre
			:code="code"
			:language="language"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.form-example {
	color-scheme: light;
}
.dark .form-example {
	color-scheme: dark;
}
.form-example form.form {
	max-width: 26rem;
}
</style>
