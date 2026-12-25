<script setup lang="ts">
import FileUpload from "~/reference/file-upload/FileUpload.vue";
import type { FileUploadItem } from "~/reference/file-upload/FileUpload.vue";

import { beach } from "./pictures";

import "~/reference/button/tokens.css";

/**
 * The parts of the File Upload, numbered on a reference one with two files. The list the numbers
 * point to is the default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::file-upload-anatomy
 * 1. **Area** — Where people drop files.
 * 2. **Icon** — A picture of what the area is for.
 * …
 * ::
 * ```
 */
const files: Array<FileUploadItem> = [
	{
		id: "beach",
		name: "beach.jpg",
		size: 2_400_000,
		image: beach,
		status: "uploading",
		progress: 60,
	},
	{
		id: "forest",
		name: "forest.jpg",
		size: 3_100_000,
		status: "error",
		error: "The connection was lost",
	},
	{ id: "city", name: "city.jpg", size: 1_800_000, status: "done" },
];
const markers = [
	"area",
	"icon",
	"choose",
	"hint",
	"item",
	"preview",
	"name",
	"size",
	"progress",
	"remove",
	"error",
	"retry",
	"status",
];
</script>

<template>
	<figure class="file-upload-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="flex justify-center px-12 pt-12 pb-8" inert aria-hidden="true">
			<div class="anatomy-stage">
				<FileUpload id="anatomy-files" aria-label="Photos" multiple :files="files" />
				<span
					v-for="(marker, index) in markers"
					:key="marker"
					class="anatomy-marker"
					:class="`anatomy-marker-${marker}`"
					>{{ index + 1 }}</span
				>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style scoped>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.file-upload-anatomy {
	color-scheme: light;
}
:global(.dark .file-upload-anatomy) {
	color-scheme: dark;
}

.anatomy-marker,
.anatomy-parts :deep(li)::before {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 999px;
	background: var(--ui-bg-inverted);
	color: var(--ui-bg);
	font-size: 0.6875rem;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	line-height: 1;
}
.anatomy-marker {
	position: absolute;
}

.anatomy-stage {
	position: relative;
	container-type: inline-size;
	width: 26rem;
	max-width: 100%;
}
/* A touch screen hides the hint, and here it's one of the parts. */
.anatomy-stage :deep([data-slot="hint"]) {
	display: inline;
}

/* The area's numbers sit around it, and the rows' beside the part each one names. */
.anatomy-marker-area {
	top: 2rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-icon {
	bottom: calc(100% + 0.5rem);
	left: 4.3rem;
}
.anatomy-marker-choose {
	bottom: calc(100% + 0.5rem);
	left: 9.3rem;
}
.anatomy-marker-hint {
	bottom: calc(100% + 0.5rem);
	left: 17.3rem;
}
.anatomy-marker-item {
	top: 8rem;
	right: calc(100% + 0.75rem);
}
.anatomy-marker-preview {
	top: 6.1rem;
	left: 0.1rem;
}
.anatomy-marker-name {
	top: 6.5rem;
	left: 8rem;
}
.anatomy-marker-size {
	top: 7.7rem;
	left: 6.6rem;
}
.anatomy-marker-progress {
	top: 8.7rem;
	right: 4.75rem;
}
.anatomy-marker-remove {
	top: 6.7rem;
	left: calc(100% + 0.75rem);
}
.anatomy-marker-error {
	top: 13.6rem;
	left: 10.3rem;
}
.anatomy-marker-retry {
	top: 15.7rem;
	left: 11rem;
}
.anatomy-marker-status {
	top: 19.8rem;
	left: 7.9rem;
}

/* On a phone the hint goes under the button, which moves both of them and the icon to the middle. */
@container (max-width: 22rem) {
	.anatomy-marker-icon {
		left: calc(50% - 4.65rem);
	}
	.anatomy-marker-choose {
		left: calc(50% + 0.45rem);
	}
	.anatomy-marker-hint {
		top: 3.75rem;
		bottom: auto;
		left: calc(50% + 4.4rem);
	}
}

/* The list from the markdown, numbered with the same markers. */
.anatomy-parts :deep(ol) {
	display: grid;
	gap: 0.5rem 1.5rem;
	margin: 0;
	padding: 0;
	list-style: none;
	counter-reset: part;
}
.anatomy-parts :deep(li) {
	position: relative;
	margin: 0;
	padding-left: 2rem;
	color: var(--ui-text-muted);
	line-height: 1.25rem;
	counter-increment: part;
}
.anatomy-parts :deep(li)::before {
	content: counter(part);
	position: absolute;
	top: 0;
	left: 0;
}
.anatomy-parts :deep(strong) {
	color: var(--ui-text-highlighted);
	font-weight: 600;
}
/* Small enough to keep the lines evenly spaced. */
.anatomy-parts :deep(code) {
	padding: 0 0.25rem;
	font-size: 0.75rem;
	line-height: 1rem;
}
</style>
