<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import { roomOf, roomSlides } from "../rooms";
import CarouselRoom from "./CarouselRoom.vue";

/** `::carousel-few-example`: two slides that fit, at any width, so there's nothing to press. */
const slides = roomSlides().slice(0, 2);
</script>

<template>
	<CarouselExample>
		<Carousel class="carousel-few" label="Photos of the flat" :slides="slides">
			<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
		</Carousel>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>

<style>
.carousel-few {
	--carousel--slide--width: calc((100% - var(--carousel--slide--gap)) / 2);
}
</style>
