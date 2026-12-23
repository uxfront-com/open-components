<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";
import Select from "~/reference/select/Select.vue";

const currencies = [
	{ value: "eur", label: "يورو" },
	{ value: "usd", label: "دولار" },
];

/** `::field-group-languages-example`: Arabic, right to left. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup orientation="responsive" dir="rtl" lang="ar" label="تحويل الأموال">
			<Select aria-label="العملة" :options="currencies" model-value="eur" />
			<Input aria-label="المبلغ" inputmode="decimal" model-value="100" />
			<Button color="primary">تحويل</Button>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
