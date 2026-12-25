<script setup lang="ts">
/** The pictures in the Empty State's examples: line drawings in the text's color, so they follow light, dark and forced colors. */
export type PictureName = "folder" | "search" | "check" | "lock" | "cloud";

defineProps<{ name: PictureName }>();
</script>

<template>
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path
			v-if="name === 'folder'"
			d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"
		/>
		<path
			v-else-if="name === 'search'"
			d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20"
		/>
		<path
			v-else-if="name === 'check'"
			d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-4-8.8 2.8 2.8L16 9.5"
		/>
		<path
			v-else-if="name === 'lock'"
			d="M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Zm2 0V8a4 4 0 0 1 8 0v3"
		/>
		<path v-else d="M7 18h10a4 4 0 0 0 .7-7.9A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18ZM4 4l16 16" />
	</svg>
</template>
