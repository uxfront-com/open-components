<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import { roomOf, roomSlides } from "../rooms";
import CarouselPicture from "./CarouselPicture.vue";

/** `::carousel-pictures-example`: whole pictures, one at a time, with one variable. */
const slides = roomSlides();
</script>

<template>
	<CarouselExample>
		<Carousel class="carousel-whole-pictures" label="Photos of the flat" :slides="slides">
			<template #slide="{ slide }">
				<CarouselPicture :name="roomOf(slide).value" :alt="roomOf(slide).alt" />
			</template>
		</Carousel>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>

<style>
.carousel-whole-pictures {
	--carousel--slide--width: 100%;
}
</style>
