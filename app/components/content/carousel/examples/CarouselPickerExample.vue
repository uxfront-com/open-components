<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import { roomOf, roomSlides } from "../rooms";
import CarouselPicture from "./CarouselPicture.vue";

/**
 * `::carousel-picker-example`: thumbnails the app draws, which set `value`. `aria-current` says
 * which one shows, and it follows the arrows and a swipe too.
 */
const slides = roomSlides();
const photo = ref("kitchen");
</script>

<template>
	<CarouselExample>
		<Carousel
			v-model="photo"
			class="carousel-whole-pictures"
			label="Photos of the flat"
			:slides="slides"
		>
			<template #slide="{ slide }">
				<CarouselPicture :name="roomOf(slide).value" :alt="roomOf(slide).alt" />
			</template>
		</Carousel>
		<ul class="carousel-thumbnails" role="list" aria-label="Pick a photo">
			<li v-for="slide in slides" :key="slide.value">
				<button
					type="button"
					:aria-current="slide.value === photo ? 'true' : undefined"
					@click="photo = slide.value"
				>
					<CarouselPicture :name="slide.value" :alt="slide.label" />
				</button>
			</li>
		</ul>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>

<style scoped>
.carousel-thumbnails {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	margin-block-start: 0.75rem;
	padding: 0 0.25rem;
}
.carousel-thumbnails button {
	display: block;
	width: 4.5rem;
	padding: 0.1875rem;
	border: 2px solid transparent;
	border-radius: 0.625rem;
	cursor: pointer;
}
.carousel-thumbnails button[aria-current] {
	border-color: var(--color--neutral-text);
}
.carousel-thumbnails button:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
/* A transparent border shows in forced colors mode, so the others take the page's. */
@media (forced-colors: active) {
	.carousel-thumbnails button:not([aria-current]) {
		border-color: Canvas;
	}
}
</style>
