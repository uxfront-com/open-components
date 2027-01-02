<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Chip from "~/reference/chip/Chip.vue";

/** `::chip-languages-example`: the same count in German, left to right, and in Arabic, right to left. */
</script>

<template>
	<ChipExample>
		<div lang="de">
			<Chip color="error" label="5">
				<Button variant="outline" label="Posteingang, 5 ungelesen" />
			</Chip>
		</div>
		<div dir="rtl" lang="ar">
			<Chip color="error" label="5">
				<Button variant="outline" label="البريد الوارد، 5 غير مقروءة" />
			</Chip>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChipExample>
</template>
