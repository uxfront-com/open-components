import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import type { Component } from "vue";
import { renderToString } from "vue/server-renderer";

import Button from "~/reference/button/Button.vue";
import CheckboxGroup from "~/reference/checkbox-group/CheckboxGroup.vue";
import Checkbox from "~/reference/checkbox/Checkbox.vue";
import Input from "~/reference/input/Input.vue";
import Radio from "~/reference/radio-group/Radio.vue";
import RadioGroup from "~/reference/radio-group/RadioGroup.vue";
import Switch from "~/reference/switch/Switch.vue";
import Textarea from "~/reference/textarea/Textarea.vue";

// Each AX page's `## Deterministic` section shows an example, then the markup it renders.
// The reference implementation renders the same example here, on the server, and the two
// have to be the same markup: the same elements, nesting and attributes. Text, comments,
// `style`, Vue's scoping attributes and every class but the root's base class are left
// out, as the section says. An element written as `…` in the markup isn't compared inside.
const ELIDED = "…";
const SKIPPED = /^(class|style|data-v-.*)$/;

function section(component: string) {
	const page = readFileSync(`content/docs/3.components/${component}/4.ax.md`, "utf8");
	const deterministic = page.split(/^## Deterministic$/m)[1]?.split(/^## /m)[0] ?? "";
	const blocks = [...deterministic.matchAll(/^```html\n([\s\S]*?)^```$/gm)].map(([, code]) =>
		code!.trim(),
	);
	return { example: blocks[0], markup: blocks.at(-1) };
}

function parse(html: string) {
	const template = document.createElement("template");
	template.innerHTML = html;
	return template.content.firstElementChild!;
}

// One line per element, indented by its depth, with its attributes sorted.
function canonical(element: Element, base: string, depth = 0): Array<string> {
	const attributes = [...element.attributes]
		.flatMap(({ name, value }) => (SKIPPED.test(name) ? [] : [`${name}="${value}"`]))
		.sort();
	if (depth === 0 && element.classList.contains(base)) {
		attributes.unshift(`class~="${base}"`);
	}
	const line = `${"  ".repeat(depth)}<${element.localName} ${attributes.join(" ")}>`;
	if (element.textContent?.trim() === ELIDED && !element.children.length) {
		return [`${line}${ELIDED}`];
	}
	return [line, ...[...element.children].flatMap((child) => canonical(child, base, depth + 1))];
}

// The reference's rendering, with an element the markup elides emptied out the same way.
function rendered(html: string, markup: Element) {
	const element = parse(html);
	const elide = (from: Element, to: Element) => {
		if (from.textContent?.trim() === ELIDED && !from.children.length) {
			to.replaceChildren(ELIDED);
			return;
		}
		[...from.children].forEach(
			(child, index) => to.children[index] && elide(child, to.children[index]!),
		);
	};
	elide(markup, element);
	return element;
}

const cases: Array<{
	component: string;
	name: string;
	example: string;
	render: () => ReturnType<typeof h>;
}> = [
	{
		component: "button",
		name: "Button",
		example: `<Button color="primary" loading>Save</Button>`,
		render: () => h(Button, { color: "primary", loading: true }, () => "Save"),
	},
	{
		component: "switch",
		name: "Switch",
		example: `<Switch id="wifi" name="wifi" checked>Wi-Fi</Switch>`,
		render: () =>
			h(Switch as Component, { id: "wifi", name: "wifi", checked: true }, () => "Wi-Fi"),
	},
	{
		component: "checkbox",
		name: "Checkbox",
		example: `<Checkbox name="terms" required aria-invalid="true" aria-describedby="terms-error">
  I agree to the terms
</Checkbox>`,
		render: () =>
			h(
				Checkbox as Component,
				{
					name: "terms",
					required: true,
					"aria-invalid": "true",
					"aria-describedby": "terms-error",
				},
				() => "I agree to the terms",
			),
	},
	{
		component: "checkbox-group",
		name: "Checkbox Group",
		example: `<CheckboxGroup name="emails" selectAll="All emails" aria-describedby="emails-hint">
  Which emails would you like?
</CheckboxGroup>`,
		// The example's options are named in the text before it.
		render: () =>
			h(
				CheckboxGroup as Component,
				{
					name: "emails",
					selectAll: "All emails",
					"aria-describedby": "emails-hint",
					options: [
						{ value: "news", label: "Product news" },
						{ value: "tips", label: "Tips and guides" },
					],
				},
				() => "Which emails would you like?",
			),
	},
	{
		component: "radio-group",
		name: "Radio Group",
		example: `<RadioGroup
  name="delivery"
  legend="Delivery"
  hint="Express arrives the next working day"
  error="Choose how you'd like your order delivered"
  required
  value="express"
>
  <Radio value="standard">Standard</Radio>
  <Radio value="express">Express</Radio>
</RadioGroup>`,
		render: () =>
			h(
				RadioGroup as Component,
				{
					name: "delivery",
					legend: "Delivery",
					hint: "Express arrives the next working day",
					error: "Choose how you'd like your order delivered",
					required: true,
					// The group's value is its model, which `v-model` binds.
					modelValue: "express",
				},
				() => [
					h(Radio, { value: "standard" }, () => "Standard"),
					h(Radio, { value: "express" }, () => "Express"),
				],
			),
	},
	{
		component: "input",
		name: "Input",
		example: `<Input
  id="email"
  type="email"
  autocomplete="email"
  aria-invalid="true"
  aria-describedby="email-error"
/>`,
		render: () =>
			h(Input as Component, {
				id: "email",
				type: "email",
				autocomplete: "email",
				"aria-invalid": "true",
				"aria-describedby": "email-error",
			}),
	},
	{
		component: "textarea",
		name: "Textarea",
		example: `<Textarea id="bio" limit="160" aria-describedby="bio-hint" />`,
		render: () =>
			h(Textarea as Component, { id: "bio", limit: 160, "aria-describedby": "bio-hint" }),
	},
];

describe("Deterministic markup", () => {
	it.each(cases)("the $name's example is the one rendered here", ({ component, example }) => {
		expect(section(component).example).toBe(example);
	});

	it.each(cases)(
		"the $name renders the markup its AX page shows",
		async ({ component, render }) => {
			const { markup } = section(component);
			expect(markup, `no markup under ## Deterministic on ${component}/4.ax.md`).toBeDefined();
			const shown = parse(markup!);
			const base = shown.classList[0]!;
			const html = await renderToString(createSSRApp({ render }));
			expect(canonical(rendered(html, shown), base).join("\n")).toBe(
				canonical(shown, base).join("\n"),
			);
		},
	);
});
