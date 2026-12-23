<script setup lang="ts">
import Progress from "~/reference/progress/Progress.vue";

/** `::progress-languages-example`: a known and an unknown bar in a right-to-left language, which mirror. */
const id = useId();
</script>

<template>
	<ProgressExample>
		<div dir="rtl" lang="ar" class="flex flex-col gap-5">
			<div class="flex flex-col gap-1.5">
				<div class="flex justify-between gap-3">
					<span :id="`${id}-upload`">جارٍ رفع الملفات</span>
					<span>٣ من ١٠ ملفات</span>
				</div>
				<Progress
					:aria-labelledby="`${id}-upload`"
					:value="3"
					:max="10"
					value-text="٣ من ١٠ ملفات"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<span :id="`${id}-export`">جارٍ تجهيز ملف التصدير</span>
				<Progress :aria-labelledby="`${id}-export`" />
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ProgressExample>
</template>
