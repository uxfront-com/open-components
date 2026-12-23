<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

/** `::accordion-restyle-example`: an accordion with roomier headers and stronger dividers, from its variables. */
</script>

<template>
	<AccordionExample>
		<Accordion class="accordion-restyle-example-roomy w-full max-w-md">
			<AccordionItem heading="How long does delivery take?"
				>Two to four working days.</AccordionItem
			>
			<AccordionItem heading="Can I return something?">Yes, within 30 days.</AccordionItem>
		</Accordion>
		<template v-if="$slots.default" #code><slot /></template>
	</AccordionExample>
</template>

<style scoped>
.accordion-restyle-example-roomy {
	--accordion--border-color: var(--color--primary);
	--accordion--padding-inline: 1rem;
	--accordion--trigger--min-height: 3.5rem;
	--accordion--icon--size: 1.25rem;
}
</style>
