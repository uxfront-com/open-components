<script setup lang="ts">
import Accordion from "~/reference/accordion/Accordion.vue";
import AccordionItem from "~/reference/accordion/AccordionItem.vue";

/**
 * `::accordion-single-example`: one section open at a time. The first is long, so opening
 * one below it moves the page, and the pressed header stays on screen, clear
 * of the site's sticky header.
 */
</script>

<template>
	<AccordionExample>
		<Accordion
			name="warranty"
			class="w-full max-w-md [&_summary]:scroll-mt-32 lg:[&_summary]:scroll-mt-20"
		>
			<AccordionItem heading="What does the warranty cover?" open>
				<div class="flex flex-col gap-3">
					<p>
						The warranty covers faults in the materials and in how we built it, for two years from
						the day it was delivered. If a part fails in normal use, we repair it. If we can't, we
						replace it with the same model, or with the closest one we still make.
					</p>
					<p>
						It covers the motor, the battery, the frame, the display and the charger. The battery
						counts as faulty when it holds less than 70% of its first charge within those two years.
					</p>
					<p>
						It doesn't cover parts that wear out, like tires, brake pads and grips, or damage from a
						fall, from water inside the display or from a charger we didn't make.
					</p>
					<p>
						A repair doesn't start the two years again. A part we replace has a warranty of its own,
						for six months or until the first one ends, whichever is later.
					</p>
				</div>
			</AccordionItem>
			<AccordionItem heading="How do I ask for a repair?">
				Send us your order number and a photo of the fault. We answer within one working day.
			</AccordionItem>
			<AccordionItem heading="Who pays for shipping?">
				We do, both ways, for every repair the warranty covers.
			</AccordionItem>
		</Accordion>
		<template v-if="$slots.default" #code><slot /></template>
	</AccordionExample>
</template>
