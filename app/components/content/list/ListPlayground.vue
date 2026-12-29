<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";
import type { ListProps } from "~/reference/list/List.vue";

import { PEOPLE } from "./people";

import "~/reference/button/tokens.css";

/**
 * Pick a size, an element, the current row and the parts a row has, and see the reference List
 * and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::list-playground
 * ::
 * ```
 */
const sizes: Array<NonNullable<ListProps["size"]>> = ["sm", "md", "lg"];
const elements: Array<NonNullable<ListProps["element"]>> = ["ul", "ol"];
const rows = [
	{ label: "None", value: "none" },
	...PEOPLE.map(({ id, label }) => ({ label, value: id })),
];

const size = ref<NonNullable<ListProps["size"]>>("md");
const element = ref<NonNullable<ListProps["element"]>>("ul");
const picked = ref("none");
const divided = ref(false);
const links = ref(true);
const media = ref(true);
const description = ref(true);
const meta = ref(true);
const actions = ref(true);

const current = computed(() => (picked.value === "none" ? undefined : picked.value));
const people = computed(() =>
	PEOPLE.map((person) => ({
		id: person.id,
		label: person.label,
		initials: person.initials,
		...(description.value && { description: person.description }),
		...(meta.value && { meta: person.meta }),
		...(links.value && { href: person.href }),
	})),
);

const { current: selected } = useFramework();
const framework = computed(() => selected.value?.value ?? "react");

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

// How each framework fills a slot that's given the row. React and Solid use a prop.
const PICTURES = new Map<string, string>(
	Object.entries({
		vue: '<template #media="{ item }"><Avatar :initials="item.initials" /></template>',
		svelte: "{#snippet media({ item })}<Avatar initials={item.initials} />{/snippet}",
		angular:
			'<ng-template media let-item="item"><span appAvatar [initials]="item.initials"></span></ng-template>',
		astro: '<fragment slot="media">{({ item }) => <Avatar initials={item.initials} />}</fragment>',
	}),
);
const ACTIONS = new Map<string, string>(
	Object.entries({
		vue: '<template #actions="{ item }"><Button size="sm" :aria-label="`Message ${item.label}`">Message</Button></template>',
		svelte:
			'{#snippet actions({ item })}<Button size="sm" aria-label={`Message ${item.label}`}>Message</Button>{/snippet}',
		angular:
			'<ng-template actions let-item="item"><button appButton size="sm" [attr.aria-label]="\'Message \' + item.label">Message</button></ng-template>',
		astro:
			'<fragment slot="actions">{({ item }) => <Button size="sm" aria-label={`Message ${item.label}`}>Message</Button>}</fragment>',
	}),
);

const vanillaCode = () => {
	const person = PEOPLE.find(({ id }) => id === current.value) ?? PEOPLE[0];
	if (!person) {
		return "";
	}
	const label = links.value
		? `<a data-slot="link" href="${person.href}"${current.value ? ' aria-current="page"' : ""}>${person.label}</a>`
		: person.label;
	return [
		`<${element.value} class="list" role="list" aria-label="Members" data-size="${size.value}"${divided.value ? " data-divided" : ""}>`,
		`  <li data-slot="item"${current.value ? " data-current" : ""}>`,
		media.value && `    <div data-slot="media"><!-- an Avatar with ${person.initials} --></div>`,
		'    <div data-slot="content">',
		`      <div data-slot="label">${label}</div>`,
		description.value && `      <div data-slot="description">${person.description}</div>`,
		"    </div>",
		meta.value && `    <div data-slot="meta">${person.meta}</div>`,
		actions.value &&
			`    <div data-slot="actions"><!-- a Button with aria-label="Message ${person.label}" --></div>`,
		"  </li>",
		"  <!-- …one <li> per person -->",
		`</${element.value}>`,
	]
		.filter(Boolean)
		.join("\n");
};

// The list, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const jsx = fw === "react" || fw === "solid";
	const items = new Map<string, string>(
		Object.entries({
			vue: ':items="people"',
			angular: '[items]="people()"',
			solid: "items={people()}",
		}),
	);
	const native = `${element.value} appList`;
	const [tag, end] = fw === "angular" ? [native, element.value] : ["List", "List"];
	const props = [
		items.get(fw) ?? "items={people}",
		'label="Members"',
		fw !== "angular" && element.value === "ol" && 'element="ol"',
		size.value !== "md" && `size="${size.value}"`,
		current.value && `current="${current.value}"`,
		divided.value && "divided",
		jsx && media.value && "media={({ item }) => <Avatar initials={item.initials} />}",
		jsx &&
			actions.value &&
			'actions={({ item }) => <Button size="sm" aria-label={`Message ${item.label}`}>Message</Button>}',
	].filter(Boolean);
	const slots = [media.value && PICTURES.get(fw), actions.value && ACTIONS.get(fw)].filter(Boolean);
	const open =
		props.length > 3
			? `<${tag}\n${props.map((prop) => `  ${prop}`).join("\n")}\n`
			: `<${tag} ${props.join(" ")}`;
	if (slots.length) {
		return [`${open}>`, ...slots.map((slot) => `  ${slot}`), `</${end}>`].join("\n");
	}
	if (fw === "angular") {
		return `${open}></${end}>`;
	}
	return props.length > 3 ? `${open}/>` : `${open} />`;
});
</script>

<template>
	<div class="list-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Element" size="sm">
				<USelect v-model="element" :items="elements" class="w-full" />
			</UFormField>
			<UFormField label="Current row" size="sm">
				<USelect v-model="picked" :items="rows" class="w-full" />
			</UFormField>
			<USwitch v-model="divided" label="Lines" size="sm" />
			<USwitch v-model="links" label="Links" size="sm" />
			<USwitch v-model="media" label="Picture" size="sm" />
			<USwitch v-model="description" label="Description" size="sm" />
			<USwitch v-model="meta" label="Detail" size="sm" />
			<USwitch v-model="actions" label="Action" size="sm" />
		</div>

		<div class="grid min-h-72 items-center p-4">
			<!-- The links go nowhere here, since there's no page behind them. -->
			<List
				:items="people"
				label="Members"
				:element="element"
				:size="size"
				:current="current"
				:divided="divided"
				@click.prevent
			>
				<template v-if="media" #media="{ item }"><Avatar :initials="item.initials" /></template>
				<template v-if="actions" #actions="{ item }">
					<Button size="sm" variant="outline" :aria-label="`Message ${item.label}`">Message</Button>
				</template>
			</List>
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
.list-playground {
	color-scheme: light;
}
.dark .list-playground {
	color-scheme: dark;
}
</style>
