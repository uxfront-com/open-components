<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

/** `::accordion-open-example`: an accordion whose first section is open from the start. */
</script>

<template>
	<AccordionExample>
		<Accordion class="w-full max-w-md">
			<AccordionItem heading="How long does delivery take?" open>
				Two to four working days. We'll email you a link to follow it.
			</AccordionItem>
			<AccordionItem heading="Can I return something?">
				Yes, within 30 days, as long as it's unused.
			</AccordionItem>
			<AccordionItem heading="How can I pay?">By card or by bank transfer.</AccordionItem>
		</Accordion>
		<template v-if="$slots.default" #code><slot /></template>
	</AccordionExample>
</template>
