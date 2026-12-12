<script setup lang="ts">
// This app.vue replaces the Docus one, so docs pages, the changelog and the blog
// mount the Docus shell (header, sidebar, search) themselves. The homepage brings its own,
// and doesn't load this one.
const DocusApp = defineAsyncComponent(() => import("docus/app/app.vue"));
// The reference Toaster, once for the whole app, as the Toast page asks. Only its pages show
// toasts, so only they load it.
const Toaster = defineAsyncComponent(() => import("~/reference/toast/Toaster.vue"));

const route = useRoute();
const usesDocus = computed(() =>
	["/docs", "/changelog", "/blog"].some(
		(base) => route.path === base || route.path.startsWith(`${base}/`),
	),
);

const showsToasts = computed(() => route.path.startsWith("/docs/components/toast"));

useHead({
	titleTemplate: (title) => (title ? `${title} - Open Components` : "Open Components"),
});
</script>

<template>
	<NuxtRouteAnnouncer />
	<DocusApp v-if="usesDocus" />
	<NuxtPage v-else />
	<Toaster v-if="showsToasts" class="toast-example" />
</template>
