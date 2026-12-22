<script setup lang="ts">
import Badge from "~/reference/badge/Badge.vue";
import Button from "~/reference/button/Button.vue";

/** `::badge-count-example`: counts that say what they count, in a button, beside a heading's text, and capped at "99+". */
</script>

<template>
	<BadgeExample>
		<Button variant="outline">
			Inbox <Badge color="error" size="sm" label="3" accessible-label="3 unread messages" />
		</Button>
		<h4 class="px-4 text-lg font-semibold">
			Issues <Badge variant="soft" label="12" accessible-label="12 open" />
		</h4>
		<Button variant="outline">
			Chat <Badge color="error" size="sm" label="99+" accessible-label="99+ unread messages" />
		</Button>
		<template v-if="$slots.default" #code><slot /></template>
	</BadgeExample>
</template>
