<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import ToggleGroup from "~/reference/toggle-group/ToggleGroup.vue";

const range = ref("week");
const ranges = [
	{ value: "day", label: "Day" },
	{ value: "week", label: "Week" },
	{ value: "month", label: "Month" },
];
const sent = ref("");

function show(event: Event) {
	sent.value = String(new FormData(event.target as HTMLFormElement).get("range"));
}

/** `::toggle-group-form-example`: one on, sent with its form, which puts it back when it's reset. */
</script>

<template>
	<ToggleGroupExample>
		<form class="flex flex-col items-start gap-4" @submit.prevent="show" @reset="sent = ''">
			<ToggleGroup v-model="range" name="range" :options="ranges" label="Range" />
			<div class="flex gap-2">
				<Button type="submit" color="primary">Show report</Button>
				<Button type="reset" variant="outline">Reset</Button>
			</div>
			<output class="text-sm">{{ sent ? `Sent: range=${sent}` : "Nothing sent yet" }}</output>
		</form>
		<template v-if="$slots.default" #code><slot /></template>
	</ToggleGroupExample>
</template>
