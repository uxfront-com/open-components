<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-icons-example`: a leading and a trailing icon. Each name is written out, so the icons are in the static build. */
</script>

<template>
	<LinkExample>
		<div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
			<Link variant="standalone" label="Annual report (PDF, 2 MB)" href="#annual-report">
				<template #leading><UIcon name="i-lucide-file-text" mode="svg" /></template>
			</Link>
			<Link variant="standalone" label="All invoices" href="#all-invoices">
				<template #trailing
					><UIcon name="i-lucide-arrow-right" mode="svg" class="rtl:-scale-x-100"
				/></template>
			</Link>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
