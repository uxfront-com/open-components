<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-restyle-example`: an OTP Input with taller, rounder cells in the primary color, from its variables. */
</script>

<template>
	<OtpInputExample>
		<Field id="roomy-code" label="Security code" hint="The 6 digits we sent to your phone">
			<OtpInput name="code" class="otp-input-restyle-example-roomy" />
		</Field>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>

<style scoped>
.otp-input-restyle-example-roomy {
	--otp-input--cell--width: 2.75rem;
	--otp-input--cell--height: 3.25rem;
	--otp-input--cell--radius: 0.75rem;
	--otp-input--cell--border-color: var(--color--primary);
	--otp-input--font-size: 1.5rem;
}
</style>
