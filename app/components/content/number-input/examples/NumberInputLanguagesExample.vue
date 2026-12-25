<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";

import { german, persian } from "../labels";

/** `::number-input-languages-example`: one number in American English, German and Persian, right to left. */
const fields = [
	{ id: "distance-us", locale: "en-US", dir: "ltr", label: "Distance", labels: undefined },
	{ id: "distance-de", locale: "de-DE", dir: "ltr", label: "Entfernung", labels: german },
	{ id: "distance-fa", locale: "fa-IR", dir: "rtl", label: "مسافت", labels: persian },
];
const distance = ref<number | null>(1234.5);
</script>

<template>
	<NumberInputExample>
		<div class="flex max-w-xs flex-col gap-5">
			<div v-for="{ id, label, dir, locale, labels } in fields" :key="id" :dir="dir" :lang="locale">
				<Field :id="id" :label="label">
					<NumberInput :id="id" v-model="distance" :step="0.5" :locale="locale" :labels="labels" />
				</Field>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NumberInputExample>
</template>
