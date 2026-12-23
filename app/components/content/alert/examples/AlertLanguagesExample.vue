<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

/**
 * `::alert-languages-example`: an alert in Arabic, right to left, with its hidden words translated
 * too. Closing it moves focus to the button that brings it back.
 */
const open = ref(true);
const reopen = useTemplateRef<InstanceType<typeof Button>>("reopen");

async function close() {
	open.value = false;
	await nextTick();
	(reopen.value?.$el as HTMLElement | undefined)?.focus();
}
</script>

<template>
	<AlertExample>
		<Alert
			v-if="open"
			dir="rtl"
			lang="ar"
			type="error"
			heading="فشل الدفع"
			closable
			close-label="إغلاق"
			:type-labels="{ error: 'خطأ' }"
			@close="close"
		>
			رفض البنك بطاقتك. جرّب بطاقة أخرى.
			<template #actions><Button size="sm" variant="outline">تغيير البطاقة</Button></template>
		</Alert>
		<div v-else>
			<Button ref="reopen" size="sm" variant="outline" @click="open = true"
				>Show the alert again</Button
			>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>
