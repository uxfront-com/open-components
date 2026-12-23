<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-letters-example`: a code of eight letters and digits. */
</script>

<template>
	<OtpInputExample>
		<Field
			id="recovery-code"
			label="Recovery code"
			hint="8 letters and digits, from the list you saved"
		>
			<OtpInput
				name="code"
				:length="8"
				characters="letters-and-digits"
				:group-size="4"
				autocomplete="off"
			/>
		</Field>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>
