<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CheckboxGroup from "~/reference/checkbox-group/CheckboxGroup.vue";
import Drawer from "~/reference/drawer/Drawer.vue";
import type { DrawerProps } from "~/reference/drawer/Drawer.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a side and a size, open the reference Drawer on a list's filters, and see its code,
 * in the framework picked in the Framework select.
 *
 * ```md
 * ::drawer-playground
 * ::
 * ```
 */
const side = ref<NonNullable<DrawerProps["side"]>>("end");
const size = ref<NonNullable<DrawerProps["size"]>>("md");
const described = ref(true);
const open = ref(false);
const status = ref<Array<string>>(["active"]);

const sides = ["start", "end", "top", "bottom"];
const sizes = ["sm", "md", "lg"];
const options = [
	{ value: "active", label: "Active" },
	{ value: "paused", label: "Paused" },
	{ value: "done", label: "Done" },
];
// The size is the width at the start and the end, so it does nothing at the other two edges.
const hasSize = computed(() => side.value === "start" || side.value === "end");

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

interface FrameworkCode {
	/** Its code's language, named the way the page's own examples name it. */
	language: string;
	/** The page's button, and what the Drawer's `open` and `close` are bound to. */
	opener: string;
	bound: Array<string>;
	/** Around the actions, inside the Drawer. JSX takes them as a prop instead. */
	actions?: [start: string, end: string];
	buttons: Array<string>;
}

// Astro and Vanilla have no state to bind, so the Dialog's script opens the drawer a button
// controls, and a <form method="dialog"> closes it.
const FORM = [
	'<form method="dialog">',
	'  <Button type="submit" value="clear" variant="outline">Clear</Button>',
	'  <Button type="submit" value="show" color="primary">Show results</Button>',
	"</form>",
];
const FRAMEWORKS = new Map<string, FrameworkCode>(
	Object.entries({
		react: {
			language: "tsx",
			opener: "<Button onClick={() => setOpen(true)}>Filters</Button>",
			bound: ["open={open}", "onClose={() => setOpen(false)}"],
			buttons: [
				'<Button variant="outline" onClick={clear}>Clear</Button>',
				'<Button color="primary" onClick={() => setOpen(false)}>Show results</Button>',
			],
		},
		vue: {
			language: "vue",
			opener: '<Button @click="open = true">Filters</Button>',
			bound: [':open="open"', '@close="open = false"'],
			actions: ["<template #actions>", "</template>"],
			buttons: [
				'<Button variant="outline" @click="clear">Clear</Button>',
				'<Button color="primary" @click="open = false">Show results</Button>',
			],
		},
		svelte: {
			language: "svelte",
			opener: "<Button onclick={() => (open = true)}>Filters</Button>",
			bound: ["{open}", "onclose={() => (open = false)}"],
			actions: ["{#snippet actions()}", "{/snippet}"],
			buttons: [
				'<Button variant="outline" onclick={clear}>Clear</Button>',
				'<Button color="primary" onclick={() => (open = false)}>Show results</Button>',
			],
		},
		angular: {
			language: "angular-html",
			opener: '<button appButton (click)="open.set(true)">Filters</button>',
			bound: ['[open]="open()"', '(closeRequest)="open.set(false)"'],
			actions: ["<div actions>", "</div>"],
			buttons: [
				'<button appButton variant="outline" (click)="clear()">Clear</button>',
				'<button appButton color="primary" (click)="open.set(false)">Show results</button>',
			],
		},
		solid: {
			language: "tsx",
			opener: "<Button onClick={() => setOpen(true)}>Filters</Button>",
			bound: ["open={open()}", "onClose={() => setOpen(false)}"],
			buttons: [
				'<Button variant="outline" onClick={clear}>Clear</Button>',
				'<Button color="primary" onClick={() => setOpen(false)}>Show results</Button>',
			],
		},
		astro: {
			language: "astro",
			opener: '<Button aria-haspopup="dialog" aria-controls="filters">Filters</Button>',
			bound: [],
			actions: ['<Fragment slot="actions">', "</Fragment>"],
			buttons: FORM,
		},
	} satisfies Record<string, FrameworkCode>),
);

const DESCRIPTION = "Narrow down the list of projects.";
const indent = (lines: Array<string>, by = "  ") => lines.map((line) => `${by}${line}`);

const button = (attributes: string, label: string) => [
	`<button class="button" ${attributes} data-size="md">`,
	`  <span data-slot="label">${label}</span>`,
	"</button>",
];

// The markup from the DOM contract.
function vanilla() {
	return [
		"<!-- The Dialog's script opens it from the button that controls it. -->",
		...button(
			'type="button" aria-haspopup="dialog" aria-controls="filters" data-variant="solid" data-color="neutral"',
			"Filters",
		),
		"",
		"<dialog",
		'  class="dialog drawer"',
		'  id="filters"',
		'  aria-labelledby="filters-title"',
		...(described.value ? ['  aria-describedby="filters-description"'] : []),
		`  data-side="${side.value}"`,
		`  data-size="${size.value}"`,
		">",
		'  <div data-slot="header">',
		'    <h2 id="filters-title" data-slot="title">Filters</h2>',
		'    <button class="button" type="button" data-slot="close" data-variant="ghost" data-color="neutral" data-size="sm" data-icon-only>',
		'      <span data-slot="leading" aria-hidden="true"><svg class="lucide-x">…</svg></span>',
		'      <span data-slot="label">Close</span>',
		"    </button>",
		...(described.value
			? [`    <p id="filters-description" data-slot="description">${DESCRIPTION}</p>`]
			: []),
		"  </div>",
		'  <div data-slot="body">',
		"    <!-- …the filters -->",
		"  </div>",
		'  <div data-slot="actions">',
		'    <form method="dialog">',
		...indent(
			[
				...button(
					'type="submit" value="clear" data-variant="outline" data-color="neutral"',
					"Clear",
				),
				...button(
					'type="submit" value="show" data-variant="solid" data-color="primary"',
					"Show results",
				),
			],
			"      ",
		),
		"    </form>",
		"  </div>",
		"</dialog>",
	];
}

// The button and the Drawer, with only the props that differ from the defaults, the way
// you'd write them in each framework.
function component(name: string, { opener, bound, actions, buttons }: FrameworkCode) {
	const angular = name === "angular";
	const props = [
		...(angular ? ["appDrawer"] : []),
		'id="filters"',
		// Angular's Drawer is on the <dialog>, which keeps a `title` attribute as a tooltip.
		`${angular ? "drawerTitle" : "title"}="Filters"`,
		...(described.value ? [`description="${DESCRIPTION}"`] : []),
		...(side.value === "end" ? [] : [`side="${side.value}"`]),
		...(size.value === "md" || !hasSize.value ? [] : [`size="${size.value}"`]),
		...bound,
		...(actions ? [] : ["actions={", ...indent(["<>", ...indent(buttons), "</>"]), "}"]),
	];
	return [
		...(name === "astro"
			? ["<!-- The Dialog's script opens it from the button that controls it. -->"]
			: []),
		opener,
		"",
		angular ? "<dialog" : "<Drawer",
		...indent(props),
		">",
		actions ? "  <!-- …the filters -->" : "  {/* …the filters */}",
		...(actions ? indent([actions[0], ...indent(buttons), actions[1]]) : []),
		angular ? "</dialog>" : "</Drawer>",
	];
}

const code = computed(() => {
	const written = FRAMEWORKS.get(framework.value);
	return (written ? component(framework.value, written) : vanilla()).join("\n");
});
</script>

<template>
	<div class="drawer-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Side" size="sm">
				<USelect v-model="side" :items="sides" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" :disabled="!hasSize" class="w-full" />
			</UFormField>
			<USwitch v-model="described" label="Description" size="sm" class="pb-1.5" />
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<Button @click="open = true">Filters</Button>
			<Drawer
				id="playground-filters"
				title="Filters"
				:description="described ? DESCRIPTION : undefined"
				:side="side"
				:size="size"
				:open="open"
				@close="open = false"
			>
				<CheckboxGroup v-model:value="status" name="playground-status" :options="options">
					Status
				</CheckboxGroup>
				<template #actions>
					<Button variant="outline" @click="status = []">Clear</Button>
					<Button color="primary" @click="open = false">Show results</Button>
				</template>
			</Drawer>
		</div>

		<ProsePre
			:code="code"
			:language="FRAMEWORKS.get(framework)?.language ?? 'html'"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.drawer-playground {
	color-scheme: light;
}
.dark .drawer-playground {
	color-scheme: dark;
}
</style>
