<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch, watchEffect } from "vue";
import Drawer from "../drawer/Drawer.vue";
import Tooltip from "../tooltip/Tooltip.vue";
import type { TooltipTrigger } from "../tooltip/Tooltip.vue";

/** A page people can go to. */
export interface SidebarLink {
  /** Its key, unique in the sidebar. */
  id: string;
  label: string;
  href: string;
  /** A short count or status after the label, like "3". */
  badge?: string;
  /** What the badge means, for screen readers, like "3 unread". Without it, they read the badge as it is. */
  badgeLabel?: string;
}

/** Pages behind one button, which opens and closes them. It holds links and no other group. */
export interface SidebarGroup {
  /** Its key, unique in the sidebar. `expanded` holds these. */
  id: string;
  label: string;
  children: Array<SidebarLink>;
}

/** A visible heading over some of the items. */
export interface SidebarSection {
  heading: string;
  items: Array<SidebarLink | SidebarGroup>;
}

export type SidebarItem = SidebarLink | SidebarGroup | SidebarSection;

export interface SidebarProps {
  /** The sidebar's ID, which the ID of every part starts with, so two sidebars can share a page. */
  id: string;
  /** The navigation's name, like "Workspace". Screen readers add the word "navigation" themselves. */
  label: string;
  /** The links, groups and sections, in order. */
  items: Array<SidebarItem>;
  /** The `href` of the page people are on. It marks that link, and the group it's in. */
  current?: string;
  /** Shows the button that folds it to a rail of icons. Every item outside a group then needs an icon. */
  collapsible?: boolean;
  /** On a small screen, puts it in a Drawer behind a "Menu" button, which needs this script. With `false`, it stays in the page. */
  drawer?: boolean;
  /** The name of the button that folds it. It stays the same, folded or not, since `aria-expanded` says which it is. */
  toggleLabel?: string;
  /** The name of the button that opens it on a small screen. */
  openLabel?: string;
  /** The name of the Drawer's close button. */
  closeLabel?: string;
  size?: "sm" | "md" | "lg";
}

const {
  id,
  label,
  items,
  current = "",
  collapsible = false,
  drawer = true,
  toggleLabel = "Sidebar",
  openLabel = "Menu",
  closeLabel = "Close",
  size = "md",
} = defineProps<SidebarProps>();

/** Whether it's folded, which `v-model:collapsed` binds. The app stores it, like in a cookie, so the server can draw it right. */
const collapsed = defineModel<boolean>("collapsed", { default: false });
/** The IDs of the groups people opened. The current page's group is open without being in it. */
const expanded = defineModel<Array<string>>("expanded", { default: () => [] });
/** Whether the Drawer is open. On a wide screen there's no Drawer, so it goes back to `false`. */
const open = defineModel<boolean>("open", { default: false });

const slots = defineSlots<{
  /** Above the list, like the app's logo. What's in a `data-slot="label"` hides on the rail and keeps its name. */
  header?: () => unknown;
  /** Below the list, like the account. What's in a `data-slot="label"` hides on the rail and keeps its name. */
  footer?: () => unknown;
  /** The icon of an item outside a group, hidden from assistive technologies. */
  icon?: (props: { item: SidebarLink | SidebarGroup }) => unknown;
  /** A button beside a link that's outside a group, like "More for Inbox". */
  action?: (props: { item: SidebarLink }) => unknown;
  /** Beside the "Menu" button on a small screen, like a logo. */
  bar?: () => unknown;
}>();

const root = useTemplateRef<HTMLElement>("root");
const bar = useTemplateRef<HTMLElement>("bar");
const toggle = useTemplateRef<HTMLButtonElement>("toggle");

const isGroup = (item: SidebarLink | SidebarGroup): item is SidebarGroup => "children" in item;
const partId = (part: string) => `${id}-${part}`;

// A section has a list of its own, and the items between two sections share one.
const sections = computed(() => {
  const all: Array<{ heading?: string; items: Array<SidebarLink | SidebarGroup> }> = [];
  let loose: Array<SidebarLink | SidebarGroup> | undefined;
  for (const item of items) {
    if ("heading" in item) {
      all.push(item);
      loose = undefined;
    } else if (loose) {
      loose.push(item);
    } else {
      loose = [item];
      all.push({ items: loose });
    }
  }
  return all;
});
const entries = computed(() => sections.value.flatMap((section) => section.items));
const groups = computed(() => entries.value.filter(isGroup));

/** The link to a page, and the group it's in. When two links go there, it's the first. */
function find(href: string) {
  for (const item of entries.value) {
    const link = isGroup(item) ? item.children.find((child) => child.href === href) : item.href === href && item;
    if (link) {
      return { link: link.id, group: isGroup(item) ? item.id : undefined };
    }
  }
  return undefined;
}
const here = computed(() => (current ? find(current) : undefined));

// Whether the panel is in the Drawer. It moves there the first time people open it on a small
// screen, and back once the screen is wide, so there's only ever one set of links.
const inDrawer = ref(false);
const folded = computed(() => collapsible && collapsed.value && !inDrawer.value);

// The current page's group is open unless people closed it, which `expanded` can't say.
const closed = ref<Array<string>>([]);
const isOpen = (group: string) => expanded.value.includes(group) || (here.value?.group === group && !closed.value.includes(group));
// On the rail there's no room for a group's links, so every group is closed there.
const shows = (group: string) => isOpen(group) && !folded.value;

function setGroups(changes: Array<[group: string, open: boolean]>) {
  const changed = changes.map(([group]) => group);
  const opened = changes.flatMap(([group, isOpened]) => (isOpened ? [group] : []));
  // A group that opens on the rail needs its room, so the sidebar opens with it.
  if (folded.value && opened.length) {
    collapsed.value = false;
  }
  closed.value = [...closed.value.filter((group) => !changed.includes(group)), ...changed.filter((group) => !opened.includes(group))];
  expanded.value = [...expanded.value.filter((group) => !changed.includes(group)), ...opened];
}

// The browser opens and closes a group, for a press, a key or find in page, and fires `toggle`
// for all of them. It fires it for our own changes too, which then change nothing here.
async function onToggle(event: Event, group: string) {
  const details = event.currentTarget as HTMLDetailsElement;
  if (details.open !== shows(group)) {
    setGroups([[group, details.open]]);
  }
  // An app that binds `expanded` or `collapsed` can keep them as they were, and the group then goes back.
  await nextTick();
  details.open = shows(group);
}

// After a route, only the mark moves. The group people come from stays open, unless they closed it.
watch(
  () => current,
  (_, previous) => {
    const from = previous ? find(previous)?.group : undefined;
    if (from && !closed.value.includes(from) && !expanded.value.includes(from)) {
      expanded.value = [...expanded.value, from];
    }
    closed.value = [];
  },
);

// What had focus can be hidden by the fold, whoever asked for it. It's hidden and still there,
// so this knows where focus was, and moves it to the one control that's in both widths.
watch(
  folded,
  (isFolded) => {
    const focused = document.activeElement;
    if (isFolded && root.value?.contains(focused) && !focused?.checkVisibility()) {
      toggle.value?.focus();
    }
  },
  { flush: "post" },
);

// The stylesheet says what a small screen is, by showing the bar with the "Menu" button. Asking
// that, and never the screen's width, keeps the two agreed, and a width of your own works too.
const isSmall = () => bar.value?.checkVisibility() ?? false;

function onOpen() {
  if (!open.value) {
    return;
  }
  if (isSmall()) {
    inDrawer.value = true;
  } else {
    open.value = false;
  }
}
watch(open, onOpen);

// Without a Drawer, the panel goes back to the page.
watch(
  () => drawer,
  () => {
    inDrawer.value = false;
    open.value = false;
  },
);

// The bar goes from a size to none when the screen gets wide.
watchEffect(
  (onCleanup) => {
    if (!bar.value) {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (inDrawer.value && !isSmall()) {
        leaveDrawer();
      }
    });
    observer.observe(bar.value);
    onCleanup(() => observer.disconnect());
  },
  { flush: "post" },
);

async function leaveDrawer() {
  const wasOpen = open.value;
  inDrawer.value = false;
  open.value = false;
  await nextTick();
  // The "Menu" button is gone, so focus goes to where people are.
  if (wasOpen) {
    focusCurrent();
  }
}

/** Focuses the current page's link, or its group's button while that's all that shows, or else the first link. */
function focusCurrent() {
  for (const selector of ['[aria-current="page"]', "[aria-current]", "a[href]"]) {
    const shown = [...(root.value?.querySelectorAll<HTMLElement>(selector) ?? [])].find((element) => element.checkVisibility());
    if (shown) {
      shown.focus();
      return;
    }
  }
}

// Following a link closes the Drawer. With a key held down, the page opens somewhere else and
// people stay here. A router can cancel the link's own navigation, and it's followed all the same.
function onClick(event: MouseEvent) {
  const link = (event.target as Element).closest("a[href]");
  if (link?.closest("dialog") && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
    open.value = false;
  }
}

// The Tooltip shows an item's name, so it only opens on the rail, where the name is hidden. It's
// around the item at both widths, since an item that moved in and out of one would lose its focus.
// A small screen has no rail, even with the fold saved, and the stylesheet hides the fold button there.
const isRail = () => folded.value && (toggle.value?.checkVisibility() ?? false);
function onRail(trigger: TooltipTrigger): TooltipTrigger {
  return {
    ...trigger,
    onPointerenter: (event) => isRail() && trigger.onPointerenter(event),
    onFocus: (event) => isRail() && trigger.onFocus(event),
  };
}
const tooltip = (item: SidebarLink | SidebarGroup) =>
  isGroup(item) || !item.badge ? item.label : `${item.label}, ${item.badgeLabel ?? item.badge}`;

onMounted(() => {
  // Groups work before this script does, so people may have opened or closed one already.
  const changes = groups.value.flatMap((group): Array<[string, boolean]> => {
    const details = document.getElementById(partId(group.id))?.parentElement as HTMLDetailsElement | undefined;
    return details && details.open !== shows(group.id) ? [[group.id, details.open]] : [];
  });
  if (changes.length) {
    setGroups(changes);
  }
  onOpen();
  showCurrent();

  if (import.meta.env.DEV) {
    warn();
  }
});

// Only the list scrolls, and never the page, which scrollIntoView() would move too.
function showCurrent() {
  const list = root.value?.querySelector('[data-slot="content"]');
  const target = root.value?.querySelector(folded.value ? "[aria-current]" : '[aria-current="page"]');
  if (!list || !target?.checkVisibility()) {
    return;
  }
  const box = list.getBoundingClientRect();
  const at = target.getBoundingClientRect();
  if (at.top < box.top || at.bottom > box.bottom) {
    list.scrollTop += at.top - box.top - (box.height - at.height) / 2;
  }
}

function warn() {
  if (!label.trim()) {
    console.warn("[Sidebar] has no name: give it a `label`, like \"Workspace\", that no other navigation on the page has.", root.value);
  }
  const ids = entries.value.flatMap((item) => [item.id, ...(isGroup(item) ? item.children.map((child) => child.id) : [])]);
  const twice = ids.find((key, index) => ids.indexOf(key) !== index);
  if (twice !== undefined) {
    console.warn(`[Sidebar] has two items with the id "${twice}": give each its own, since a group opens by it.`, root.value);
  }
  const bare = entries.value.find((item) => {
    const icon = document.getElementById(partId(item.id))?.querySelector('[data-slot="icon"]');
    return !icon?.childElementCount && !icon?.textContent?.trim();
  });
  if (collapsible && bare) {
    console.warn(`[Sidebar] folds to a rail of icons, and "${bare.label}" has none: give it one in the icon slot.`, root.value);
  }
}
</script>

<template>
  <!-- One <nav> around everything, so the "Menu" button is in the landmark too, where people look for it. -->
  <nav
    :id="id"
    ref="root"
    class="sidebar"
    :aria-label="label"
    :data-size="size"
    :data-collapsed="folded ? '' : undefined"
    :data-drawer="drawer ? '' : undefined"
    @click="onClick"
  >
    <div v-if="drawer" ref="bar" data-slot="bar">
      <button
        type="button"
        data-slot="open"
        :aria-label="openLabel"
        aria-haspopup="dialog"
        :aria-expanded="open && inDrawer"
        @click="open = true"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
      </button>
      <slot name="bar" />
    </div>

    <!-- It's moved, and not drawn a second time, so no ID and no current page is there twice. The
         Drawer comes after it, so `defer` waits for the place to be there. The key looks for that
         place again when `drawer` changes, since a new Drawer has a new one. -->
    <Teleport :key="String(drawer)" :to="`[id='${partId('drawer-body')}']`" :disabled="!inDrawer" defer>
      <div data-slot="panel">
        <div v-if="slots.header || (collapsible && !inDrawer)" data-slot="header">
          <!-- First, so it's where people left it after a fold. -->
          <button
            v-if="collapsible && !inDrawer"
            :id="partId('toggle')"
            ref="toggle"
            type="button"
            data-slot="toggle"
            :aria-label="toggleLabel"
            :aria-expanded="!folded"
            @click="collapsed = !collapsed"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.5h11v9h-11zM6.5 3.5v9" /></svg>
          </button>
          <slot name="header" />
        </div>

        <div data-slot="content">
          <div v-for="(section, index) in sections" :key="index" data-slot="section">
            <p v-if="section.heading" :id="partId(`section-${index}`)" data-slot="heading">{{ section.heading }}</p>
            <!-- role="list" keeps it a list in Safari, which drops the role from a list without markers. -->
            <ul role="list" data-slot="list" :aria-labelledby="section.heading ? partId(`section-${index}`) : undefined">
              <li v-for="item in section.items" :key="item.id" data-slot="item">
                <Tooltip v-slot="{ trigger }" :label="tooltip(item)" type="label" placement="end" :arrow="false">
                  <!-- <details> opens with any input, before this script runs and without one. `open` is
                       bound as an object, since Vue sets a plain `:open` again as it hydrates the
                       server's markup, and that would close a group people had already opened. -->
                  <details v-if="isGroup(item)" data-slot="group" v-bind="{ open: shows(item.id) }" @toggle="onToggle($event, item.id)">
                    <summary
                      :id="partId(item.id)"
                      data-slot="trigger"
                      :aria-current="here?.group === item.id ? 'true' : undefined"
                      v-bind="onRail(trigger)"
                    >
                      <span v-if="slots.icon" data-slot="icon" aria-hidden="true"><slot name="icon" :item="item" /></span>
                      <span data-slot="label">{{ item.label }}</span>
                      <svg data-slot="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
                    </summary>
                    <ul role="list" data-slot="sublist">
                      <li v-for="child in item.children" :key="child.id" data-slot="item">
                        <a
                          :id="partId(child.id)"
                          :href="child.href"
                          data-slot="link"
                          :aria-current="here?.link === child.id ? 'page' : undefined"
                        >
                          <span data-slot="label">{{ child.label }}</span>
                          <span v-if="child.badge" data-slot="badge">
                            <span :aria-hidden="child.badgeLabel ? 'true' : undefined">{{ ` ${child.badge}` }}</span>
                            <span v-if="child.badgeLabel" data-slot="badge-label">{{ ` ${child.badgeLabel}` }}</span>
                          </span>
                        </a>
                      </li>
                    </ul>
                  </details>
                  <a
                    v-else
                    :id="partId(item.id)"
                    :href="item.href"
                    data-slot="link"
                    :aria-current="here?.link === item.id ? 'page' : undefined"
                    v-bind="onRail(trigger)"
                  >
                    <span v-if="slots.icon" data-slot="icon" aria-hidden="true"><slot name="icon" :item="item" /></span>
                    <span data-slot="label">{{ item.label }}</span>
                    <!-- The space is inside the string, where the template's formatting can't drop it. -->
                    <span v-if="item.badge" data-slot="badge">
                      <span :aria-hidden="item.badgeLabel ? 'true' : undefined">{{ ` ${item.badge}` }}</span>
                      <span v-if="item.badgeLabel" data-slot="badge-label">{{ ` ${item.badgeLabel}` }}</span>
                    </span>
                  </a>
                </Tooltip>
                <!-- Beside the link, since HTML allows no button inside one. -->
                <span v-if="slots.action && !isGroup(item)" data-slot="action"><slot name="action" :item="item" /></span>
              </li>
            </ul>
          </div>
        </div>

        <div v-if="slots.footer" data-slot="footer"><slot name="footer" /></div>
      </div>
    </Teleport>

    <Drawer
      v-if="drawer"
      :id="partId('drawer')"
      :title="label"
      side="start"
      size="sm"
      :close-label="closeLabel"
      :open="open && inDrawer"
      @close="open = false"
    >
      <div :id="partId('drawer-body')"></div>
    </Drawer>
  </nav>
</template>

<style>
/* These styles aren't scoped, since they also reach what you put in the slots, like a label that
   hides on the rail. The layers are in Tailwind CSS's order. The sidebar's styles go in
   `components`, so they give way to utilities and to any style outside a layer, like a class of
   yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .sidebar {
    --sidebar--width: 16rem;
    /* As tall as the screen, so the list scrolls between the header and the footer. */
    --sidebar--height: 100dvh;
    --sidebar--padding: 0.5rem;
    /* Opaque, since the Drawer covers the page with it. For a dark sidebar on a light page, set
       `color-scheme: dark` beside it, and the text, the icons and the focus ring follow. */
    --sidebar--background: Canvas;
    --sidebar--color: var(--color--neutral-text);
    /* Decoration: the headings and the icons say what's in the sidebar, so it doesn't need 3:1. */
    --sidebar--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --sidebar--font-size: 0.875rem;
    /* The least height of an item and of the buttons, and their width on the rail. */
    --sidebar--item--height: 2.25rem;
    --sidebar--item--radius: 0.375rem;
    --sidebar--item--hover--background: color-mix(in srgb, currentColor 6%, transparent);
    --sidebar--item--current--background: color-mix(in srgb, currentColor 10%, transparent);
    --sidebar--icon--size: 1rem;
    /* The bar at the start of the current page's item. */
    --sidebar--mark--size: 3px;
    --sidebar--mark--color: currentColor;
    /* Softer than the labels, and still over 4.5:1. */
    --sidebar--heading--color: color-mix(in srgb, currentColor 75%, transparent);
    --sidebar--badge--background: color-mix(in srgb, currentColor 10%, transparent);
    --sidebar--duration: 200ms;
    /* Puts an icon in the middle of a square item, so it stays in its column, open or folded. */
    --sidebar--item--padding: calc((var(--sidebar--item--height) - var(--sidebar--icon--size)) / 2);

    position: sticky;
    inset-block-start: 0;
    flex: none;
    box-sizing: border-box;
    width: var(--sidebar--width);
    height: var(--sidebar--height);
    /* A border, since forced colors mode keeps it and drops backgrounds and shadows. */
    border-inline-end: 1px solid var(--sidebar--border-color);
    background-color: var(--sidebar--background);
    color: var(--sidebar--color);
    font-family: inherit;
    font-size: var(--sidebar--font-size);
    line-height: 1.25rem;
  }
  .sidebar[data-size="sm"] {
    --sidebar--font-size: 0.8125rem;
    --sidebar--item--height: 1.875rem;
  }
  .sidebar[data-size="lg"] {
    --sidebar--font-size: 1rem;
    --sidebar--item--height: 2.75rem;
    --sidebar--icon--size: 1.25rem;
  }

  /* The header, the list and the footer sit one under the other. Nothing is over the list, so
     nothing covers what has focus. */
  .sidebar [data-slot="panel"] {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    height: 100%;
    /* On a very short screen, all of it scrolls. */
    overflow-y: auto;
  }
  .sidebar [data-slot="panel"] > [data-slot="header"],
  .sidebar [data-slot="panel"] > [data-slot="footer"] {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.5rem;
    padding: var(--sidebar--padding);
  }
  .sidebar [data-slot="panel"] > [data-slot="content"] {
    flex: 1 1 auto;
    min-height: 6rem;
    padding: var(--sidebar--padding);
    overflow-y: auto;
  }
  .sidebar [data-slot="section"] {
    position: relative;
  }
  .sidebar [data-slot="section"] + [data-slot="section"] {
    margin-block-start: 1rem;
  }
  .sidebar [data-slot="heading"] {
    margin: 0;
    padding: 0.25rem var(--sidebar--item--padding);
    color: var(--sidebar--heading--color);
    font-size: 0.75rem;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .sidebar :is([data-slot="list"], [data-slot="sublist"]) {
    display: grid;
    /* As narrow as the panel, so a long word wraps rather than widens it. */
    grid-template-columns: minmax(0, 1fr);
    gap: 0.125rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .sidebar [data-slot="sublist"] {
    margin-block-start: 0.125rem;
    margin-inline-start: calc(var(--sidebar--item--height) / 2);
    border-inline-start: 1px solid var(--sidebar--border-color);
    padding-inline-start: 0.375rem;
  }
  .sidebar [data-slot="item"] {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
  }
  .sidebar [data-slot="item"] > :is([data-slot="link"], [data-slot="group"]) {
    flex: 1;
    min-width: 0;
  }

  /* A link and a group's button look the same. */
  .sidebar :is([data-slot="link"], [data-slot="trigger"]) {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    box-sizing: border-box;
    min-height: var(--sidebar--item--height);
    border-radius: var(--sidebar--item--radius);
    padding: 0.25rem var(--sidebar--item--padding);
    color: inherit;
    text-decoration: none;
    cursor: pointer;
    list-style: none;
  }
  .sidebar [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  .sidebar :is([data-slot="link"], [data-slot="trigger"]) > [data-slot="label"] {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .sidebar [data-slot="icon"] {
    display: inline-flex;
    flex: none;
  }
  .sidebar :is([data-slot="icon"], [data-slot="action"]):empty {
    display: none;
  }
  .sidebar :is([data-slot="icon"], [data-slot="open"], [data-slot="toggle"]) > svg,
  .sidebar [data-slot="chevron"] {
    flex: none;
    width: var(--sidebar--icon--size);
    height: var(--sidebar--icon--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .sidebar [data-slot="badge"] {
    flex: none;
    border-radius: 999px;
    padding-inline: 0.5rem;
    background-color: var(--sidebar--badge--background);
    font-size: 0.75rem;
    font-weight: 600;
  }
  .sidebar [data-slot="action"] {
    display: flex;
    flex: none;
    align-items: center;
    min-height: var(--sidebar--item--height);
  }
  .sidebar :is([data-slot="open"], [data-slot="toggle"]) {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: var(--sidebar--item--height);
    height: var(--sidebar--item--height);
    margin: 0;
    border: 0;
    border-radius: var(--sidebar--item--radius);
    padding: 0;
    background-color: transparent;
    /* The panel's own color, since a button's is the browser's, which can be black on black. */
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  /* The picture of the panel is on the side the panel is on. */
  .sidebar [data-slot="toggle"]:dir(rtl) > svg {
    scale: -1 1;
  }

  /* States */
  .sidebar [data-slot="group"][open] > [data-slot="trigger"] > [data-slot="chevron"] {
    rotate: 180deg;
  }
  @media (hover: hover) {
    .sidebar :is([data-slot="link"], [data-slot="trigger"], [data-slot="open"], [data-slot="toggle"]):hover {
      background-color: var(--sidebar--item--hover--background);
    }
  }
  .sidebar [data-slot="link"][aria-current="page"],
  .sidebar [data-slot="trigger"][aria-current="true"] {
    font-weight: 600;
  }
  /* The mark is a border, which forced colors mode keeps. An open group leaves it to the link inside. */
  .sidebar [data-slot="link"][aria-current="page"],
  .sidebar [data-slot="group"]:not([open]) > [data-slot="trigger"][aria-current="true"] {
    background-color: var(--sidebar--item--current--background);
  }
  .sidebar [data-slot="link"][aria-current="page"]::before,
  .sidebar [data-slot="group"]:not([open]) > [data-slot="trigger"][aria-current="true"]::before {
    content: "";
    position: absolute;
    inset-block: 0.375rem;
    inset-inline-start: 0;
    border-inline-start: var(--sidebar--mark--size) solid var(--sidebar--mark--color);
  }
  .sidebar :is([data-slot="link"], [data-slot="trigger"], [data-slot="open"], [data-slot="toggle"]):focus-visible {
    /* Inside the item, so the scrolling list never clips it. */
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }

  /* Out of sight, and still in the name: `display: none` would take the name away too. */
  .sidebar [data-slot="badge-label"] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .sidebar > [data-slot="bar"] {
    display: none;
  }
  .sidebar > .dialog.drawer[data-side] {
    --dialog--background: var(--sidebar--background);

    color: var(--sidebar--color);
  }
  /* The Drawer scrolls in place of the list. */
  .sidebar > .dialog [data-slot="panel"] {
    height: auto;
    overflow: visible;
  }
  .sidebar > .dialog [data-slot="panel"] > * {
    padding-inline: 0;
  }
  .sidebar > .dialog [data-slot="panel"] > [data-slot="content"] {
    overflow: visible;
  }

  /* The rail. It's only for a wide screen, and only where a script can open it again. While a group
     is open there's no rail, so one that people open before the script runs has room for its links. */
  @media (width >= 48rem) and (scripting: enabled) {
    .sidebar[data-collapsed]:not(:has([data-slot="group"][open])) {
      /* An item, the padding on both sides of it and the border. */
      width: calc(var(--sidebar--item--height) + 2 * var(--sidebar--padding) + 1px);

      [data-slot="panel"] :is([data-slot="label"], [data-slot="badge"], [data-slot="heading"]) {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [data-slot="panel"] :is([data-slot="action"], [data-slot="chevron"]) {
        display: none;
      }
    }
  }
  /* An item's tooltip that was open on the rail goes as the sidebar opens. One of yours, on an
     action or in the header, isn't an item's, and stays. */
  .sidebar:not([data-collapsed]) [data-slot="item"] > .tooltip {
    display: none;
  }

  /* A small screen. Only this stylesheet decides, so the server's markup is right at every width
     and nothing flashes as the script loads. */
  @media (width < 48rem) {
    .sidebar {
      position: static;
      width: auto;
      height: auto;
      border-inline-end-width: 0;
    }
    /* There's no rail here, so no names to show. */
    .sidebar :is([data-slot="toggle"], [data-slot="item"] > .tooltip) {
      display: none;
    }
  }
  @media (width < 48rem) and (scripting: enabled) {
    .sidebar > [data-slot="bar"] {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: var(--sidebar--padding);
    }
    .sidebar[data-drawer] > [data-slot="panel"] {
      display: none;
    }
  }
  /* Without scripts, the panel is in the page at every width, and a button that folds it does nothing. */
  @media (scripting: none) {
    .sidebar [data-slot="toggle"] {
      display: none;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .sidebar {
      transition: width var(--sidebar--duration) ease-out;
    }
    .sidebar [data-slot="chevron"] {
      transition: rotate var(--sidebar--duration) ease-out;
    }
  }

  /* With more contrast, the lines are drawn in the text color at full strength. */
  @media (prefers-contrast: more) {
    .sidebar {
      --sidebar--border-color: currentColor;
      --sidebar--heading--color: currentColor;
    }
  }

  /* Forced colors mode draws the text, the lines and the mark in the system's own colors. */
  @media (forced-colors: active) {
    .sidebar :is([data-slot="link"], [data-slot="trigger"], [data-slot="open"], [data-slot="toggle"]):focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
