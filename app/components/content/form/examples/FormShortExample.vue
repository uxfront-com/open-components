<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { checkEmail, wait } from "../checks";
import { useExampleForm } from "../useExampleForm";

/** `::form-short-example`: signing in, with no summary. The server refuses any password but "open sesame". */
const password = ref("");
const { errors, loading, status, errorFor, onCheck, onSubmit } = useExampleForm({
	prefix: "sign-in",
	checks: () => ({
		email: (data) => checkEmail(String(data.get("email"))),
		password: (data) => (data.get("password") ? undefined : "Enter your password"),
	}),
	async send(data) {
		await wait(800);
		if (data.get("password") !== "open sesame") {
			// The one value that's cleared after an error: a password the server refused.
			password.value = "";
			return [
				{
					name: "password",
					id: "sign-in-password",
					message: "That password doesn't match this email address. Enter it again.",
				},
			];
		}
	},
	sent: "You're signed in",
});
</script>

<template>
	<FormExample>
		<Form
			id="sign-in"
			v-model:errors="errors"
			:loading="loading"
			:status="status"
			:summary="false"
			heading="We couldn't sign you in"
			@check="onCheck"
			@submit="onSubmit"
		>
			<Field id="sign-in-email" label="Email address" :error="errorFor('email')" required>
				<Input name="email" type="email" autocomplete="username" />
			</Field>
			<Field id="sign-in-password" label="Password" :error="errorFor('password')" required>
				<Input v-model="password" name="password" type="password" autocomplete="current-password" />
			</Field>
			<Button type="submit" color="primary" :loading="loading" loading-label="Signing in">
				Sign in
			</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
