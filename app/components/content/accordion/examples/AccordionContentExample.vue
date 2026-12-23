<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

/** `::accordion-content-example`: sections with links, a list and a heading one level down. */
</script>

<template>
	<AccordionExample>
		<Accordion class="w-full max-w-md">
			<AccordionItem heading="Returns" open>
				<div class="flex flex-col gap-3">
					<p>You can return anything unused within 30 days.</p>
					<h4 class="font-semibold">What to send back</h4>
					<ul class="list-disc ps-5">
						<li>The item, in its box</li>
						<li>The charger and the cables</li>
						<li>The return label from your email</li>
					</ul>
					<p><a href="#content">Start a return</a></p>
				</div>
			</AccordionItem>
			<AccordionItem heading="Repairs">
				<p>We repair what we make. <a href="#content">Ask for a repair</a></p>
			</AccordionItem>
		</Accordion>
		<template v-if="$slots.default" #code><slot /></template>
	</AccordionExample>
</template>
