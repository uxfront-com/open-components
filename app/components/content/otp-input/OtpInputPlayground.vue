<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";
import type { OtpInputProps } from "~/reference/otp-input/OtpInput.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a code's length, what it's made of, its groups and its size, and see the reference
 * OTP Input in a Field and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::otp-input-playground
 * ::
 * ```
 */
const length = ref<NonNullable<OtpInputProps["length"]>>(6);
const characters = ref<NonNullable<OtpInputProps["characters"]>>("digits");
const groupSize = ref(0);
const size = ref<NonNullable<OtpInputProps["size"]>>("md");

const LENGTHS = [4, 5, 6, 7, 8, 9, 10];
const CHARACTERS = ["digits", "letters-and-digits"];
const GROUPS = [
	{ label: "None", value: 0 },
	{ label: "2", value: 2 },
	{ label: "3", value: 3 },
	{ label: "4", value: 4 },
];
const SIZES = ["sm", "md", "lg"];

const LABEL = "Security code";
const hint = computed(
	() =>
		`The ${length.value} ${characters.value === "digits" ? "digits" : "letters and digits"} we sent to your phone`,
);

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// The code's language, named the way the page's own examples for each framework name it.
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

/** A number, the way each framework passes one. */
function numberProp(name: string, value: number) {
	if (framework.value === "angular") {
		return `[${name}]="${value}"`;
	}
	const kebab = name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
	return framework.value === "vue" ? `:${kebab}="${value}"` : `${name}={${value}}`;
}

// The OTP Input with only the props that differ from the defaults, the way you'd write it
// in each framework, or for Vanilla, the markup from the DOM contract.
const code = computed(() => {
	const fw = framework.value;
	const field = `id="code" label="${LABEL}" hint="${hint.value}"`;
	if (fw === "vanilla") {
		const digits = characters.value === "digits";
		return [
			'<div class="field" data-size="md" data-control="text">',
			`  <label data-slot="label" for="code">${LABEL}</label>`,
			`  <p data-slot="hint" id="code-hint">${hint.value}</p>`,
			`  <div class="otp-input" data-length="${length.value}" data-size="${size.value}">`,
			...Array.from({ length: length.value }, (_, index) => {
				const cell = index + 1;
				const end = groupSize.value && cell % groupSize.value === 0 && cell < length.value;
				return `    <span data-slot="cell"${end ? " data-group-end" : ""} aria-hidden="true"></span>`;
			}),
			`    <input data-slot="control" type="text" id="code" name="code" inputmode="${digits ? "numeric" : "text"}"`,
			`      autocomplete="one-time-code" autocapitalize="${digits ? "off" : "characters"}" spellcheck="false" dir="ltr"`,
			'      aria-describedby="code-hint" />',
			"  </div>",
			"</div>",
		].join("\n");
	}
	const props = [
		length.value === 6 ? "" : numberProp("length", length.value),
		characters.value === "digits" ? "" : `characters="${characters.value}"`,
		groupSize.value ? numberProp("groupSize", groupSize.value) : "",
		size.value === "md" ? "" : `size="${size.value}"`,
	].filter(Boolean);
	if (fw === "angular") {
		return [
			`<div appField ${field}>`,
			`  <div ${["appOtpInput", ...props].join(" ")}>`,
			'    <input id="code" name="code" />',
			"  </div>",
			"</div>",
		].join("\n");
	}
	const input = `<OtpInput ${['name="code"', ...props].join(" ")}`;
	const control =
		fw === "solid" || fw === "astro" ? `{(control) => ${input} {...control} />}` : `${input} />`;
	return [`<Field ${field}>`, `  ${control}`, "</Field>"].join("\n");
});
</script>

<template>
	<div class="otp-input-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Length" size="sm">
				<USelect v-model="length" :items="LENGTHS" class="w-full" />
			</UFormField>
			<UFormField label="Characters" size="sm">
				<USelect v-model="characters" :items="CHARACTERS" class="w-full" />
			</UFormField>
			<UFormField label="Group size" size="sm">
				<USelect v-model="groupSize" :items="GROUPS" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="SIZES" class="w-full" />
			</UFormField>
		</div>

		<div class="flex min-h-40 items-center justify-center p-6">
			<!-- A new code for a new length or kind, since the one typed before may not fit it. -->
			<Field id="playground-code" :key="`${length} ${characters}`" :label="LABEL" :hint="hint">
				<OtpInput
					name="code"
					:length="length"
					:characters="characters"
					:group-size="groupSize || undefined"
					:size="size"
				/>
			</Field>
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
.otp-input-playground {
	color-scheme: light;
}
.dark .otp-input-playground {
	color-scheme: dark;
}
</style>
