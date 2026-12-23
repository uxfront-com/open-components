<script setup lang="ts">
import type { SliderProps } from "~/reference/slider/Slider.vue";
import Slider from "~/reference/slider/Slider.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a slider's look and state, then see the reference Slider, and its code, in the framework
 * picked in the Framework select.
 *
 * ```md
 * ::slider-playground
 * ::
 * ```
 */
const colors: Array<NonNullable<SliderProps["color"]>> = [
	"primary",
	"secondary",
	"success",
	"info",
	"warning",
	"error",
	"neutral",
	"light",
	"dark",
];
const sizes: Array<NonNullable<SliderProps["size"]>> = ["xs", "sm", "md", "lg", "xl"];
const orientations: Array<NonNullable<SliderProps["orientation"]>> = ["horizontal", "vertical"];

const id = useId();
const volume = ref(50);
const color = ref<NonNullable<SliderProps["color"]>>("primary");
const size = ref<NonNullable<SliderProps["size"]>>("md");
const orientation = ref<NonNullable<SliderProps["orientation"]>>("horizontal");
const disabled = ref(false);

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
	const off = disabled.value ? " disabled" : "";
	return [
		'<label for="volume">Volume</label>',
		`<div class="slider" data-orientation="${orientation.value}" data-size="${size.value}" data-color="${color.value}"${disabled.value ? ' data-disabled=""' : ""}`,
		`  style="--slider--start: 0; --slider--end: ${volume.value / 100}">`,
		`  <input data-slot="control" type="range" id="volume" min="0" max="100" step="1" value="${volume.value}"${off}`,
		`    aria-orientation="${orientation.value}" aria-valuetext="${volume.value}%">`,
		'  <span class="slider-track" data-slot="track" aria-hidden="true">',
		'    <span class="slider-range" data-slot="fill"></span>',
		"  </span>",
		'  <span class="slider-thumb" data-slot="thumb" aria-hidden="true"></span>',
		"</div>",
	].join("\n");
};

// The value and its words, the way each framework binds them.
const BINDINGS = new Map<string, string>(
	Object.entries({
		react: "value={volume} onValueChange={setVolume} valueText={`${volume}%`}",
		vue: 'v-model:value="volume" :value-text="`${volume}%`"',
		svelte: "bind:value={volume} valueText={`${volume}%`}",
		angular: '[(value)]="volume" [valueText]="volume() + \'%\'"',
		solid: "value={volume()} onValueChange={setVolume} valueText={`${volume()}%`}",
		astro: 'client:load value={50} valueText="50%"',
	}),
);

// The Slider with only the props that differ from the defaults, the way you'd write them in
// each framework, or for Vanilla, its DOM contract.
const code = computed(() => {
	if (framework.value === "vanilla") {
		return vanillaCode();
	}
	const props = [
		'id="volume"',
		BINDINGS.get(framework.value),
		orientation.value !== "horizontal" && `orientation="${orientation.value}"`,
		color.value !== "primary" && `color="${color.value}"`,
		size.value !== "md" && `size="${size.value}"`,
		disabled.value && "disabled",
	]
		.filter(Boolean)
		.join(" ");
	const label = `<label ${framework.value === "react" ? "htmlFor" : "for"}="volume">Volume</label>`;
	return framework.value === "angular"
		? `${label}\n<div appSlider ${props}></div>`
		: `${label}\n<Slider ${props} />`;
});
</script>

<template>
	<div class="slider-playground not-prose my-5 overflow-hidden rounded-md border border-muted">
		<div class="grid grid-cols-2 gap-3 border-b border-muted p-4 sm:grid-cols-4">
			<UFormField label="Color" size="sm">
				<USelect v-model="color" :items="colors" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Orientation" size="sm">
				<USelect v-model="orientation" :items="orientations" class="w-full" />
			</UFormField>
			<UFormField label="Disabled" size="sm">
				<USwitch v-model="disabled" class="h-8 items-center" />
			</UFormField>
		</div>

		<div class="flex min-h-56 items-center justify-center p-6 text-sm">
			<div
				class="flex w-full max-w-sm flex-col gap-1.5"
				:class="{ 'items-center': orientation === 'vertical' }"
			>
				<div class="flex justify-between gap-3">
					<label :for="id">Volume</label>
					<span>{{ volume }}%</span>
				</div>
				<div :class="{ 'h-40': orientation === 'vertical' }">
					<Slider
						:id="id"
						v-model:value="volume"
						:value-text="`${volume}%`"
						:orientation="orientation"
						:color="color"
						:size="size"
						:disabled="disabled"
					/>
				</div>
			</div>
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
.slider-playground {
	color-scheme: light;
}
.dark .slider-playground {
	color-scheme: dark;
}
</style>
