<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Progress from "~/reference/progress/Progress.vue";

/**
 * `::progress-upload-example`: an upload that finishes or fails. One status message, in the
 * page from the start, says that it started, that it's halfway and how it ended. The count
 * beside the bar changes with every photo and isn't announced.
 */
const TOTAL = 10;
/** The photo the second button's upload fails on. */
const FAILS_AFTER = 6;
/** How long each pretend photo takes, in milliseconds. */
const PHOTO_TIME = 600;

const id = useId();
const done = ref(0);
const state = ref<"idle" | "uploading" | "failed" | "done">("idle");
const status = ref("");
const count = computed(() => `${done.value} of ${TOTAL} photos`);

let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

function next(fails: boolean) {
	if (fails && done.value === FAILS_AFTER) {
		state.value = "failed";
		status.value = `Couldn't upload ${TOTAL - done.value} photos. Check your connection, then try again.`;
		return;
	}
	done.value++;
	if (done.value === TOTAL) {
		state.value = "done";
		status.value = `${TOTAL} photos uploaded`;
		return;
	}
	if (done.value === TOTAL / 2) {
		status.value = `${count.value} uploaded`;
	}
	timer = setTimeout(next, PHOTO_TIME, fails);
}

function upload(fails: boolean) {
	// Trying again carries on where it stopped, so the bar never goes backwards in one upload.
	if (state.value !== "failed") {
		done.value = 0;
	}
	state.value = "uploading";
	status.value = `Uploading ${TOTAL - done.value} photos`;
	timer = setTimeout(next, PHOTO_TIME, fails);
}
</script>

<template>
	<ProgressExample>
		<div class="flex flex-col gap-1.5">
			<div class="flex justify-between gap-3">
				<span :id="id">Holiday photos</span>
				<span class="tabular-nums">{{ count }}</span>
			</div>
			<Progress
				:aria-labelledby="id"
				:value="done"
				:max="TOTAL"
				:value-text="count"
				:color="state === 'failed' ? 'error' : 'primary'"
			/>
			<p class="min-h-10" role="status">{{ status }}</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button
				size="sm"
				:disabled="state === 'uploading'"
				focusable-when-disabled
				@click="upload(false)"
			>
				{{ state === "failed" ? "Try again" : "Upload" }}
			</Button>
			<Button
				size="sm"
				variant="outline"
				:disabled="state === 'uploading' || state === 'failed'"
				focusable-when-disabled
				@click="upload(true)"
			>
				Upload and fail
			</Button>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
