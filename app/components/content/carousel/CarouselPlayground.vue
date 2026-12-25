<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";
import type { CarouselProps } from "~/reference/carousel/Carousel.vue";

import CarouselRoom from "./examples/CarouselRoom.vue";
import { LANGUAGES, roomOf, roomSlides } from "./rooms";
import type { Locale } from "./rooms";

import "~/reference/button/tokens.css";

/**
 * Pick a size, how many slides there are, how wide each one is, a language and whether a heading
 * names it. See the reference Carousel and its code, in the framework picked in the Framework select.
 *
 * ```md
 * ::carousel-playground
 * ::
 * ```
 */
const sizes: Array<NonNullable<CarouselProps["size"]>> = ["sm", "md", "lg"];
// A select can't have an empty value, so the default goes by its label.
const DEFAULT_WIDTH = "Default, 85%";
const widths = [
	{ value: "", label: DEFAULT_WIDTH },
	{ value: "100%", label: "Whole list, 100%" },
	{ value: "12rem", label: "12rem" },
];
const locales: Array<{ value: Locale; label: string }> = [
	{ value: "en-US", label: "American English" },
	{ value: "de-DE", label: "German" },
	{ value: "fa-IR", label: "Persian" },
];

const size = ref<NonNullable<CarouselProps["size"]>>("md");
const total = ref(5);
const width = ref(DEFAULT_WIDTH);
const locale = ref<Locale>("en-US");
const headed = ref(true);

const slideWidth = computed(() => widths.find(({ label }) => label === width.value)?.value);
const language = computed(() => LANGUAGES[locale.value]);
const slides = computed(() => roomSlides(locale.value).slice(0, total.value));
const id = useId();

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const HIGHLIGHT = new Map<string, string>(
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

const HEADING_ID = "photos";
const heading = computed(() => `<h2 id="${HEADING_ID}">${language.value.heading}</h2>`);

// How each framework fills the two slots, from inside the tags. React and Solid use props.
const SLIDES = new Map<string, string>(
	Object.entries({
		vue: '<template #slide="{ slide }"><RoomPhoto :name="slide.value" /></template>',
		svelte: "{#snippet slide({ slide })}<RoomPhoto name={slide.value} />{/snippet}",
		angular:
			'<ng-template #slide let-slide="slide"><app-room-photo [name]="slide.value" /></ng-template>',
		astro: '<fragment slot="slide">{({ slide }) => <RoomPhoto name={slide.value} />}</fragment>',
	}),
);
const headingSlot = computed(() =>
	new Map(
		Object.entries({
			vue: `<template #heading>${heading.value}</template>`,
			svelte: `{#snippet heading()}${heading.value}{/snippet}`,
			angular: `<ng-template #heading>${heading.value}</ng-template>`,
			astro: heading.value.replace("<h2", '<h2 slot="heading"'),
		}),
	).get(framework.value),
);

// A value that isn't a string, the way each framework binds one.
function bound(name: string, value: string) {
	if (framework.value === "vue") {
		return `:${name}="${value}"`;
	}
	return framework.value === "angular" ? `[${name}]="${value}"` : `${name}={${value}}`;
}

const vanillaCode = () => {
	const { dir, labels, heading: name, rooms } = language.value;
	const root = [
		`class="carousel${slideWidth.value ? " flat-photos" : ""}"`,
		'role="group"',
		headed.value ? `aria-labelledby="${HEADING_ID}"` : `aria-label="${name}"`,
		locale.value !== "en-US" && `lang="${locale.value}" dir="${dir}"`,
		`data-size="${size.value}"`,
	].filter(Boolean);
	return [
		"<!-- carousel.js adds the count and the buttons to the header. -->",
		`<div ${root.join(" ")}>`,
		headed.value
			? `  <div data-slot="header"><div data-slot="heading">${heading.value}</div></div>`
			: '  <div data-slot="header"></div>',
		`  <ul data-slot="list" role="list" aria-label="${labels?.slides ?? "Slides"}" tabindex="0">`,
		`    <li data-slot="slide" data-value="kitchen" data-label="${rooms.kitchen.label}">…</li>`,
		total.value > 1 && `    <!-- …and one for each of the others, ${total.value} in all -->`,
		"  </ul>",
		"</div>",
	]
		.filter(Boolean)
		.join("\n");
};

// The Carousel, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	const style = slideWidth.value
		? `\n\n/* In your stylesheet: .flat-photos { --carousel--slide--width: ${slideWidth.value}; } */`
		: "";
	const comment =
		fw === "react" || fw === "solid" ? style : style.replace("/*", "<!--").replace("*/", "-->");
	if (fw === "vanilla") {
		return vanillaCode() + comment;
	}
	const jsx = fw === "react" || fw === "solid";
	const props = [
		slideWidth.value && `${fw === "react" ? "className" : "class"}="flat-photos"`,
		headed.value ? `aria-labelledby="${HEADING_ID}"` : `label="${language.value.heading}"`,
		bound("slides", "rooms"),
		size.value !== "md" && `size="${size.value}"`,
		locale.value !== "en-US" &&
			`lang="${locale.value}" dir="${language.value.dir}" locale="${locale.value}"`,
		locale.value !== "en-US" && bound("labels", "labels"),
		jsx && headed.value && `heading={${heading.value}}`,
		jsx && "slide={({ slide }) => <RoomPhoto name={slide.value} />}",
	].filter(Boolean);
	const [tag, end] =
		fw === "angular" ? ["<div appCarousel", "</div>"] : ["<Carousel", "</Carousel>"];
	const open = [tag, ...props.map((prop) => `  ${prop}`)].join("\n");
	if (jsx) {
		return `${open}\n/>${comment}`;
	}
	const children = [headed.value && headingSlot.value, SLIDES.get(fw)].filter(Boolean);
	return [`${open}\n>`, ...children.map((child) => `  ${child}`), end].join("\n") + comment;
});
</script>

<template>
	<div class="carousel-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Slides" size="sm">
				<USelect v-model="total" :items="[1, 2, 3, 4, 5]" class="w-full" />
			</UFormField>
			<UFormField label="Slide width" size="sm">
				<USelect v-model="width" :items="widths.map(({ label }) => label)" class="w-full" />
			</UFormField>
			<UFormField label="Language" size="sm">
				<USelect v-model="locale" :items="locales" class="w-full" />
			</UFormField>
			<USwitch v-model="headed" label="Heading" size="sm" />
		</div>

		<div class="p-4">
			<Carousel
				:class="{
					'carousel-playground-whole': slideWidth === '100%',
					'carousel-playground-narrow': slideWidth === '12rem',
				}"
				:lang="locale"
				:dir="language.dir"
				:locale="locale"
				:labels="language.labels"
				:label="headed ? undefined : language.heading"
				:aria-labelledby="headed ? id : undefined"
				:slides="slides"
				:size="size"
			>
				<template v-if="headed" #heading>
					<p :id="id" class="font-semibold">{{ language.heading }}</p>
				</template>
				<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
			</Carousel>
		</div>

		<ProsePre
			:code="code"
			:language="HIGHLIGHT.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.carousel-playground {
	color-scheme: light;
}
.dark .carousel-playground {
	color-scheme: dark;
}
.carousel-playground-whole {
	--carousel--slide--width: 100%;
}
.carousel-playground-narrow {
	--carousel--slide--width: 12rem;
}
</style>
