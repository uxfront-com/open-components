<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-languages-example`: a long German label that wraps, and a code on an Arabic page, which still runs left to right. */
</script>

<template>
	<OtpInputExample>
		<div class="grid w-full max-w-xl gap-x-8 gap-y-6 sm:grid-cols-2">
			<Field
				id="code-de"
				lang="de"
				label="Sicherheitscode zur Bestätigung Ihrer Mobilfunknummer"
				hint="Die 6 Ziffern aus unserer Textnachricht"
			>
				<OtpInput name="code-de" size="sm" />
			</Field>
			<div dir="rtl" lang="ar">
				<Field id="code-ar" label="رمز الأمان" hint="الأرقام الستة التي أرسلناها إلى هاتفك">
					<OtpInput name="code-ar" size="sm" />
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>
