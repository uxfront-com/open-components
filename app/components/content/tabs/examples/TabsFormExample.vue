<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";
import Tabs from "~/reference/tabs/Tabs.vue";

/**
 * `::tabs-form-example`: one form over two panels, which keeps what people typed in both. When
 * a field in a closed panel is empty on submit, its tab opens and the field takes focus.
 */
const tabs = [
	{ value: "contact", label: "Contact" },
	{ value: "delivery", label: "Delivery" },
];
const open = ref("contact");
const name = ref("");
const street = ref("");
const checked = ref(false);
const sent = ref("");

const errors = computed(() => ({
	name: checked.value && !name.value ? "Enter your name" : "",
	street: checked.value && !street.value ? "Enter a street" : "",
}));

async function submit() {
	checked.value = true;
	sent.value = "";
	if (name.value && street.value) {
		sent.value = `Sending to ${name.value}, ${street.value}.`;
		return;
	}
	open.value = name.value ? "delivery" : "contact";
	await nextTick();
	document.querySelector<HTMLElement>(name.value ? "#order-street" : "#order-name")?.focus();
}
</script>

<template>
	<TabsExample>
		<form class="grid gap-4" novalidate @submit.prevent="submit">
			<Tabs id="order" v-model="open" label="Order" :tabs="tabs">
				<template #panel="{ tab }">
					<Field
						v-if="tab.value === 'contact'"
						id="order-name"
						label="Name"
						:error="errors.name"
						required
					>
						<Input v-model="name" autocomplete="off" />
					</Field>
					<Field v-else id="order-street" label="Street" :error="errors.street" required>
						<Input v-model="street" autocomplete="off" />
					</Field>
				</template>
			</Tabs>
			<div class="flex flex-wrap items-center gap-3">
				<Button type="submit">Place order</Button>
				<p role="status">{{ sent }}</p>
			</div>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
