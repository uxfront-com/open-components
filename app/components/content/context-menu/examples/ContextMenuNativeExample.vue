<script setup lang="ts">
import ContextMenu from "~/reference/context-menu/ContextMenu.vue";
import DropdownMenuItem from "~/reference/dropdown-menu/DropdownMenuItem.vue";
import DropdownMenuSeparator from "~/reference/dropdown-menu/DropdownMenuSeparator.vue";

/**
 * `::context-menu-native-example`: rows with a link, a text field and text to select, to see
 * where the Context Menu opens and where the browser's own menu stays.
 */
const { path } = useRoute();
const pages = [
	{ id: "guidelines", name: "Guidelines" },
	{ id: "brand", name: "Brand book" },
];
const field = ref("Untitled page");
const opened = ref("");
const ran = ref("");

const nameOf = (id: string) => pages.find((page) => page.id === id)?.name ?? field.value;
const openInNewTab = () => window.open(path, "_blank", "noopener");
const copyLink = async (id: string) => {
	await navigator.clipboard.writeText(new URL(path, location.href).href);
	ran.value = `Copy link on ${nameOf(id)}`;
};
const rename = (id: string) => {
	ran.value = `Rename on ${nameOf(id)}`;
};
</script>

<template>
	<ContextMenuExample :ran="ran">
		<ul id="native-pages" class="w-full max-w-md">
			<ContextMenuRow
				v-for="page in pages"
				:id="`native-actions-${page.id}`"
				:key="page.id"
				:name="page.name"
				:value="page.id"
			>
				<span class="min-w-0 flex-1">
					<a :href="path" class="underline underline-offset-2">{{ page.name }}</a>
					<span class="text-muted"> Select a word of this text first.</span>
				</span>
				<template #actions>
					<DropdownMenuItem @select="openInNewTab">Open in new tab</DropdownMenuItem>
					<DropdownMenuItem @select="copyLink(page.id)">Copy link</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem @select="rename(page.id)">Rename</DropdownMenuItem>
				</template>
			</ContextMenuRow>
			<ContextMenuRow id="native-actions-draft" name="the draft" value="draft">
				<label class="flex min-w-0 flex-1 items-center gap-2">
					Title
					<input
						v-model="field"
						class="min-w-0 flex-1 rounded-sm border border-(--ui-border-accented) px-2 py-1"
					/>
				</label>
				<template #actions>
					<DropdownMenuItem @select="rename('draft')">Rename</DropdownMenuItem>
				</template>
			</ContextMenuRow>
		</ul>
		<ContextMenu id="native-menu" area="native-pages" label="Page actions" @open="opened = $event">
			<template v-if="opened !== 'draft'">
				<DropdownMenuItem @select="openInNewTab">Open in new tab</DropdownMenuItem>
				<DropdownMenuItem @select="copyLink(opened)">Copy link</DropdownMenuItem>
				<DropdownMenuSeparator />
			</template>
			<DropdownMenuItem @select="rename(opened)">Rename</DropdownMenuItem>
		</ContextMenu>
		<template v-if="$slots.default" #code><slot /></template>
	</ContextMenuExample>
</template>
