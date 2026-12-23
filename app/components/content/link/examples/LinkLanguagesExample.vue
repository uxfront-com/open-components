<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-languages-example`: links in a right-to-left language, which mirror themselves. */
</script>

<template>
	<LinkExample>
		<div dir="rtl" lang="ar" class="flex flex-col items-start gap-3">
			<p>اقرأ <Link label="سياسة الخصوصية" href="#privacy-ar" /> قبل التسجيل.</p>
			<Link variant="standalone" label="كل الفواتير" href="#invoices-ar">
				<template #trailing
					><UIcon name="i-lucide-arrow-right" mode="svg" class="rtl:-scale-x-100"
				/></template>
			</Link>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
