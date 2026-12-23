<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import DropdownMenu from "~/reference/dropdown-menu/DropdownMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import FieldGroup from "~/reference/field-group/FieldGroup.vue";
import Input from "~/reference/input/Input.vue";
import Popover from "~/reference/popover/Popover.vue";
import Tooltip from "~/reference/tooltip/Tooltip.vue";

/** `::field-group-overlays-example`: a popover, a tooltip and a menu, each beside its trigger. */
</script>

<template>
	<FieldGroupExample>
		<FieldGroup label="Project actions">
			<Button variant="outline" popovertarget="project-filters" aria-haspopup="dialog"
				>Filters</Button
			>
			<Popover id="project-filters" title="Filters">
				<form class="flex items-end gap-2" @submit.prevent>
					<Input aria-label="Owner" placeholder="Owner" size="sm" />
					<Button type="submit" size="sm" color="primary">Apply</Button>
				</form>
			</Popover>
			<Tooltip id="archive-tooltip" v-slot="{ trigger }" label="Archived projects stay in search">
				<Button variant="outline" v-bind="trigger">Archive</Button>
			</Tooltip>
			<Button variant="outline" popovertarget="project-more" aria-haspopup="menu">More</Button>
			<DropdownMenu id="project-more">
				<DropdownMenuItem>Rename</DropdownMenuItem>
				<DropdownMenuItem>Duplicate</DropdownMenuItem>
			</DropdownMenu>
		</FieldGroup>
		<template v-if="$slots.default" #code><slot /></template>
	</FieldGroupExample>
</template>
