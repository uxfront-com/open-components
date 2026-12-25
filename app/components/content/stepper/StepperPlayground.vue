<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperProps, StepperStep } from "~/reference/stepper/Stepper.vue";

import "~/reference/button/tokens.css";

/**
 * A checkout of links. Pick its direction, its size, the step people are on and what the Address
 * step says, and see the reference Stepper and its code, in the framework picked in the Framework
 * select. The page takes the links' clicks, as a router does, so nobody leaves it.
 *
 * ```md
 * ::stepper-playground
 * ::
 * ```
 */
const orientations: Array<NonNullable<StepperProps["orientation"]>> = ["horizontal", "vertical"];
const sizes: Array<NonNullable<StepperProps["size"]>> = ["sm", "md", "lg"];
const statuses = ["none", "done", "error"] as const;
const places = [
	{ value: "cart", label: "Cart" },
	{ value: "address", label: "Address" },
	{ value: "delivery", label: "Delivery" },
	{ value: "payment", label: "Payment" },
];

const orientation = ref<NonNullable<StepperProps["orientation"]>>("horizontal");
const size = ref<NonNullable<StepperProps["size"]>>("md");
const value = ref("delivery");
const status = ref<(typeof statuses)[number]>("done");
const optional = ref(false);
const narrow = ref(false);

const steps = computed<Array<StepperStep>>(() => [
	{ value: "cart", label: "Cart", href: "/checkout/cart", status: "done" },
	{
		value: "address",
		label: "Address",
		href: "/checkout/address",
		status: status.value === "none" ? undefined : status.value,
	},
	{
		value: "delivery",
		label: "Delivery",
		href: "/checkout/delivery",
		optional: optional.value || undefined,
		reachable: true,
	},
	{ value: "payment", label: "Payment", href: "/checkout/payment" },
]);

// The steps have no pages here, and the site's build follows every link, so these go to a fragment.
const demoSteps = computed(() =>
	steps.value.map((step) => ({ ...step, href: `#stepper-${step.value}` })),
);

// What a router does: it takes the link's click, and the page it goes to is the current step.
function onClick(event: MouseEvent) {
	const link = (event.target as Element).closest("a");
	if (link) {
		event.preventDefault();
		value.value = link.hash.replace("#stepper-", "");
	}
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

const stepLines = computed(() =>
	steps.value.map((step) => {
		const props = [
			`value: "${step.value}"`,
			`label: "${step.label}"`,
			`href: "${step.href}"`,
			step.status && `status: "${step.status}"`,
			step.optional && "optional: true",
			step.reachable && "reachable: true",
		].filter(Boolean);
		return `  { ${props.join(", ")} },`;
	}),
);

const component = computed(() => {
	const extra = [
		orientation.value !== "horizontal" && ` orientation="${orientation.value}"`,
		size.value !== "md" && ` size="${size.value}"`,
	]
		.filter(Boolean)
		.join("");
	switch (framework.value) {
		case "vue":
			return `<Stepper label="Checkout" :steps="steps" model-value="${value.value}"${extra} />`;
		case "angular":
			return `<div appStepper label="Checkout" [steps]="steps" value="${value.value}"${extra}></div>`;
		default:
			return `<Stepper label="Checkout" steps={steps} value="${value.value}"${extra} />`;
	}
});

const words = (step: StepperStep, isCurrent: boolean) =>
	[
		step.optional && "optional",
		step.status === "error" && "needs a fix",
		step.status === "done" && "done",
		!step.status && !isCurrent && "not done yet",
		isCurrent && "current step",
	]
		.filter(Boolean)
		.join(", ");
const vanillaCode = () => {
	const at = steps.value.findIndex((step) => step.value === value.value);
	const problems = steps.value
		.map((step) =>
			step.status === "error" ? ` <span data-slot="problem">${step.label}, needs a fix</span>` : "",
		)
		.join("");
	const items = steps.value.flatMap((step, index) => {
		const isCurrent = index === at;
		const reachable = step.reachable ?? Boolean(step.status);
		const tag = reachable ? "a" : "span";
		const item = `<li data-slot="step" data-status="${step.status ?? "todo"}"${isCurrent ? " data-current" : ""}${step.optional ? " data-optional" : ""}>`;
		const open = `<${tag} data-slot="control"${reachable ? ` href="${step.href}"` : ""}${isCurrent ? ' aria-current="step"' : ""}>`;
		const note = [step.optional && "optional", step.status === "error" && "needs a fix"]
			.filter(Boolean)
			.join(", ");
		return [
			`    ${item}`,
			`      ${open}<span data-slot="content">`,
			`        <span data-slot="marker"><span data-slot="number">${index + 1}</span>${step.status ? '<svg aria-hidden="true">…</svg>' : ""}</span>`,
			`        <span data-slot="label">${step.label}</span><span data-slot="state">, ${words(step, isCurrent)}</span>`,
			note && `        <span data-slot="note" aria-hidden="true">${note}</span>`,
			`      </span></${tag}>`,
			"    </li>",
		].filter(Boolean);
	});
	return [
		`<div class="stepper" data-orientation="${orientation.value}" data-size="${size.value}">`,
		'  <details data-slot="summary"><summary data-slot="trigger">',
		`    <span data-slot="count">Step ${at + 1} of ${steps.value.length}</span> <span data-slot="name">${steps.value[at]?.label}</span>${problems}`,
		"  </summary></details>",
		'  <ol data-slot="list" role="list" aria-label="Checkout">',
		...items,
		"  </ol>",
		"</div>",
	].join("\n");
};

// The steps, then the stepper, with only the props that differ from the defaults.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	// A status in a list is only a string to TypeScript, so the list says what it is.
	const type =
		framework.value === "astro" ? 'ComponentProps<typeof Stepper>["steps"]' : "StepperStep[]";
	const list = [`const steps: ${type} = [`, ...stepLines.value, "];"];
	switch (framework.value) {
		case "vue":
			return [
				'<script setup lang="ts">',
				'import Stepper, { type StepperStep } from "@/components/Stepper.vue";',
				"",
				...list,
				`</${"script"}>`,
				"",
				"<template>",
				`  ${component.value}`,
				"</template>",
			].join("\n");
		case "svelte":
			return [
				'<script lang="ts">',
				'  import Stepper, { type StepperStep } from "$lib/components/Stepper.svelte";',
				"",
				...list.map((line) => `  ${line}`),
				`</${"script"}>`,
				"",
				component.value,
			].join("\n");
		case "astro":
			return [
				"---",
				'import type { ComponentProps } from "astro/types";',
				'import Stepper from "../components/Stepper.astro";',
				"",
				...list,
				"---",
				"",
				component.value,
			].join("\n");
		case "angular":
			return [
				"<!-- In the component's class:",
				...list.map((line) => `  ${line.replace("const ", "")}`),
				"-->",
				component.value,
			].join("\n");
		default:
			return [
				`import { Stepper, type StepperStep } from "${framework.value === "solid" ? "~" : "@"}/components/Stepper";`,
				"",
				...list,
				"",
				component.value,
			].join("\n");
	}
});
</script>

<template>
	<div class="stepper-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Current step" size="sm">
				<USelect v-model="value" :items="places" class="w-full" />
			</UFormField>
			<UFormField label="Address status" size="sm">
				<USelect v-model="status" :items="[...statuses]" class="w-full" />
			</UFormField>
			<USwitch v-model="optional" label="Optional delivery" size="sm" />
			<USwitch v-model="narrow" label="Narrow" size="sm" />
		</div>

		<div class="grid min-h-48 items-center p-4">
			<Stepper
				:class="{ 'max-w-72': narrow }"
				:steps="demoSteps"
				:model-value="value"
				label="Checkout"
				:orientation="orientation"
				:size="size"
				@click="onClick"
			/>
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
.stepper-playground {
	color-scheme: light;
}
.dark .stepper-playground {
	color-scheme: dark;
}
</style>
