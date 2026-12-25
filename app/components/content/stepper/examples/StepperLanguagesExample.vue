<script setup lang="ts">
import Stepper from "~/reference/stepper/Stepper.vue";
import type { StepperLabels, StepperStep } from "~/reference/stepper/Stepper.vue";

/** `::stepper-languages-example`: German, whose long words wrap, and Arabic, right to left. */
const german: Array<StepperStep> = [
	{ value: "cart", label: "Warenkorb", status: "done" },
	{ value: "address", label: "Rechnungsadresse", status: "error" },
	{ value: "delivery", label: "Versandbenachrichtigungen", reachable: true },
	{ value: "payment", label: "Zahlungsinformationen" },
];
const germanLabels: StepperLabels = {
	current: "aktueller Schritt",
	done: "erledigt",
	todo: "noch offen",
	error: "bitte korrigieren",
	optional: "optional",
	summary: "Schritt {step} von {steps}",
};

const arabic: Array<StepperStep> = [
	{ value: "cart", label: "السلة", status: "done" },
	{ value: "address", label: "العنوان", status: "error" },
	{ value: "delivery", label: "التوصيل", reachable: true },
	{ value: "payment", label: "الدفع" },
];
const arabicLabels: StepperLabels = {
	current: "الخطوة الحالية",
	done: "مكتملة",
	todo: "لم تكتمل بعد",
	error: "تحتاج إلى تصحيح",
	optional: "اختيارية",
	summary: "الخطوة {step} من {steps}",
};
</script>

<template>
	<StepperExample>
		<div class="grid gap-8">
			<Stepper
				lang="de"
				label="Bestellung"
				model-value="delivery"
				:steps="german"
				:labels="germanLabels"
			/>
			<Stepper
				lang="ar"
				dir="rtl"
				label="الطلب"
				model-value="delivery"
				:steps="arabic"
				:labels="arabicLabels"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</StepperExample>
</template>
