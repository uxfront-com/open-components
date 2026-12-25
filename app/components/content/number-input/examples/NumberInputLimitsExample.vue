<script setup lang="ts">
import Field from "~/reference/field/Field.vue";
import NumberInput from "~/reference/number-input/NumberInput.vue";

/** `::number-input-limits-example`: a lowest and a highest number, and steps of 5 between them. */
const minutes = ref<number | null>(15);
</script>

<template>
	<NumberInputExample>
		<div class="max-w-xs">
			<Field id="limits" label="Break, in minutes" hint="From 5 to 60, in steps of 5.">
				<NumberInput id="limits" v-model="minutes" :min="5" :max="60" :step="5" />
			</Field>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</NumberInputExample>
</template>
