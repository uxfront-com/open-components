<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Skeleton from "~/reference/skeleton/Skeleton.vue";

/**
 * `::skeleton-failure-example`: a load that fails, then works when it's tried again. The
 * message takes the skeleton's place, and the button sits outside the region, so it keeps
 * its focus through all of it.
 */
/** How long trying again takes, in milliseconds. */
const RETRY_TIME = 1500;

const LABELS = {
	waiting: "Let it fail",
	failed: "Try again",
	retrying: "Try again",
	loaded: "Start again",
};
const MESSAGES = {
	waiting: "Loading your messages",
	failed: "Couldn't load your messages. Check your connection, then try again.",
	retrying: "Loading your messages",
	loaded: "Messages loaded",
};

const state = ref<keyof typeof LABELS>("waiting");
const loading = computed(() => state.value === "waiting" || state.value === "retrying");

let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

function press() {
	if (state.value === "failed") {
		state.value = "retrying";
		timer = setTimeout(() => (state.value = "loaded"), RETRY_TIME);
		return;
	}
	state.value = state.value === "waiting" ? "failed" : "waiting";
}
</script>

<template>
	<SkeletonExample>
		<div class="flex items-center justify-between gap-3">
			<p class="font-semibold">Messages</p>
			<Button
				size="sm"
				variant="outline"
				:disabled="state === 'retrying'"
				focusable-when-disabled
				@click="press"
			>
				{{ LABELS[state] }}
			</Button>
		</div>
		<!-- As tall as the longest message and the region together, so the page below stays put. -->
		<div class="flex min-h-22 flex-col gap-3">
			<p role="status">{{ MESSAGES[state] }}</p>
			<section v-if="state !== 'failed'" aria-label="Messages" :aria-busy="loading">
				<Skeleton v-if="loading" :lines="2" />
				<template v-else>
					<p>Grace: The build is green again.</p>
					<p>Ada: Lunch at noon?</p>
				</template>
			</section>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</SkeletonExample>
</template>
