<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";

/** `::alert-languages-example`: an alert in Arabic, right to left, with its hidden words translated too. */
</script>

<template>
	<AlertExample>
		<Alert
			dir="rtl"
			lang="ar"
			type="error"
			heading="فشل الدفع"
			closable
			close-label="إغلاق"
			:type-labels="{ error: 'خطأ' }"
		>
			رفض البنك بطاقتك. جرّب بطاقة أخرى.
			<template #actions><Button size="sm" variant="outline">تغيير البطاقة</Button></template>
		</Alert>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>
