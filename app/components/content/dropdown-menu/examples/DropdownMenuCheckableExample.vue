<script setup lang="ts">
import { ref } from "vue";

import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuCheckboxItem from "~/reference/dropdown-menu/DropdownMenuCheckboxItem.vue";
import DropdownMenuRadioGroup from "~/reference/dropdown-menu/DropdownMenuRadioGroup.vue";
import DropdownMenuRadioItem from "~/reference/dropdown-menu/DropdownMenuRadioItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/** `::dropdown-menu-checkable-example`: a checkbox item, and a radio group with its label. */
const showArchived = ref(true);
const sort = ref("name");
</script>

<template>
	<DropdownMenuExample>
		<div class="py-8">
			<Button popovertarget="view-options" aria-haspopup="menu" variant="outline">View</Button>
			<DropdownMenu id="view-options">
				<DropdownMenuCheckboxItem v-model:checked="showArchived"
					>Show archived</DropdownMenuCheckboxItem
				>
				<DropdownMenuSeparator />
				<DropdownMenuRadioGroup v-model="sort" label="Sort by">
					<DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="modified">Date modified</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
			</DropdownMenu>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DropdownMenuExample>
</template>
