<script setup lang="ts">
import Tabs from "~/reference/tabs/Tabs.vue";

/** `::tabs-wrap-example`: twelve tabs, one with a long label, which wrap onto as many rows as they need. */
const tabs = [
	"General",
	"Members",
	"Roles",
	"Billing",
	"Invoices",
	"Security and single sign-on for everyone in the organization",
	"Domains",
	"Webhooks",
	"API keys",
	"Audit log",
	"Exports",
	"Danger zone",
].map((label) => ({ value: label.toLowerCase().replaceAll(/[^a-z]+/g, "-"), label }));
</script>

<template>
	<TabsExample>
		<Tabs id="organization" label="Organization" :tabs="tabs">
			<template #panel="{ tab }">
				<p>{{ tab.label }}</p>
			</template>
		</Tabs>
		<template v-if="$slots.default" #code><slot /></template>
	</TabsExample>
</template>
