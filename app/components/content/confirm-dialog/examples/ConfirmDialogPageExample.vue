<script setup lang="ts">
import Button from "~/reference/button/Button.vue";

import "~/reference/button/tokens.css";

/**
 * `::confirm-dialog-page-example`: the page that asks with no script. It's a picture of a page, so its
 * form and its link go nowhere, and its title isn't one of this page's headings.
 */
</script>

<template>
	<ConfirmDialogExample>
		<div class="confirm-dialog-stage">
			<p class="mb-1 text-lg font-semibold">Delete Atlas?</p>
			<p class="mb-4 text-sm">
				This deletes the project and its 12 files for everyone. You can't undo it.
			</p>
			<form method="post" class="flex flex-wrap gap-2" @submit.prevent>
				<Button href="#a-page-that-asks" variant="outline" label="Keep project" @click.prevent />
				<Button type="submit" color="error" label="Delete project" />
			</form>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ConfirmDialogExample>
</template>
