<script setup lang="ts">
import type { RoomSlide } from "../rooms";
import CarouselPicture from "./CarouselPicture.vue";

/** What a slide shows in the examples: the room's picture, with a link to it under the picture. */
defineProps<{ room: RoomSlide }>();
</script>

<template>
	<CarouselPicture :name="room.value" :alt="room.alt" />
	<a class="carousel-room-link" :href="`#${room.value}`" @click.prevent>{{ room.link }}</a>
</template>

<style scoped>
.carousel-room-link {
	display: inline-block;
	margin-block-start: 0.5rem;
	border-radius: 0.125rem;
	color: var(--color--primary-text);
	font-size: 0.875rem;
	text-decoration: underline;
	text-underline-offset: 0.2em;
}
.carousel-room-link:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
