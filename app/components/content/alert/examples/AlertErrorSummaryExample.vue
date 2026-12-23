<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";

/**
 * `::alert-error-summary-example`: a form whose summary takes focus after a failed submit, and
 * links to each field that's wrong. It has no `announce`, since focus already reads it.
 */
const name = ref("");
const email = ref("");
const errors = ref<Array<{ id: string; message: string }>>([]);
const sent = ref(false);
const summary = useTemplateRef<InstanceType<typeof Alert>>("summary");

const heading = computed(() =>
	errors.value.length === 1 ? "There's a problem" : `There are ${errors.value.length} problems`,
);
const errorFor = (id: string) => errors.value.find((error) => error.id === id)?.message;

async function submit() {
	errors.value = [
		!name.value.trim() && { id: "alert-name", message: "Enter your name" },
		!email.value.includes("@") && {
			id: "alert-email",
			message: "Enter an email address, like name@example.com",
		},
	].filter((error) => error !== false);
	sent.value = !errors.value.length;
	await nextTick();
	(summary.value?.$el as HTMLElement | undefined)?.focus();
}
</script>

<template>
	<AlertExample>
		<form class="grid gap-4" novalidate @submit.prevent="submit">
			<Alert
				v-if="errors.length"
				ref="summary"
				type="error"
				:heading="heading"
				:heading-level="3"
				role="group"
				:aria-label="heading"
				tabindex="-1"
			>
				<ul class="alert-summary-links">
					<li v-for="error in errors" :key="error.id">
						<a :href="`#${error.id}`">{{ error.message }}</a>
					</li>
				</ul>
			</Alert>
			<Alert v-if="sent" type="success" announce="polite" heading="Invitation sent" />
			<Field id="alert-name" label="Name" :error="errorFor('alert-name')">
				<Input v-model="name" name="name" autocomplete="off" />
			</Field>
			<Field id="alert-email" label="Email" :error="errorFor('alert-email')">
				<Input v-model="email" name="email" type="email" autocomplete="off" />
			</Field>
			<div><Button type="submit">Send invitation</Button></div>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</AlertExample>
</template>

<style scoped>
.alert-summary-links {
	margin: 0;
	padding-inline-start: 1.25rem;
	list-style: disc;
}
.alert-summary-links a {
	color: inherit;
	text-decoration: underline;
	text-underline-offset: 0.2em;
}
.alert-summary-links a:focus-visible {
	outline: 2px solid var(--color--focus);
	outline-offset: 2px;
}
</style>
