<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Form from "~/reference/form/Form.vue";
import type { FormError } from "~/reference/form/Form.vue";
import Input from "~/reference/input/Input.vue";

import { messageFor, wait } from "../checks";

/** `::form-slow-check-example`: a username that's checked on a slow server, and answers that come too late. */
const TAKEN = new Set(["ada", "grace"]);
const username = ref("");
const errors = ref<Array<FormError>>([]);
const loading = ref(false);
const status = ref("");

async function find(value: string) {
	if (!value) {
		return "Enter a username";
	}
	await wait(1500);
	return TAKEN.has(value) ? `${value} is taken. Try ${value}-lovelace.` : undefined;
}

const listOf = (message?: string): Array<FormError> =>
	message ? [{ name: "username", id: "profile-username", message }] : [];

async function check() {
	const asked = username.value;
	// People are typing again, so what was wrong with the last value says nothing about this one.
	errors.value = [];
	const message = await find(asked);
	// An answer about a value that has changed since is dropped.
	if (asked === username.value && !loading.value) {
		errors.value = listOf(message);
	}
}

async function submit() {
	status.value = "";
	loading.value = true;
	errors.value = listOf(await find(username.value));
	loading.value = false;
	if (!errors.value.length) {
		status.value = `Your username is ${username.value}`;
	}
}
</script>

<template>
	<FormExample>
		<Form
			id="profile"
			v-model:errors="errors"
			:loading="loading"
			:status="status"
			:summary="false"
			@check="check"
			@submit.prevent="submit"
		>
			<Field
				id="profile-username"
				label="Username"
				hint="ada and grace are taken"
				:error="messageFor(errors, 'username')"
				required
			>
				<Input v-model="username" name="username" autocomplete="off" />
			</Field>
			<Button type="submit" color="primary" :loading="loading" loading-label="Saving">
				Save username
			</Button>
		</Form>
		<template v-if="$slots.default" #code><slot /></template>
	</FormExample>
</template>
