<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import type { AvatarProps } from "~/reference/avatar/Avatar.vue";

import "~/reference/button/tokens.css";
import { BROKEN_PHOTO, portrait } from "./photos";

/**
 * Pick a look, a status and what the avatar shows, then use the reference Avatar, and see
 * its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::avatar-playground
 * ::
 * ```
 */
const colors: Array<NonNullable<AvatarProps["color"]>> = ["neutral", "primary", "light", "dark"];
const variants: Array<NonNullable<AvatarProps["variant"]>> = ["soft", "solid"];
const shapes: Array<NonNullable<AvatarProps["shape"]>> = ["circle", "square"];
const sizes: Array<NonNullable<AvatarProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const statuses: Array<NonNullable<AvatarProps["status"]> | "none"> = [
	"none",
	"online",
	"away",
	"busy",
	"offline",
];
const photos = ["loads", "fails", "none"] as const;

const color = ref<(typeof colors)[number]>("neutral");
const variant = ref<(typeof variants)[number]>("soft");
const shape = ref<(typeof shapes)[number]>("circle");
const size = ref<(typeof sizes)[number]>("lg");
const status = ref<(typeof statuses)[number]>("none");
const photo = ref<(typeof photos)[number]>("loads");
const initials = ref(true);

const src = computed(() => {
	if (photo.value === "none") {
		return undefined;
	}
	return photo.value === "loads" ? portrait(277) : BROKEN_PHOTO;
});
const shownStatus = computed(() => (status.value === "none" ? undefined : status.value));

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

const STATUS_LABELS = { online: "Online", away: "Away", busy: "Busy", offline: "Offline" } as const;

// The Avatar with only the props that differ from the defaults, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		const name = ["Ada Lovelace", shownStatus.value && STATUS_LABELS[shownStatus.value]];
		const attrs = [
			`class="avatar"`,
			`role="img"`,
			`aria-label="${name.filter(Boolean).join(", ")}"`,
			`data-color="${color.value}"`,
			`data-variant="${variant.value}"`,
			`data-shape="${shape.value}"`,
			`data-size="${size.value}"`,
			shownStatus.value && `data-status="${shownStatus.value}"`,
			src.value && `data-image="${photo.value === "loads" ? "loaded" : "failed"}"`,
		];
		return [
			"<span",
			...attrs.flatMap((attr) => (attr ? [`  ${attr}`] : [])),
			">",
			initials.value
				? '  <span data-slot="initials">AL</span>'
				: '  <span data-slot="icon"><svg aria-hidden="true">…</svg></span>',
			src.value && '  <img data-slot="image" alt="" src="/people/ada.jpg" />',
			shownStatus.value && '  <span data-slot="status"><svg aria-hidden="true">…</svg></span>',
			"</span>",
		]
			.filter(Boolean)
			.join("\n");
	}
	const props = [
		src.value && 'src="/people/ada.jpg"',
		'alt="Ada Lovelace"',
		initials.value && 'initials="AL"',
		shownStatus.value && `status="${shownStatus.value}"`,
		color.value !== "neutral" && `color="${color.value}"`,
		variant.value !== "soft" && `variant="${variant.value}"`,
		shape.value !== "circle" && `shape="${shape.value}"`,
		size.value !== "md" && `size="${size.value}"`,
	]
		.filter(Boolean)
		.join(" ");
	return framework.value === "angular" ? `<span appAvatar ${props}></span>` : `<Avatar ${props} />`;
});
</script>

<template>
	<div class="avatar-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Photo" size="sm">
				<USelect v-model="photo" :items="[...photos]" class="w-full" />
			</UFormField>
			<UFormField label="Status" size="sm">
				<USelect v-model="status" :items="statuses" class="w-full" />
			</UFormField>
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Shape" size="sm">
				<USelect v-model="shape" :items="shapes" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<USwitch v-model="initials" label="Initials" size="sm" class="self-end pb-1.5" />
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<Avatar
				:src="src"
				alt="Ada Lovelace"
				:initials="initials ? 'AL' : undefined"
				:status="shownStatus"
				:color="color"
				:variant="variant"
				:shape="shape"
				:size="size"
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
.avatar-playground {
	color-scheme: light;
}
.dark .avatar-playground {
	color-scheme: dark;
}
</style>
