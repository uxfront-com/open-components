<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/** `::otp-input-states-example`: an invalid code with its message, a read-only one and a disabled one. */
</script>

<template>
	<OtpInputExample>
		<div class="grid min-w-0 gap-6">
			<Field
				id="wrong-code"
				label="Security code"
				hint="The 6 digits we sent to your phone"
				error="That code isn't right. Check the message and try again."
			>
				<OtpInput name="wrong-code" value="123465" />
			</Field>
			<Field id="checked-code" label="Code we're checking">
				<OtpInput name="checked-code" value="123456" readonly />
			</Field>
			<Field id="later-code" label="Code from your new phone" hint="Add the phone first" disabled>
				<OtpInput name="later-code" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>
