<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { useExampleForm } from "../useExampleForm";

/** `::form-languages-example`: German, with its long words, and Arabic, from right to left. */
const german = useExampleForm({
	prefix: "german",
	checks: () => ({
		company: (data) =>
			data.get("company") ? undefined : "Geben Sie die Unternehmensbezeichnung ein",
		email: (data) =>
			String(data.get("email")).includes("@")
				? undefined
				: "Geben Sie eine E-Mail-Adresse ein, zum Beispiel name@example.com",
	}),
	sent: "Einladung gesendet",
});
const arabic = useExampleForm({
	prefix: "arabic",
	checks: () => ({
		company: (data) => (data.get("company") ? undefined : "أدخل اسم الشركة"),
		email: (data) =>
			String(data.get("email")).includes("@")
				? undefined
				: "أدخل عنوان بريد إلكتروني، مثل \u2066name@example.com\u2069",
	}),
	sent: "أُرسلت الدعوة",
});
</script>

<template>
	<FormExample>
		<div class="grid gap-8 sm:grid-cols-2">
			<Form
				id="german"
				v-model:errors="german.errors.value"
				lang="de"
				heading="Es gibt ein Problem"
				error-label="Fehler"
				:heading-level="4"
				:status="german.status.value"
				@check="german.onCheck"
				@submit="german.onSubmit"
			>
				<Field
					id="german-company"
					label="Unternehmensbezeichnung"
					:error="german.errorFor('company')"
				>
					<Input name="company" autocomplete="organization" />
				</Field>
				<Field id="german-email" label="E-Mail-Adresse" :error="german.errorFor('email')">
					<Input name="email" type="email" autocomplete="email" />
				</Field>
				<Button type="submit" color="primary">Einladung senden</Button>
			</Form>
			<Form
				id="arabic"
				v-model:errors="arabic.errors.value"
				lang="ar"
				dir="rtl"
				heading="هناك مشكلة"
				error-label="خطأ"
				:heading-level="4"
				:status="arabic.status.value"
				@check="arabic.onCheck"
				@submit="arabic.onSubmit"
			>
				<Field id="arabic-company" label="اسم الشركة" :error="arabic.errorFor('company')">
					<Input name="company" autocomplete="organization" />
				</Field>
				<Field id="arabic-email" label="البريد الإلكتروني" :error="arabic.errorFor('email')">
					<Input name="email" type="email" autocomplete="email" />
				</Field>
				<Button type="submit" color="primary">إرسال الدعوة</Button>
			</Form>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
