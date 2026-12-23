<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";
import Tabs from "~/reference/tabs/Tabs.vue";

/** `::tabs-link-example`: links that open a tab, and one to a field inside a closed panel. */
const tabs = [
	{ value: "about", label: "About" },
	{ value: "people", label: "People" },
	{ value: "address", label: "Address" },
];
</script>

<template>
	<TabsExample>
		<p class="tabs-links mb-4">
			Go to <a href="#company-people">People</a>, or to the <a href="#company-city">City</a> field.
		</p>
		<Tabs id="company" label="Company" :tabs="tabs">
			<template #panel="{ tab }">
				<p v-if="tab.value === 'about'">What the company does, in a sentence or two.</p>
				<p v-else-if="tab.value === 'people'">Everyone who works here.</p>
				<Field v-else id="company-city" label="City"><Input /></Field>
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>

<style>
.tabs-links a {
	color: var(--color--primary-text);
	text-decoration: underline;
}
</style>
