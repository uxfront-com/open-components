<script setup lang="ts">
import type { Room } from "../rooms";

/** The pictures in the Carousel's examples, drawn here so they need no download. `alt` says what each one shows, as on an `<img>`. */
defineProps<{ name: Room; alt: string }>();
</script>

<template>
	<svg
		class="carousel-picture"
		viewBox="0 0 160 90"
		preserveAspectRatio="xMidYMid slice"
		role="img"
		:aria-label="alt"
	>
		<g v-if="name === 'kitchen'">
			<path fill="#d5e8d4" d="M0 0h160v90H0z" />
			<path fill="#bfe3f5" stroke="#fff" stroke-width="3" d="M56 12h48v28H56z" />
			<path stroke="#fff" stroke-width="3" d="M80 12v28" />
			<path fill="#4b7f5c" d="M12 54h136v36H12z" />
			<path fill="#f2ede1" d="M8 50h144v6H8z" />
			<path stroke="#365f44" stroke-width="2" d="M46 58v32M80 58v32M114 58v32" />
		</g>
		<g v-else-if="name === 'hall'">
			<path fill="#f3e6d3" d="M0 0h160v90H0z" />
			<path fill="#c9a77c" d="M0 78h160v12H0z" />
			<path fill="#b5403a" d="M60 18h40v60H60z" />
			<circle cx="92" cy="50" r="2.5" fill="#f6d98f" />
			<path stroke="#7a5b3a" stroke-width="3" d="M118 30h32M124 30v7M134 30v7M144 30v7" />
			<path fill="#3f6b94" d="M121 37h8l3 26h-14z" />
		</g>
		<g v-else-if="name === 'bathroom'">
			<path fill="#cfe6ec" d="M0 0h160v90H0z" />
			<path fill="#9dbfc9" d="M0 78h160v12H0z" />
			<circle cx="80" cy="25" r="16" fill="#eef9fc" stroke="#6d98a5" stroke-width="3" />
			<path fill="#fff" d="M34 52h92v10c0 12-8 18-20 18H54c-12 0-20-6-20-18z" />
			<path fill="none" stroke="#6d98a5" stroke-width="3" d="M116 52V40h-9" />
		</g>
		<g v-else-if="name === 'garden'">
			<path fill="#bfe3f5" d="M0 0h160v90H0z" />
			<path fill="#7db36a" d="M0 60h160v30H0z" />
			<path fill="#7a5b3a" d="M46 40h8v28h-8z" />
			<circle cx="50" cy="30" r="20" fill="#3f7d46" />
			<path
				stroke="#fff"
				stroke-width="4"
				d="M84 50v20M98 50v20M112 50v20M126 50v20M140 50v20M154 50v20M80 57h80"
			/>
		</g>
		<g v-else>
			<path fill="#e9d9c3" d="M0 0h160v90H0z" />
			<path fill="#a8764e" d="M0 0h160v8L96 0H64L0 56z" />
			<path fill="#a8764e" d="M160 0v56L96 0z" />
			<path fill="#bfe3f5" stroke="#fff" stroke-width="3" d="M68 14h24v20H68z" />
			<path fill="#5a4a7a" d="M44 60h76v18H44z" />
			<path fill="#fff" d="M44 54h22v10H44z" />
			<path stroke="#5b3d26" stroke-width="4" d="M42 48v36M122 58v26" />
		</g>
	</svg>
</template>

<style scoped>
.carousel-picture {
	display: block;
	width: 100%;
	height: auto;
	aspect-ratio: 16 / 9;
	border-radius: 0.5rem;
}
</style>
