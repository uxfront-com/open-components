<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-grouped-example`: a six-digit code in two groups of three, with a dash that's only drawn. */
</script>

<template>
	<OtpInputExample>
		<Field id="grouped-code" label="Security code" hint="The 6 digits we sent to your phone">
			<OtpInput name="code" :group-size="3" />
		</Field>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>
