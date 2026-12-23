<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

/** `::accordion-languages-example`: a long German heading that wraps, and Arabic, right to left. */
</script>

<template>
	<AccordionExample>
		<div class="grid w-full max-w-xl gap-x-8 gap-y-6 sm:grid-cols-2">
			<Accordion lang="de">
				<AccordionItem
					heading="Wie funktioniert die Rücksendung von Haushaltsgroßgeräten innerhalb der Widerrufsfrist?"
				>
					Wir holen das Gerät kostenlos bei Ihnen ab.
				</AccordionItem>
				<AccordionItem heading="Wie kann ich bezahlen?">
					Mit Karte oder per Überweisung.
				</AccordionItem>
			</Accordion>
			<Accordion dir="rtl" lang="ar">
				<AccordionItem heading="كم يستغرق التوصيل؟">من يومين إلى أربعة أيام عمل.</AccordionItem>
				<AccordionItem heading="هل يمكنني إرجاع منتج؟">نعم، خلال 30 يومًا.</AccordionItem>
			</Accordion>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AccordionExample>
</template>
