<script setup lang="ts">
import Carousel from "~/reference/carousel/Carousel.vue";

import { LANGUAGES, roomOf, roomSlides } from "../rooms";
import CarouselRoom from "./CarouselRoom.vue";

/** `::carousel-languages-example`: German, and Persian, right to left and with its own digits. */
const id = useId();
const languages = (["de-DE", "fa-IR"] as const).map((locale) => ({
	locale,
	...LANGUAGES[locale],
	slides: roomSlides(locale),
	id: `${id}-${locale}`,
}));
</script>

<template>
	<CarouselExample>
		<div class="grid gap-8 sm:grid-cols-2">
			<Carousel
				v-for="language in languages"
				:key="language.locale"
				:lang="language.locale"
				:dir="language.dir"
				:locale="language.locale"
				:labels="language.labels"
				:aria-labelledby="language.id"
				:slides="language.slides"
			>
				<template #heading>
					<h3 :id="language.id" class="font-semibold">{{ language.heading }}</h3>
				</template>
				<template #slide="{ slide }"><CarouselRoom :room="roomOf(slide)" /></template>
			</Carousel>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</CarouselExample>
</template>
