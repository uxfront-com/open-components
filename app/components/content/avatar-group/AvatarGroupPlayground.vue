<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import type { AvatarGroupProps } from "~/reference/avatar-group/AvatarGroup.vue";

import "~/reference/button/tokens.css";
import { INITIALS } from "./team";

/**
 * Pick a look, how many faces show and what the count does, then use the reference Avatar Group,
 * and see its code, in the framework picked in the Framework select. The people have initials
 * and no photos, so the color shows.
 *
 * ```md
 * ::avatar-group-playground
 * ::
 * ```
 */
const PAGE = "#at-a-glance";
const TOTAL = 248;

const sizes: Array<NonNullable<AvatarGroupProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const shapes: Array<NonNullable<AvatarGroupProps["shape"]>> = ["circle", "square"];
const colors: Array<NonNullable<AvatarGroupProps["color"]>> = [
	"neutral",
	"primary",
	"light",
	"dark",
];
const variants: Array<NonNullable<AvatarGroupProps["variant"]>> = ["soft", "solid"];
const counts = ["button", "link", "plain"] as const;

const size = ref<(typeof sizes)[number]>("md");
const shape = ref<(typeof shapes)[number]>("circle");
const color = ref<(typeof colors)[number]>("neutral");
const variant = ref<(typeof variants)[number]>("soft");
const max = ref(5);
const count = ref<(typeof counts)[number]>("button");
const links = ref(false);
const loadedSome = ref(false);

const people = computed(() =>
	links.value ? INITIALS.map((person) => ({ ...person, href: PAGE })) : INITIALS,
);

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

const vanillaCode = () => {
	const hidden = (loadedSome.value ? TOTAL : INITIALS.length) - max.value;
	const label = `+${hidden} more ${hidden === 1 ? "person" : "people"}`;
	const avatar = `<span class="avatar" role="img" aria-label="Ada Lovelace" data-color="${color.value}" data-variant="${variant.value}" data-shape="${shape.value}" data-size="${size.value}">…</span>`;
	const countLines = {
		button: [
			`  <button data-slot="count" type="button" popovertarget="team-more" aria-haspopup="dialog" aria-label="${label}">+${hidden}</button>`,
			`  <!-- The Popover, with id="team-more" and the hidden names -->`,
		],
		link: [`  <a data-slot="count" href="/people" aria-label="${label}">+${hidden}</a>`],
		plain: [`  <span data-slot="count" role="img" aria-label="${label}">+${hidden}</span>`],
	}[count.value];
	return [
		`<div class="avatar-group" data-size="${size.value}" data-shape="${shape.value}">`,
		'  <ul data-slot="list" role="list" aria-label="Team">',
		`    <li data-slot="item" style="--avatar-group--level: ${max.value}">`,
		links.value ? `      <a data-slot="link" href="/people/ada">${avatar}</a>` : `      ${avatar}`,
		"    </li>",
		"    <!-- …one <li> per face, each a level lower -->",
		"  </ul>",
		...(hidden > 0 ? countLines : []),
		"</div>",
	].join("\n");
};

// The group with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const bind = (name: string, value: string | number) => {
		if (fw === "vue") {
			return `:${name}="${value}"`;
		}
		return fw === "angular" ? `[${name}]="${value}"` : `${name}={${value}}`;
	};
	const props = [
		'label="Team"',
		bind("people", fw === "solid" ? "team()" : "team"),
		max.value !== 5 && bind("max", max.value),
		loadedSome.value && bind("total", TOTAL),
		count.value === "link" && `${fw === "vue" ? "count-href" : "countHref"}="/people"`,
		count.value === "plain" && "plain",
		size.value !== "md" && `size="${size.value}"`,
		shape.value !== "circle" && `shape="${shape.value}"`,
		color.value !== "neutral" && `color="${color.value}"`,
		variant.value !== "soft" && `variant="${variant.value}"`,
	]
		.filter(Boolean)
		.join(" ");
	return fw === "angular" ? `<div appAvatarGroup ${props}></div>` : `<AvatarGroup ${props} />`;
});
</script>

<template>
	<div
		class="avatar-group-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Shape" size="sm">
				<USelect v-model="shape" :items="shapes" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Faces, at most" size="sm">
				<USelect v-model="max" :items="[1, 2, 3, 4, 5, 6, 7, 8]" class="w-full" />
			</UFormField>
			<UFormField label="Count" size="sm">
				<USelect v-model="count" :items="[...counts]" class="w-full" />
			</UFormField>
			<USwitch v-model="links" label="Links" size="sm" class="pb-1.5" />
			<USwitch v-model="loadedSome" label="248 in all" size="sm" class="pb-1.5" />
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<AvatarGroup
				label="Team"
				:people="people"
				:max="max"
				:total="loadedSome ? TOTAL : undefined"
				:count-href="count === 'link' ? PAGE : undefined"
				:plain="count === 'plain'"
				:size="size"
				:shape="shape"
				:color="color"
				:variant="variant"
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
.avatar-group-playground {
	color-scheme: light;
}
.dark .avatar-group-playground {
	color-scheme: dark;
}
</style>
