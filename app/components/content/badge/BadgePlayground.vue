<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";
import type { BadgeProps } from "~/reference/badge/Badge.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a badge's look and what it shows, then use the reference Badge, and see its code,
 * in the framework picked in the Framework select.
 *
 * ```md
 * ::badge-playground
 * ::
 * ```
 */
const colors: Array<NonNullable<BadgeProps["color"]>> = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"info",
	"warning",
	"error",
];
const variants: Array<NonNullable<BadgeProps["variant"]>> = ["solid", "outline", "soft", "subtle"];
const sizes: Array<NonNullable<BadgeProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
// A status says it all in its text. A count needs the accessible label.
const contents = {
	Status: { label: "New", accessibleLabel: undefined },
	Count: { label: "3", accessibleLabel: "3 unread messages" },
};

const color = ref<NonNullable<BadgeProps["color"]>>("neutral");
const variant = ref<NonNullable<BadgeProps["variant"]>>("solid");
const size = ref<NonNullable<BadgeProps["size"]>>("md");
const content = ref<keyof typeof contents>("Status");
const icon = ref(false);
const iconOnly = ref(false);

const text = computed(() => contents[content.value]);
// An icon-only badge shows its icon, whatever the other switch says.
const hasIcon = computed(() => icon.value || iconOnly.value);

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

const vanillaCode = () =>
	[
		`<span class="badge" data-color="${color.value}" data-variant="${variant.value}" data-size="${size.value}"${iconOnly.value ? " data-icon-only" : ""}>`,
		hasIcon.value &&
			'  <span data-slot="leading" aria-hidden="true"><svg class="lucide-bell">…</svg></span>',
		`  <span data-slot="label"${text.value.accessibleLabel ? ' aria-hidden="true"' : ""}>${text.value.label}</span>`,
		text.value.accessibleLabel &&
			`  <span data-slot="accessible-label">${text.value.accessibleLabel}</span>`,
		"</span>",
	]
		.filter(Boolean)
		.join("\n");

// The Badge with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const inProps = fw === "react" || fw === "solid";
	const props = [
		color.value !== "neutral" && `color="${color.value}"`,
		variant.value !== "solid" && `variant="${variant.value}"`,
		size.value !== "md" && `size="${size.value}"`,
		`label="${text.value.label}"`,
		text.value.accessibleLabel &&
			`${fw === "vue" ? "accessible-label" : "accessibleLabel"}="${text.value.accessibleLabel}"`,
		iconOnly.value && (fw === "vue" ? "icon-only" : "iconOnly"),
		hasIcon.value && inProps && "leading={<BellIcon />}",
	]
		.filter(Boolean)
		.join(" ");
	const leading = {
		vue: "<template #leading><BellIcon /></template>",
		svelte: "{#snippet leading()}<BellIcon />{/snippet}",
		angular: '<lucide-icon leading name="bell" />',
		astro: '<BellIcon slot="leading" />',
	}[fw];
	const children = hasIcon.value && leading ? `\n  ${leading}\n` : "";
	if (fw === "angular") {
		return `<span appBadge ${props}>${children}</span>`;
	}
	return children ? `<Badge ${props}>${children}</Badge>` : `<Badge ${props} />`;
});
</script>

<template>
	<div class="badge-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Variant" size="sm">
				<USelect v-model="variant" :items="variants" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Shows" size="sm">
				<USelect v-model="content" :items="['Status', 'Count']" class="w-full" />
			</UFormField>
			<USwitch v-model="icon" label="Leading icon" size="sm" />
			<USwitch v-model="iconOnly" label="Icon only" size="sm" />
		</div>

		<div class="flex min-h-32 items-center justify-center p-6">
			<Badge
				:color="color"
				:variant="variant"
				:size="size"
				:label="text.label"
				:accessible-label="text.accessibleLabel"
				:icon-only="iconOnly"
			>
				<template v-if="hasIcon" #leading><UIcon name="i-lucide-bell" mode="svg" /></template>
			</Badge>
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
.badge-playground {
	color-scheme: light;
}
.dark .badge-playground {
	color-scheme: dark;
}
</style>
