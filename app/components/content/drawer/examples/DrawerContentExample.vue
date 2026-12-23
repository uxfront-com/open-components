<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Drawer from "~/reference/drawer/Drawer.vue";
import Input from "~/reference/input/Input.vue";
import type { InputProps } from "~/reference/input/Input.vue";
import Textarea from "~/reference/textarea/Textarea.vue";

/**
 * `::drawer-content-example`: a form that's taller than a phone's screen. Its first field is
 * at the top, so the drawer opens at its start, and its actions stay in view.
 */
const open = ref(false);

const fields: Array<{
	id: string;
	label: string;
	autocomplete: string;
	type?: InputProps["type"];
}> = [
	{ id: "name", label: "Full name", autocomplete: "name" },
	{ id: "email", label: "Email address", autocomplete: "email", type: "email" },
	{ id: "phone", label: "Phone number", autocomplete: "tel", type: "tel" },
	{ id: "street", label: "Street and number", autocomplete: "address-line1" },
	{ id: "apartment", label: "Apartment or floor (optional)", autocomplete: "address-line2" },
	{ id: "city", label: "City", autocomplete: "address-level2" },
	{ id: "postal-code", label: "Postal code", autocomplete: "postal-code" },
	{ id: "country", label: "Country", autocomplete: "country-name" },
];
</script>

<template>
	<DrawerExample>
		<Button variant="outline" @click="open = true">Add an address</Button>
		<Drawer
			id="content-address"
			title="Delivery address"
			description="Where we send your order, and who to call about it."
			:open="open"
			@close="open = false"
		>
			<div class="flex flex-col gap-4">
				<div v-for="field in fields" :key="field.id" class="flex flex-col gap-1.5">
					<label :for="`content-${field.id}`" class="text-sm font-medium">{{ field.label }}</label>
					<Input
						:id="`content-${field.id}`"
						:type="field.type"
						:autocomplete="field.autocomplete"
					/>
				</div>
				<div class="flex flex-col gap-1.5">
					<label for="content-note" class="text-sm font-medium"
						>Note for the driver (optional)</label
					>
					<Textarea id="content-note" />
				</div>
			</div>
			<template #actions>
				<Button variant="outline" @click="open = false">Cancel</Button>
				<Button color="primary" @click="open = false">Save address</Button>
			</template>
		</Drawer>
		<template v-if="$slots.default" #code><slot /></template>
	</DrawerExample>
</template>
