<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";

import type theme from "#build/ui/content/content-navigation";

/**
 * One level of DocsNavigation.vue, with the markup and classes of Nuxt UI's
 * UContentNavigation, so it looks the same. Its groups come in three kinds:
 *
 * - A top-level section, like Getting started, has a label and stays open. So
 *   does the Components section, though it has a page of its own, the components
 *   hub (content/docs/3.components/index.md), since closing it would hide every
 *   component on any page outside it. Its hub is a link, the first in the group.
 * - A category of components, like Actions, is a group below a section with no page
 *   of its own (app/lib/navigation.ts), so it's only a heading and stays open. Its
 *   components line up with it, with no second indent or line, since the indent
 *   would cut more of their names short.
 * - A group below a section with a page of its own, like the Button's folder,
 *   whose index.md is its Overview, has a label that opens and closes the group
 *   without navigating. You reach its pages from the group, which lists its
 *   Overview first.
 *   It opens on any of its pages and closes once you leave them, and in between
 *   the label decides. The sidebar stays mounted as you move between pages, so
 *   the route sets it, rather than the state it mounted with.
 */
const props = withDefaults(
	defineProps<{
		navigation: Array<ContentNavigationItem>;
		// The classes DocsNavigation.vue builds from Nuxt UI's theme.
		ui: Record<
			keyof typeof theme.slots,
			(variants?: { active?: boolean; level?: boolean; disabled?: boolean }) => string
		>;
		level?: number;
		// Whether this is a category's list, which lines up with its heading.
		flat?: boolean;
	}>(),
	{ level: 0 },
);

const route = useRoute();
const appConfig = useAppConfig();
const id = useId();

// Whether a group opens and closes: one below the top-level sections with a page
// of its own, a child at the group's own path.
const toggles = (item: ContentNavigationItem) =>
	props.level > 0 && !!item.children?.some((child) => child.path === item.path);
const isCategory = (item: ContentNavigationItem) => props.level > 0 && !toggles(item);
// Takes back what the theme's itemWithChildren adds around the list, `ps-1.5 -ms-px`.
const FLAT = "-ms-1.25";
const inside = (item: ContentNavigationItem, path: string): boolean =>
	item.path === path || !!item.children?.some((child) => inside(child, path));

const open = ref<Record<string, boolean>>({});
watch(
	() => route.path,
	(path) => {
		for (const item of props.navigation) {
			if (toggles(item)) {
				open.value[item.path] = inside(item, path);
			}
		}
	},
	{ immediate: true },
);
</script>

<template>
	<ul :class="flat ? FLAT : level ? ui.listWithChildren() : ui.list()">
		<template v-for="(item, index) in navigation" :key="`${index}-${item.path}`">
			<li
				v-if="item.children?.length"
				data-slot="itemWithChildren"
				:data-state="!toggles(item) || open[item.path] ? 'open' : 'closed'"
				:class="ui.itemWithChildren({ level: level > 0 })"
			>
				<button
					v-if="toggles(item)"
					type="button"
					data-slot="link"
					:data-state="open[item.path] ? 'open' : 'closed'"
					:aria-expanded="open[item.path]"
					:aria-controls="`${id}-${index}`"
					:class="ui.link({ active: false, level: level > 0 })"
					@click="open[item.path] = !open[item.path]"
				>
					<UIcon
						v-if="item.icon"
						:name="String(item.icon)"
						:class="ui.linkLeadingIcon({ active: false })"
					/>
					<span :class="ui.linkTitle()">{{ item.title }}</span>
					<!-- Docus hides the theme's linkTrailing slot, which would hide the chevron too. -->
					<span data-slot="linkTrailing" class="ms-auto inline-flex items-center">
						<UIcon :name="appConfig.ui.icons.chevronDown" :class="ui.linkTrailingIcon()" />
					</span>
				</button>
				<div
					v-else
					data-state="open"
					:class="[ui.link({ active: false }), ui.trigger({ disabled: true })]"
				>
					<UIcon
						v-if="item.icon"
						:name="String(item.icon)"
						:class="ui.linkLeadingIcon({ active: false })"
					/>
					<span :class="ui.linkTitle()">{{ item.title }}</span>
				</div>

				<div
					v-show="!toggles(item) || open[item.path]"
					:id="`${id}-${index}`"
					data-slot="content"
					:class="ui.content()"
				>
					<DocsNavigationList
						:navigation="item.children"
						:ui
						:level="level + 1"
						:flat="isCategory(item)"
					/>
				</div>
			</li>

			<li v-else data-slot="item" :class="ui.item({ level: level > 0 })">
				<ULink v-slot="{ active, ...link }" :to="item.path" exact custom>
					<ULinkBase v-bind="link" data-slot="link" :class="ui.link({ active, level: level > 0 })">
						<UIcon
							v-if="item.icon"
							:name="String(item.icon)"
							:class="ui.linkLeadingIcon({ active })"
						/>
						<span :class="ui.linkTitle()">{{ item.title }}</span>
					</ULinkBase>
				</ULink>
			</li>
		</template>
	</ul>
</template>
