---
title: Sidebar
description: How to build a sidebar that folds without losing names or focus, says where people are, fits a phone and can be checked by your agents.
seo:
  title: "Accessible Sidebar - Guidelines"
navigation:
  title: Overview
  category: Layout
---

Sidebars let people move between an app's many pages, from a list down one side that stays in place. Some people spend their whole working day in one, so a small mistake in it is one they meet hundreds of times. Most of those mistakes show up when it folds, when it moves to a phone and when a screen reader reads it.

Think of a sidebar that folds to icons nobody can name, one that draws open and snaps shut on every page load, or one that takes keyboard focus down with it when it folds.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/sidebar/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a sidebar looks, from its parts, sizes and colors to its badges, groups, rail of icons and the tokens that restyle it.
:::

:::card{to="/docs/components/sidebar/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a sidebar behaves for every person, input and setting, from how it folds to what a phone, a screen reader and a page with no scripts get.
:::

:::card{to="/docs/components/sidebar/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Sidebar, with one typed list of items that works with any router, and a fold your app keeps in a cookie.
:::

:::card{to="/docs/components/sidebar/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a sidebar, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Sidebar from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard.

Its Sidebar has the standard's names for its props, its models, its slots and its item types, and adds a `color` and a `variant` for the panel. In Astro, `icon` and `action` are props that take a function. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Sidebar with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/sidebar/ax#deterministic).

In the code, `items` is the list of links and groups, and `path` is the address of the page people are on. The links in the examples stay on this page, and only move the mark.

Each example goes by the width of its own frame, and on some laptops that's under 768px too. The playground then shows the "Menu" button that people get on a phone, and so does the [folded sidebar](/docs/components/sidebar/ux#folded). The [small screen](/docs/components/sidebar/ux#small-screens) shows it at any width. The others set `drawer` to `false`, so the links stay in sight.

With Astro picked, the examples run no client code. Groups still open, but the mark stays where it is, nothing folds and "Menu" does nothing. The playground shows React there.

::inkline-example{example="sidebar/SidebarPlayground" title="Sidebar playground" controls :height="416"}
::

| Aspect   | Sidebar |
| -------- | ------- |
| Element  | `<nav>`, around lists of links |
| Role     | `navigation` |
| Name     | Yours, like "Workspace" |
| Keyboard | `Tab` reaches each link and button, `Enter` follows a link, and `Enter` or `Space` opens a group |
| States   | Hover, focus and the current page. A group is open or closed, the sidebar is open or folded, and so is its Drawer |
| Sizes    | `sm`, `md` and `lg` |
| Parts    | A header, a list with sections, links and groups, a footer and, on a small screen, a bar with a "Menu" button |
| Pattern  | [Disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) in the APG, for the groups |
| WCAG 2.2 | 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 1.4.13, 2.1.1, 2.4.3, 2.4.7, 2.4.11, 2.5.8, 3.2.3 and 4.1.2, among others |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A sidebar meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Sidebar, so they're the ones to check when you build or review one. **Usage** rules are met by the app that uses it, like giving every item an icon before you let it fold, so they're the ones to check when you review an app.

**Both** rules need the two to work together. The Sidebar draws a saved fold right from the first paint, for example, and only your app can save it.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. Others come from **WAI-ARIA**, the **APG** and **HTML**. The rest are our own **Open Components** rules, like opening the whole sidebar when people press a group on the rail.

A rule that asks for more than its criterion says **beyond**, and eight of them do. WCAG doesn't ask you to show names on the rail, for example. It says how a tooltip behaves once you have one, and we ask for the tooltip too. The rule for people who ask for less motion names a criterion at level **AAA**.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/sidebar/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/sidebar/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/sidebar/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/sidebar/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: the one set of links, the fold that keeps every name, and the focus that's never lost.

It uses the reference [Drawer](/docs/components/drawer#reference-implementation) on a small screen and the reference [Tooltip](/docs/components/tooltip#reference-implementation) on the rail, so copy those too, along with the Button's [`tokens.css`](/docs/components/button#reference-implementation).

The tests are in `Sidebar.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Sidebar.vue]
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
```

```ts [Sidebar.test.ts]
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Sidebar from "./Sidebar.vue";
import type { SidebarItem, SidebarLink, SidebarProps } from "./Sidebar.vue";

// jsdom has no layout and no stylesheet here, so these tests say what shows: the bar with the
// "Menu" button on a small screen, the fold button on a wide one, and what's in a closed group, a
// closed Drawer or on the rail never. Contrast, sizes, both directions and the screen's real width are checked in a browser.
let small = false;
const resized = new Set<() => void>();

function isShown(element: Element) {
  const inBar = element.closest('[data-slot="bar"]');
  const inPage = !element.closest("dialog");
  const root = element.closest(".sidebar");
  const group = element.closest("details");
  return !(
    (inBar && !small) ||
    (small && element.closest('[data-slot="toggle"]')) ||
    (small && inPage && root?.hasAttribute("data-drawer") && element.closest('[data-slot="panel"]')) ||
    (element.closest("dialog") && !element.closest("dialog")?.open) ||
    (group && !group.open && !element.closest("summary")) ||
    (root?.hasAttribute("data-collapsed") && element.closest('[data-slot="action"]'))
  );
}

// jsdom has <dialog> and its `open`, but not showModal() or close(), so these stand in for them.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (this.open) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    }
  });
  Element.prototype.checkVisibility = function (this: Element) {
    return isShown(this);
  };
  globalThis.ResizeObserver = class {
    private readonly run: () => void;
    constructor(callback: ResizeObserverCallback) {
      this.run = () => callback([], this);
    }
    observe() {
      resized.add(this.run);
    }
    unobserve() {}
    disconnect() {
      resized.delete(this.run);
    }
  };
});

beforeEach(() => {
  small = false;
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

async function resize(to: "small" | "wide") {
  small = to === "small";
  resized.forEach((run) => run());
  await settle();
}

// <details> fires `toggle` in a task of its own.
const settle = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
  await nextTick();
};

const items: Array<SidebarItem> = [
  { id: "home", label: "Home", href: "/home" },
  { id: "inbox", label: "Inbox", href: "/inbox", badge: "3", badgeLabel: "3 unread" },
  {
    heading: "Workspace",
    items: [
      {
        id: "reports",
        label: "Reports",
        children: [
          { id: "sales", label: "Sales", href: "/sales" },
          { id: "traffic", label: "Traffic", href: "/traffic" },
        ],
      },
      { id: "settings", label: "Settings", children: [{ id: "members", label: "Members", href: "/members" }] },
    ],
  },
];

const slots = {
  icon: ({ item }: { item: { id: string } }) => h("svg", { "data-icon": item.id }),
  action: ({ item }: { item: SidebarLink }) => h("button", { type: "button" }, `More for ${item.label}`),
};

type State = { current: string; collapsed: boolean; expanded: Array<string>; open: boolean };

// An app that stores what the sidebar tells it, the way you'd use it.
function app(props: Partial<SidebarProps> = {}, start: Partial<State> = {}, extra: Record<string, unknown> = {}) {
  const state = ref<State>({ current: "/sales", collapsed: false, expanded: [], open: false, ...start });
  const component = {
    render: () =>
      h(
        Sidebar,
        {
          id: "app",
          label: "Workspace",
          items,
          ...props,
          ...extra,
          ...state.value,
          "onUpdate:collapsed": (value: boolean) => (state.value.collapsed = value),
          "onUpdate:expanded": (value: Array<string>) => (state.value.expanded = value),
          "onUpdate:open": (value: boolean) => (state.value.open = value),
        },
        slots,
      ),
  };
  return { state, component };
}

async function mount(...args: Parameters<typeof app>) {
  const { state, component } = app(...args);
  const result = render(component);
  await settle();
  return { ...result, state, user: userEvent.setup() };
}

const part = (id: string) => document.getElementById(`app-${id}`)!;
const group = (id: string) => part(id).parentElement as HTMLDetailsElement;
const toggle = () => screen.getByRole("button", { name: "Sidebar" });
const menu = () => screen.getByRole("button", { name: "Menu" });
// What a browser makes of an item's text: its name, without what's hidden from screen readers. The
// name jsdom's helper computes drops the space at the start of a part, and Chrome's keeps it.
const nameOf = (id: string) => {
  const copy = part(id).cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
  return copy.textContent?.trim();
};
const dialog = () => document.querySelector("dialog")!;
const tips = () => [...document.querySelectorAll('.tooltip[data-state="open"]')].map((tip) => tip.textContent);
// jsdom counts a link in a closed group as focusable, so this asks what's shown.
const reachable = () => [...document.querySelectorAll<HTMLElement>("#app a[href]")].flatMap((link) => (isShown(link) ? [link.id.slice(4)] : []));

describe("Sidebar", () => {
  describe("in the page", () => {
    it("sidebar/landmark: is a navigation with lists of links in it, and no menu roles", async () => {
      await mount();
      const nav = screen.getByRole("navigation", { name: "Workspace" });
      expect(nav.tagName).toBe("NAV");
      expect(within(nav).getByRole("list", { name: "Workspace" })).toContainElement(part("reports"));
      expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/home");
      expect(nav.querySelector('[role^="menu"], [role^="tree"]')).toBeNull();
      // Safari drops the role from a list without markers, unless it's written out.
      expect(nav.querySelectorAll("ul")).toHaveLength(4);
      expect(nav.querySelectorAll('ul:not([role="list"])')).toHaveLength(0);
    });

    it("sidebar/unique-name: takes its name from the app, and starts every ID with its own", async () => {
      const second = app({ id: "docs", label: "Docs" });
      await mount();
      render(second.component);
      expect(screen.getAllByRole("navigation").map((nav) => nav.getAttribute("aria-label"))).toEqual(["Workspace", "Docs"]);
      const ids = [...document.querySelectorAll("nav [id], nav")].map((element) => element.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("sidebar/badge-in-words: reads a badge's meaning in the link's name", async () => {
      await mount({ items: [...items, { id: "beta", label: "Beta", href: "/beta", badge: "New" }] });
      expect(nameOf("inbox")).toBe("Inbox 3 unread");
      expect(nameOf("beta")).toBe("Beta New");
    });

    it("sidebar/actions-beside-links: puts an action after its link, and never inside it", async () => {
      await mount();
      const action = screen.getByRole("button", { name: "More for Inbox" });
      expect(action.closest("a")).toBeNull();
      expect(action.closest("li")).toBe(part("inbox").closest("li"));
      expect(part("inbox").compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("sidebar/not-covered: keeps the header and the footer outside the part that scrolls", async () => {
      render(Sidebar, { props: { id: "app", label: "Workspace", items }, slots: { header: "Acme", footer: "Account" } });
      const panel = document.querySelector('[data-slot="panel"]')!;
      expect([...panel.children].map((child) => child.getAttribute("data-slot"))).toEqual(["header", "content", "footer"]);
    });

    it("sidebar/data-attributes: marks its parts, its size and its fold", async () => {
      const { state } = await mount({ collapsible: true, size: "lg" });
      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("data-size", "lg");
      expect(nav).not.toHaveAttribute("data-collapsed");
      state.value.collapsed = true;
      await settle();
      expect(nav).toHaveAttribute("data-collapsed", "");
      for (const slot of ["bar", "open", "panel", "header", "toggle", "content", "section", "heading", "list", "item", "link", "group", "trigger", "sublist", "icon", "label", "badge", "badge-label", "action"]) {
        expect(nav.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
      }
    });
  });

  describe("groups and the current page", () => {
    it("sidebar/group-button: opens a group from a summary with nothing but a button in it, and its links right after", async () => {
      const { user, state } = await mount();
      const summary = part("settings");
      expect(summary.tagName).toBe("SUMMARY");
      expect(summary.querySelector("a, button, [role]")).toBeNull();
      expect(summary.nextElementSibling).toHaveAttribute("data-slot", "sublist");
      await user.click(summary);
      await settle();
      expect(group("settings").open).toBe(true);
      expect(state.value.expanded).toEqual(["settings"]);
      await user.click(summary);
      await settle();
      expect(state.value.expanded).toEqual([]);
    });

    it("sidebar/closed-is-hidden: keeps a closed group's links, and a closed Drawer's, out of reach", async () => {
      const { user } = await mount();
      expect(reachable()).toEqual(["home", "inbox", "sales", "traffic"]);
      await user.click(part("settings"));
      await settle();
      expect(reachable()).toContain("members");
      await resize("small");
      expect(reachable()).toEqual([]);
    });

    it("sidebar/current-page: marks one link, which keeps its href, even when two go there", async () => {
      await mount({ items: [...items, { id: "again", label: "Sales again", href: "/sales" }] });
      const marked = document.querySelectorAll('[aria-current="page"]');
      expect([...marked].map((link) => link.id)).toEqual(["app-sales"]);
      expect(marked[0]).toHaveAttribute("href", "/sales");
    });

    it("sidebar/current-page: marks the first of two links in groups that go to one page, and only its group", async () => {
      const again = { id: "again", label: "Again", children: [{ id: "sales-again", label: "Sales again", href: "/sales" }] };
      await mount({ items: [...items, again] });
      expect([...document.querySelectorAll("[aria-current]")].map((element) => element.id)).toEqual(["app-reports", "app-sales"]);
      expect(group("again").open).toBe(false);
    });

    it("sidebar/current-page: marks nothing when no link goes to the page", async () => {
      await mount({}, { current: "/nowhere" });
      expect(document.querySelector("[aria-current]")).toBeNull();
    });

    it("sidebar/current-group: marks the button of the current page's group, which starts open", async () => {
      const { user, state } = await mount();
      expect(part("reports")).toHaveAttribute("aria-current", "true");
      expect(group("reports").open).toBe(true);
      expect(state.value.expanded).toEqual([]);
      // Closed by people, it stays closed, and keeps its mark.
      await user.click(part("reports"));
      await settle();
      expect(group("reports").open).toBe(false);
      expect(part("reports")).toHaveAttribute("aria-current", "true");
      expect(part("settings")).not.toHaveAttribute("aria-current");
    });

    it("sidebar/app-says-where: marks what the app says, whatever the address is", async () => {
      history.replaceState(null, "", "/home");
      const { state } = await mount();
      expect(part("home")).not.toHaveAttribute("aria-current");
      state.value.current = "/home";
      await settle();
      expect(part("home")).toHaveAttribute("aria-current", "page");
      history.replaceState(null, "", "/");
    });

    it("sidebar/router-links: hears every link on the root, and a route keeps the groups, the links and the scroll", async () => {
      const followed: Array<string | null> = [];
      const { user, state } = await mount({}, {}, {
        onClick: (event: MouseEvent) => {
          const link = (event.target as Element).closest("a");
          if (link) {
            event.preventDefault();
            followed.push(link.getAttribute("href"));
            state.value.current = link.getAttribute("href")!;
          }
        },
      });
      await user.click(part("settings"));
      await settle();
      const list = document.querySelector('[data-slot="content"]')!;
      list.scrollTop = 40;
      const before = part("members");
      await user.click(before);
      await settle();
      expect(followed).toEqual(["/members"]);
      expect(part("members")).toBe(before);
      expect(before).toHaveFocus();
      expect(before).toHaveAttribute("aria-current", "page");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(2);
      // The group they came from is still open, and the app knows.
      expect(group("reports").open).toBe(true);
      expect(state.value.expanded).toEqual(["settings", "reports"]);
      expect(state.value.collapsed).toBe(false);
      expect(list.scrollTop).toBe(40);
    });

    it("sidebar/router-links: opens the closed group a route goes to, and leaves the one people closed", async () => {
      const { user, state } = await mount();
      await user.click(part("reports"));
      await settle();
      state.value.current = "/members";
      await settle();
      expect(group("settings").open).toBe(true);
      expect(group("reports").open).toBe(false);
      // Back on its page, the group opens again, since that's where people are.
      state.value.current = "/sales";
      await settle();
      expect(group("reports").open).toBe(true);
    });

    it("sidebar/current-in-view: scrolls the list to the current page as it loads, and never the page", async () => {
      const into = vi.fn();
      Element.prototype.scrollIntoView = into;
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        return this.id === "app-sales" ? new DOMRect(0, 900, 200, 40) : new DOMRect(0, 100, 200, 300);
      });
      await mount();
      // The link's middle is at the middle of the list.
      expect(document.querySelector('[data-slot="content"]')!.scrollTop).toBe(900 - 100 - (300 - 40) / 2);
      expect(into).not.toHaveBeenCalled();
    });
  });

  describe("folded to a rail", () => {
    it("sidebar/toggle-button: folds from a button in the panel whose name stays the same", async () => {
      const { user, state } = await mount({ collapsible: true });
      const button = toggle();
      expect(button.tagName).toBe("BUTTON");
      expect(button.closest('[data-slot="panel"]')).not.toBeNull();
      expect(button).toHaveAttribute("aria-expanded", "true");
      await user.click(button);
      await settle();
      expect(state.value.collapsed).toBe(true);
      expect(toggle()).toBe(button);
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveFocus();
    });

    it("sidebar/keep-focus: moves focus to the button when a fold hides what has it", async () => {
      const { state } = await mount({ collapsible: true });
      for (const hidden of [part("sales"), screen.getByRole("button", { name: "More for Home" })]) {
        hidden.focus();
        state.value.collapsed = true;
        await settle();
        expect(toggle()).toHaveFocus();
        state.value.collapsed = false;
        await settle();
      }
    });

    it("sidebar/keep-focus: leaves focus on a link that's still there", async () => {
      const { state } = await mount({ collapsible: true });
      const link = part("home");
      link.focus();
      state.value.collapsed = true;
      await settle();
      expect(part("home")).toBe(link);
      expect(link).toHaveFocus();
    });

    it("sidebar/rail-names: keeps every item's name on the rail", async () => {
      const { state } = await mount({ collapsible: true });
      const names = () => ["home", "inbox", "reports", "settings"].map(nameOf);
      expect(names()).toEqual(["Home", "Inbox 3 unread", "Reports", "Settings"]);
      state.value.collapsed = true;
      await settle();
      expect(names()).toEqual(["Home", "Inbox 3 unread", "Reports", "Settings"]);
    });

    it("sidebar/rail-tooltips: shows a name on focus and on hover, only on the rail, and Escape hides it", async () => {
      const { user, state } = await mount({ collapsible: true });
      part("inbox").focus();
      expect(tips()).toEqual([]);
      state.value.collapsed = true;
      await settle();
      part("home").focus();
      await nextTick();
      expect(tips()).toEqual(["Home"]);
      await user.keyboard("{Escape}");
      expect(tips()).toEqual([]);
      await user.hover(part("inbox"));
      await vi.waitFor(() => expect(tips()).toEqual(["Inbox, 3 unread"]));
    });

    it("sidebar/rail-tooltips: shows none on a small screen, where a saved fold draws no rail", async () => {
      small = true;
      const { user } = await mount({ collapsible: true, drawer: false }, { collapsed: true });
      part("inbox").focus();
      await nextTick();
      expect(tips()).toEqual([]);
      await user.hover(part("home"));
      // Longer than the Tooltip waits for the pointer.
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
      expect(tips()).toEqual([]);
      // The same page on a wide screen has the rail, and the names with it.
      await resize("wide");
      part("home").focus();
      await nextTick();
      expect(tips()).toEqual(["Home"]);
    });

    it("sidebar/rail-groups: opens the sidebar with the group open, and keeps focus on it", async () => {
      const { user, state } = await mount({ collapsible: true }, { collapsed: true });
      expect(group("reports").open).toBe(false);
      await user.click(part("settings"));
      await settle();
      expect(state.value).toMatchObject({ collapsed: false, expanded: ["settings"] });
      expect(group("settings").open).toBe(true);
      expect(group("reports").open).toBe(true);
      expect(part("settings")).toHaveFocus();
    });

    it("sidebar/rail-groups: opens the sidebar when the browser opens a group, as find in page does", async () => {
      const { state } = await mount({ collapsible: true }, { collapsed: true });
      group("reports").open = true;
      await settle();
      expect(state.value.collapsed).toBe(false);
      expect(group("reports").open).toBe(true);
    });

    it("closes a group again when the app keeps the sidebar folded", async () => {
      render(Sidebar, { props: { id: "app", label: "Workspace", items, collapsible: true, collapsed: true, "onUpdate:collapsed": () => {} } });
      group("settings").open = true;
      await settle();
      expect(group("settings").open).toBe(false);
    });

    it("sidebar/no-single-key: folds for no key on its own", async () => {
      const { user, state } = await mount({ collapsible: true });
      part("home").focus();
      await user.keyboard("abcdefghijklmnopqrstuvwxyz0123456789.,/-");
      expect(state.value.collapsed).toBe(false);
    });
  });

  describe("on a small screen", () => {
    it("sidebar/small-screen: opens every link from the Menu button, in one set", async () => {
      small = true;
      const { user, state } = await mount({ collapsible: true }, { collapsed: true });
      expect(menu()).toHaveAttribute("aria-expanded", "false");
      await user.click(menu());
      await settle();
      expect(dialog().open).toBe(true);
      expect(menu()).toHaveAttribute("aria-expanded", "true");
      expect(dialog()).toContainElement(document.activeElement as HTMLElement);
      await user.click(part("settings"));
      await settle();
      // It's never a rail in there, and the fold the app stored is still what it was.
      expect(reachable()).toEqual(["home", "inbox", "sales", "traffic", "members"]);
      expect(state.value.collapsed).toBe(true);
      expect(document.querySelectorAll('[data-slot="panel"]')).toHaveLength(1);
      expect(screen.queryByRole("button", { name: "Sidebar" })).toBeNull();
    });

    it("sidebar/drawer: closes when people follow a link, and stays open for one in a new tab", async () => {
      small = true;
      const { user, state } = await mount({}, {}, { onClick: (event: Event) => event.preventDefault() });
      await user.click(menu());
      await settle();
      await fireEvent.click(part("home"), { ctrlKey: true });
      await fireEvent.click(part("reports"));
      expect(state.value.open).toBe(true);
      await user.click(part("home"));
      await settle();
      expect(state.value.open).toBe(false);
      expect(dialog().open).toBe(false);
      expect(menu()).toHaveFocus();
    });

    it("sidebar/drawer: closes on Escape and from its button, and opens again", async () => {
      small = true;
      const { user, state } = await mount();
      for (const close of [() => user.keyboard("{Escape}"), () => user.click(screen.getByRole("button", { name: "Close" }))]) {
        await user.click(menu());
        await settle();
        expect(dialog().open).toBe(true);
        await close();
        await settle();
        expect(state.value.open).toBe(false);
      }
    });

    it("goes back into the page when the screen gets wide, with focus on the current page", async () => {
      small = true;
      const { user, state } = await mount();
      await user.click(menu());
      await settle();
      const panel = document.querySelector('[data-slot="panel"]');
      await resize("wide");
      expect(state.value.open).toBe(false);
      expect(document.querySelector('nav > [data-slot="panel"]')).toBe(panel);
      expect(part("sales")).toHaveFocus();
    });

    it("leaves focus alone when the screen gets wide after the Drawer has closed", async () => {
      small = true;
      const { user } = await mount();
      await user.click(menu());
      await settle();
      await user.keyboard("{Escape}");
      await settle();
      (document.activeElement as HTMLElement).blur();
      await resize("wide");
      expect(document.body).toHaveFocus();
      expect(reachable()).toContain("sales");
    });

    it("opens nothing on a wide screen, and opens from the start on a small one", async () => {
      const wide = await mount({}, { open: true });
      expect(wide.state.value.open).toBe(false);
      wide.unmount();
      small = true;
      await mount({}, { open: true });
      expect(dialog().open).toBe(true);
    });

    it("stays in the page with no Drawer", async () => {
      small = true;
      await mount({ drawer: false });
      expect(document.querySelector("dialog, [data-slot='bar']")).toBeNull();
      expect(reachable()).toContain("sales");
    });

    it("keeps its links when the app takes the Drawer away and brings it back", async () => {
      small = true;
      const props = reactive({ drawer: true });
      const { user, state } = await mount(props, { open: true });
      props.drawer = false;
      await settle();
      expect(state.value.open).toBe(false);
      expect(reachable()).toContain("sales");

      props.drawer = true;
      await settle();
      await user.click(menu());
      expect(dialog()).toContainElement(part("sales"));
    });
  });

  describe("on the server", () => {
    const serverPage = async (...args: Parameters<typeof app>) => {
      const first = app(...args);
      document.body.innerHTML = `<div id="page">${await renderToString(createSSRApp(first.component))}</div>`;
      return first;
    };

    it("sidebar/first-paint: draws the saved fold on the server, and changes nothing as the script loads", async () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      for (const collapsed of [true, false]) {
        const { component } = await serverPage({ collapsible: true }, { collapsed });
        const nav = screen.getByRole("navigation");
        const shape = () => [nav.hasAttribute("data-collapsed"), ...[...nav.querySelectorAll("details")].map((details) => details.open)];
        const before = shape();
        expect(before).toEqual(collapsed ? [true, false, false] : [false, true, false]);
        const page = createSSRApp(component);
        page.mount("#page");
        await settle();
        expect(screen.getByRole("navigation")).toBe(nav);
        expect(shape()).toEqual(before);
        page.unmount();
      }
      expect(error).not.toHaveBeenCalled();
      // Vue's hydration warnings go here.
      expect(console.warn).not.toHaveBeenCalled();
    });

    it("sidebar/before-script: has every link in the server's markup, in groups the browser opens", async () => {
      await serverPage({ collapsible: true }, { collapsed: true });
      const panel = document.querySelector<HTMLElement>('nav > [data-slot="panel"]')!;
      expect([...panel.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual(["/home", "/inbox", "/sales", "/traffic", "/members"]);
      part("settings").click();
      expect(group("settings").open).toBe(true);
      expect(panel.closest("[hidden], [inert]")).toBeNull();
    });

    it("sidebar/before-script: keeps what people opened and closed before the script ran", async () => {
      const open = await serverPage({ collapsible: true });
      group("settings").open = true;
      group("reports").open = false;
      // The browser says so before the script is there to hear it.
      await settle();
      const page = createSSRApp(open.component);
      page.mount("#page");
      await settle();
      expect([group("reports").open, group("settings").open]).toEqual([false, true]);
      expect(open.state.value.expanded).toEqual(["settings"]);
      page.unmount();

      const folded = await serverPage({ collapsible: true }, { collapsed: true });
      group("settings").open = true;
      await settle();
      const rail = createSSRApp(folded.component);
      rail.mount("#page");
      await settle();
      expect(folded.state.value.collapsed).toBe(false);
      expect(group("settings").open).toBe(true);
      rail.unmount();
    });

    it("sidebar/deterministic-dom: renders the same markup for the same props", async () => {
      const markup = () => renderToString(createSSRApp(app({ collapsible: true }).component));
      expect(await markup()).toBe(await markup());
    });
  });

  describe("for developers", () => {
    it("sidebar/app-stores: keeps nothing itself", async () => {
      const set = vi.spyOn(Storage.prototype, "setItem");
      const cookie = vi.spyOn(document, "cookie", "set");
      const { user, state } = await mount({ collapsible: true });
      await user.click(part("settings"));
      await user.click(toggle());
      await settle();
      expect(state.value).toMatchObject({ collapsed: true, expanded: ["settings"] });
      expect(set).not.toHaveBeenCalled();
      expect(cookie).not.toHaveBeenCalled();
    });

    it("sidebar/dev-warnings: warns about no name, an ID used twice and an item with no icon on the rail", async () => {
      // The Drawer warns about its title too, which is the same missing name.
      const warnings = () => vi.mocked(console.warn).mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Sidebar]"));
      await mount({ collapsible: true });
      expect(warnings()).toEqual([]);
      render(Sidebar, { props: { id: "a", label: " ", items } });
      expect(warnings().at(-1)).toContain("has no name");
      render(Sidebar, { props: { id: "b", label: "B", items: [...items, { id: "sales", label: "Twice", href: "/twice" }] } });
      expect(warnings().at(-1)).toContain('"sales"');
      render(Sidebar, { props: { id: "c", label: "C", items, collapsible: true } });
      expect(warnings().at(-1)).toContain('"Home" has none');
      expect(warnings()).toHaveLength(3);
    });
  });
});
```
:::
::

## Sources

- [WAI-ARIA Authoring Practices: Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), for a name of its own for each navigation, without the word "navigation"
- [WAI-ARIA Authoring Practices: Disclosure Navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/), for nested navigation with no menu roles
- [WAI-ARIA Authoring Practices: Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/), for a button that keeps its name while its state changes
- [WAI-ARIA Authoring Practices: Navigation Treeview](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/), for why a site's links don't need a tree's keys
- [WAI-ARIA 1.2: aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current), for marking one element in a set
- [HTML Standard: the nav element](https://html.spec.whatwg.org/multipage/sections.html#the-nav-element), for a navigation that holds more than a list
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for the lists and what a badge means
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a current page that color alone doesn't mark
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), for the text
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for a screen that's 320px wide
- [Understanding SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the mark, the focus ring and the icons
- [Understanding SC 1.4.13: Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), for the tooltips on the rail
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), for groups that open from the keyboard
- [Understanding SC 2.1.4: Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), for leaving out a shortcut
- [Understanding SC 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), for folding with less motion
- [Understanding SC 2.4.1: Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html), for the skip link
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for where focus goes as the sidebar folds
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for focus people can see
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for a header and a footer that cover nothing
- [Understanding SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), for leaving out the drag
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for the size of every target
- [Understanding SC 3.2.3: Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html), for one place on every page
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for the names and states of the buttons, on the rail too
- [Greg Hoffman: The state of details](https://hellogreg.org/posts/the-state-of-details/), for what screen readers say on a `<summary>`, and [the W3C's issue on its role](https://github.com/w3c/html-aria/issues/553), for the words each one uses
- [Scott O'Hara: details and summary](https://www.scottohara.me/blog/2022/09/12/details-summary.html), for the gaps there were in 2022
- [GOV.UK: Service navigation](https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/components/service-navigation/template.njk), for `aria-current="true"` on the section the current page is in
- [Carbon: UI shell left panel](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/), for when an app needs one and for a single level of groups
- [U.S. Web Design System: Side navigation](https://designsystem.digital.gov/components/side-navigation/), for a site of fewer than five pages, which may not need one
- [NN/g: Vertical navigation](https://www.nngroup.com/articles/vertical-nav/), for labels that show by default and a rail as a compromise
- [SIS design system: Side navigation](https://design.sis.gov.uk/components/navigation/side-navigation/accessibility/), for an icon's name in a tooltip on hover and focus
- [shadcn/ui: Sidebar](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/sidebar.tsx), for a fold that's kept in a cookie, and for the script that measures the screen, which we left out
- [web.dev: Cumulative Layout Shift](https://web.dev/articles/cls), for what counts as a jump
