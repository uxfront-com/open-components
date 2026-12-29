<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Toolbar from "~/reference/toolbar/Toolbar.vue";
import Tooltip from "~/reference/tooltip/Tooltip.vue";

const hasCopied = ref(false);

/** `::toolbar-disabled-example`: Paste is disabled until something is copied, and says why. */
</script>

<template>
	<ToolbarExample>
		<Toolbar label="Clipboard">
			<Button variant="outline" @click="hasCopied = true">Cut</Button>
			<Button variant="outline" @click="hasCopied = true">Copy</Button>
			<Tooltip
				v-slot="{ trigger }"
				:label="hasCopied ? 'Pastes what you copied last' : 'Cut or copy something first'"
			>
				<Button v-bind="trigger" variant="outline" :disabled="!hasCopied" focusable-when-disabled
					>Paste</Button
				>
			</Tooltip>
		</Toolbar>
		<template v-if="$slots.default" #code><slot /></template>
	</ToolbarExample>
</template>
