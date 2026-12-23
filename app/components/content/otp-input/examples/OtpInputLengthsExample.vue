<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-lengths-example`: codes of four, six and eight digits, all empty. */
</script>

<template>
	<OtpInputExample>
		<div class="grid min-w-0 gap-6">
			<Field id="door-code" label="Door code" hint="The 4 digits on your booking">
				<OtpInput name="door-code" :length="4" autocomplete="off" />
			</Field>
			<Field id="phone-code" label="Security code" hint="The 6 digits we sent to your phone">
				<OtpInput name="phone-code" />
			</Field>
			<Field id="backup-code" label="Backup code" hint="8 digits, from the list you printed">
				<OtpInput name="backup-code" :length="8" autocomplete="off" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>
