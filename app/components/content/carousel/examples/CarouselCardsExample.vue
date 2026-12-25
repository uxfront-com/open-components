<script setup lang="ts">
import Card from "~/reference/card/Card.vue";
import Carousel from "~/reference/carousel/Carousel.vue";

/** `::carousel-cards-example`: cards of one width, as many as fit, so Next goes on by what people have seen. */
const flats = [
	{ value: "harbor", label: "Harbor Street 4", text: "Two rooms, near the water." },
	{ value: "mill", label: "Mill Lane 12", text: "Three rooms and a balcony." },
	{ value: "station", label: "Station Road 1", text: "One room over the bakery." },
	{ value: "park", label: "Park View 9", text: "Four rooms, with a garden." },
	{ value: "bridge", label: "Bridge Street 30", text: "Two rooms on the top floor." },
	{ value: "chapel", label: "Chapel Hill 7", text: "Three rooms in an old school." },
];
const textOf = (value: string) => flats.find((flat) => flat.value === value)?.text;
const id = useId();
</script>

<template>
	<CarouselExample>
		<Carousel class="carousel-cards" :aria-labelledby="id" :slides="flats">
			<template #heading><h3 :id="id" class="font-semibold">Flats you might like</h3></template>
			<template #slide="{ slide }">
				<Card class="h-full" :heading="slide.label" :heading-level="4">{{
					textOf(slide.value)
				}}</Card>
			</template>
		</Carousel>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>

<style>
/* On top of the reference's `components` layer, as a class of the reader's own would be. */
.carousel-cards {
	--carousel--slide--width: 13rem;
}
</style>
