<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import OtpInput from "~/reference/otp-input/OtpInput.vue";

/**
 * `::otp-input-form-example`: a form with one six-digit code. `123456` is right, `000000` has
 * expired and anything else is wrong, so people can read each message.
 */
const MESSAGES = {
	short: "Enter all 6 digits.",
	wrong: "That code isn't right. Check the message and try again.",
	expired: "That code has expired. Send a new one.",
};

const code = ref("");
const error = ref("");
const status = ref("");
const checking = ref(false);
const otp = useTemplateRef("otp");

/** Stands in for the server, which would take a moment. */
async function verify(value: string) {
	await new Promise((resolve) => {
		setTimeout(resolve, 800);
	});
	if (value === "123456") {
		return undefined;
	}
	return value === "000000" ? "expired" : "wrong";
}

async function check() {
	if (checking.value) {
		return;
	}
	status.value = "";
	let problem: keyof typeof MESSAGES | undefined = "short";
	if (code.value.length === 6) {
		checking.value = true;
		status.value = "Checking your code…";
		problem = await verify(code.value);
		checking.value = false;
	}
	error.value = problem ? MESSAGES[problem] : "";
	status.value = problem ? "" : "Your phone number is confirmed.";
	if (problem) {
		// Once the message is in the page, so screen readers read it with the field.
		await nextTick();
		otp.value?.input?.focus();
	}
}

function sendNewCode() {
	error.value = "";
	status.value = "We sent a new code. It lasts 10 minutes.";
}
</script>

<template>
	<OtpInputExample>
		<form class="grid min-w-0 gap-4" novalidate @submit.prevent="check">
			<Field
				id="security-code"
				label="Security code"
				hint="The 6 digits we sent to the number ending in 42. They last 10 minutes."
				:error="error"
				required
			>
				<OtpInput ref="otp" v-model="code" name="code" :readonly="checking" />
			</Field>
			<div class="flex flex-wrap gap-2">
				<Button type="submit" color="primary">Confirm</Button>
				<Button variant="ghost" @click="sendNewCode">Send a new code</Button>
			</div>
			<p class="otp-input-form-example-status text-sm" role="status">{{ status }}</p>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</OtpInputExample>
</template>

<style scoped>
.otp-input-form-example-status {
	/* Keeps its line while it's empty, so the example doesn't jump. */
	min-height: 1.25rem;
}
</style>
