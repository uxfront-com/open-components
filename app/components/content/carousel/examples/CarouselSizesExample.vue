<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import { roomOf, roomSlides } from "../rooms";
import CarouselRoom from "./CarouselRoom.vue";

/** `::carousel-sizes-example`: the same slides with the buttons and the count in each size. */
const slides = roomSlides();
</script>

<template>
	<CarouselExample>
		<div class="grid gap-8">
			<Carousel label="Photos, small" :slides="slides" size="sm">
				<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
			</Carousel>
			<Carousel label="Photos, medium" :slides="slides">
				<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
			</Carousel>
			<Carousel label="Photos, large" :slides="slides" size="lg">
				<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
			</Carousel>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>
