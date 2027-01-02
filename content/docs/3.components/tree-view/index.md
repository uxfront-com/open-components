---
title: Tree View
description: How to build a tree view that people can browse with a keyboard, that says how deep they are, and that loads branches without losing their place.
seo:
  title: "Accessible Tree View - Guidelines"
navigation:
  title: Overview
  category: Data display
---

Tree views let people browse nested items, like the folders in a file explorer, and open only the branches they need. HTML has no element for one, so every tree is built by hand, and most of what people rely on has to be written.

Think of a tree with fifty tab stops, a folder that says "Loading…" for good, or a branch that takes the keyboard focus with it as it closes. Keyboard users press `Tab` fifty times to get past the first one. Nobody knows whether to wait for the second. The third drops people back at the top of the page.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/tree-view/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a tree view looks, from its parts, its levels and its sizes to its icons, what a selected item shows, its states and its tokens.
:::

:::card{to="/docs/components/tree-view/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a tree view behaves for every person, input and setting, from its keys and what screen readers say to branches that load, and when not to use one.
:::

:::card{to="/docs/components/tree-view/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Tree View, with one typed list of items, two bindings and an event for the branches that load later.
:::

:::card{to="/docs/components/tree-view/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a tree view, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Tree View from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can open the branches and move through them with the arrow keys as you read.

Inkline's Tree View has the standard's names for its props, its event and its slots, and the same defaults. It spells `aria-labelledby` as `ariaLabelledby`. With Astro picked, the playground shows React. In the other examples, the links work and nothing opens, closes or gets selected, since Astro's Tree View runs no script.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, and the API is the same in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it uses the markup from the [DOM contract](/docs/components/tree-view/ax#deterministic) and a short script.

::inkline-example{example="tree-view/TreeViewPlayground" title="Tree View playground" controls :height="332"}
::

| Aspect   | Tree View |
| -------- | --------- |
| Element  | A `<div>` that holds one flat list, with a `<div>` or an `<a>` for each item on screen |
| Role     | `tree`, with a `treeitem` for each item |
| Name     | `label`, or `aria-labelledby`. Each item is named by its own `label` |
| Keyboard | One tab stop. The arrows move, open and close, `Enter` opens or follows, `Space` selects, and typing finds a name |
| States   | Open and closed, selected, checked and mixed, disabled, loading, empty and failed |
| Parts    | In each item, a guide per level, a chevron, a box when several can be selected, an icon and a label |
| Pattern  | The APG's [Tree View](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) |
| WCAG 2.2 | 1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2 and 4.1.3, among others |

A tree asks people to learn its keys, and some screen readers handle it badly. A site's navigation is better off as plain links, and an app's pages go in a [Sidebar](/docs/components/sidebar). [Tree View or something else?](/docs/components/tree-view/ux#tree-view-or-something-else) says when to pick one.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A tree meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Tree View, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like giving each item a unique `id`, so they're the ones to check when you review a screen. **Both** rules need the two to work together, like an item's name: the Tree View sets it from `label`, and your page puts any text its slots show in there too.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name the success criteria behind them. The keys and the roles come from the **APG** and **WAI-ARIA**. The rest are our own **Open Components** rules, like how a branch loads.

Where a rule goes further than WCAG asks at level AA, its basis says so. One comes from level **AAA**, for people who ask for less motion. A rule that asks for more than its criterion says **beyond**, like where focus goes when its item leaves the tree.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/tree-view/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/tree-view/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/tree-view/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/tree-view/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: the keys, the roles, where focus goes and when a branch loads.

`TreeView.vue` is the component, and its styles are in `tree-view.css`. `rows.ts` works out what the tree shows and what's selected. It reads no framework, so you can use it as it is.

It announces through the Button's `announce.ts`, reads what people type with `useTypeahead` from the Select's `listbox.ts`, and reads the theme tokens in the Button's `tokens.css`. You'll need those too. Copy them from the [Button](/docs/components/button#reference-implementation) and the [Select](/docs/components/select#reference-implementation).

The tests are in `TreeView.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [TreeView.vue]
<script lang="ts">
import type { TreeViewItem, TreeViewLabels, TreeViewSelection } from "./rows";

export type { TreeViewItem, TreeViewLabels, TreeViewSelection } from "./rows";

export interface TreeViewProps {
  /** The items, in order, each with its own `children`. The tree shows them and never changes them. */
  items: Array<TreeViewItem>;
  /** Names the tree, like "Files", for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** Whether people pick nothing, one item, or several with checkboxes. */
  selection?: TreeViewSelection;
  size?: "sm" | "md" | "lg";
  /** The tree's own words, to translate or change. Each one you leave out keeps its default. */
  labels?: Partial<TreeViewLabels>;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watch } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import { useTypeahead } from "../select/listbox";
import { checksOf, focusAfter, LABELS, repeatedIds, rowsOf, selectedAfter, statusesOf, tabStop } from "./rows";
import type { TreeRow } from "./rows";
import "./tree-view.css";

const { items, label, selection = "single", size = "md", labels } = defineProps<TreeViewProps>();

const emit = defineEmits<{
  /**
   * A branch on screen is open and has no items yet, whoever opened it. Set its `children`, or
   * `failed`. It fires once for each load, and once for each new try.
   */
  load: [id: string];
}>();

/** The IDs of the open branches. */
const expanded = defineModel<Array<string>>("expanded", { default: () => [] });
/** The IDs of what people picked. With `multiple`, they're the items with nothing inside them. */
const selected = defineModel<Array<string>>("selected", { default: () => [] });

defineSlots<{
  /** An item's icon, hidden from assistive technologies. */
  icon?: (props: { item: TreeViewItem; open: boolean }) => unknown;
  /** How an item's name looks, when it's more than its `label`. Nothing in it can be pressed. */
  item?: (props: { item: TreeViewItem; open: boolean; level: number }) => unknown;
}>();

const attrs = useAttrs();
const root = useTemplateRef<HTMLElement>("root");
const focused = ref("");

const rows = computed(() => rowsOf(items, expanded.value, selection));
const statuses = computed(() => statusesOf(items));
const stop = computed(() => tabStop(rows.value, focused.value, selected.value));
const checks = computed(() => (selection === "multiple" ? checksOf(items, selected.value).states : undefined));
const words = computed(() => ({ ...LABELS, ...labels }));

const nameOf = (row: TreeRow) => (row.status ? words.value[row.status] : row.item?.label);
const isPicked = (row: TreeRow) => !row.status && !!row.item && selected.value.includes(row.item.id);

function ariaSelected(row: TreeRow) {
  if (selection !== "single" || row.status) {
    return undefined;
  }
  // An item people can't pick has no `aria-selected`, unless the app picked it.
  return isPicked(row) || (row.item?.disabled ? undefined : false);
}
const ariaChecked = (row: TreeRow) => (row.status || !row.item ? undefined : checks.value?.get(row.item.id));

const rowElement = (target: EventTarget | null) => (target as Element | null)?.closest<HTMLElement>('[role="treeitem"]');
const keyOf = (target: EventTarget | null) => rowElement(target)?.dataset.key ?? "";

function focusRow(key: string | undefined) {
  // An ID can hold anything, so the rows are compared rather than put in a selector.
  const elements = root.value?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [];
  [...elements].find((element) => element.dataset.key === key)?.focus();
}

function open(ids: Array<string>) {
  if (ids.length) {
    expanded.value = [...expanded.value, ...ids];
  }
}
function close(id: string) {
  expanded.value = expanded.value.filter((other) => other !== id);
}

function select(item: TreeViewItem) {
  const next = selectedAfter(items, item, selected.value, selection);
  if (next !== selected.value) {
    selected.value = next;
  }
}

/** A press on a row, or `Enter`. `part` is the chevron or the box, when it was on one. */
function press(row: TreeRow, part?: string) {
  const { item } = row;
  if (!item || row.status) {
    if (item && row.status === "failed") {
      askFor(item.id);
    }
    return;
  }
  if (part === "check") {
    select(item);
    return;
  }
  // With checkboxes, a press on a branch's name opens it, and its box is what checks it.
  if (part !== "toggle" && (selection === "single" || !row.branch)) {
    select(item);
  }
  if (row.branch && !row.open) {
    open([item.id]);
  } else if (row.branch && (part === "toggle" || !row.link)) {
    // A linked branch stays open as people follow it, so they see where they've gone.
    close(item.id);
  }
}

function onClick(event: MouseEvent) {
  const row = rows.value.find((other) => other.key === keyOf(event.target));
  if (!row) {
    return;
  }
  const part = (event.target as Element).closest<HTMLElement>('[data-slot="toggle"], [data-slot="check"]')?.dataset.slot;
  if (part) {
    // The chevron of a link opens the branch, and goes nowhere.
    event.preventDefault();
  } else if (row.link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
    // The link opens in a new tab or a window, and the tree stays as it was.
    return;
  }
  press(row, part);
}

const typeahead = useTypeahead();
// `Shift` isn't one of these, since it's a press of its own on the way to a capital or a `_`.
const ENDS_TYPING = new Set(["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", "*"]);

function onKeydown(event: KeyboardEvent) {
  const list = rows.value;
  const index = list.findIndex((other) => other.key === keyOf(event.target));
  const row = list[index];
  if (!row || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  const { key } = event;
  // Without this, a Space right after an arrow would count as typing, and pick nothing.
  if (ENDS_TYPING.has(key)) {
    typeahead.reset();
  }
  const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
  const inward = rtl ? "ArrowLeft" : "ArrowRight";
  const outward = rtl ? "ArrowRight" : "ArrowLeft";

  if (key === "ArrowDown") {
    focusRow(list[index + 1]?.key);
  } else if (key === "ArrowUp") {
    focusRow(list[index - 1]?.key);
  } else if (key === "Home") {
    focusRow(list[0]?.key);
  } else if (key === "End") {
    focusRow(list.at(-1)?.key);
  } else if (key === inward) {
    if (row.open) {
      focusRow(list[index + 1]?.key);
    } else if (row.branch && row.item) {
      open([row.item.id]);
    }
  } else if (key === outward) {
    if (row.open && row.item) {
      close(row.item.id);
    } else {
      focusRow(row.parent);
    }
  } else if (key === "Enter") {
    if (row.link) {
      // The browser follows it, and the click it makes does the rest.
      return;
    }
    press(row);
  } else if (key === " " && !typeahead.typing()) {
    // On a message there's nothing to pick, so Space tries again, as it presses a button.
    if (row.status) {
      press(row);
    } else if (row.item) {
      select(row.item);
    }
  } else if (key === "*") {
    const closed = list.filter((other) => other.parent === row.parent && other.branch && !other.open);
    open(closed.flatMap(({ item }) => item?.id ?? []));
  } else if (key.length === 1) {
    const found = typeahead.find(
      key,
      list.map((other) => (other.status ? "" : (other.item?.label ?? ""))),
      index,
    );
    focusRow(found === undefined ? undefined : list[found]?.key);
  } else {
    return;
  }
  event.preventDefault();
}

// The branches whose load hasn't ended, so closing and opening one meanwhile asks for nothing.
const asked = new Set<string>();

function askFor(id: string) {
  asked.add(id);
  // Long before the load ends, since screen readers only hear a region that was already there.
  prepareAnnouncer();
  emit("load", id);
}

// What's on screen asks for the items, and not the press that opened it, so a branch the app
// opened, or one that was already open inside a branch that just loaded, gets its items too.
function askForItems() {
  for (const { status, item } of rows.value) {
    if (status === "loading" && item && !asked.has(item.id)) {
      askFor(item.id);
    }
  }
}

function endLoads(before: typeof statuses.value, now: typeof statuses.value) {
  for (const id of asked) {
    const status = now.get(id);
    // A branch that failed before and still does is waiting for the app to clear `failed`.
    if (status === "loading" || (status === "failed" && before.get(id) === "failed")) {
      continue;
    }
    asked.delete(id);
    const row = rows.value.find((other) => other.key === `item:${id}`);
    if (!status || !row?.open || !row.item) {
      continue;
    }
    const { label: name, children = [] } = row.item;
    // Functions, since a name with a `$` in it would be read as a pattern.
    const loaded = () => words.value.loaded.replace("{label}", () => name).replace("{count}", () => String(children.length));
    announce(status === "items" ? loaded() : `${name}: ${words.value[status]}`);
  }
}

// Runs before the rows change on screen, to see which one has focus, and finishes once they have.
watch([rows, statuses], ([, now], [previous, before]) => {
  const active = document.activeElement;
  const key = root.value?.contains(active) ? keyOf(active) : "";
  nextTick(() => {
    if (!root.value) {
      return;
    }
    // Focus is nowhere when its row left the page. Anywhere else, the app moved it, and it stays.
    if (key && (!document.activeElement || document.activeElement === document.body)) {
      focusRow(focusAfter(previous, rows.value, key));
    }
    endLoads(before, now);
    askForItems();
    warn();
  });
});

const warned = new Set<string>();
function warn() {
  if (!import.meta.env.DEV) {
    return;
  }
  const problems = [...repeatedIds(items)].map((id) => `has more than one item with the id "${id}", so it can't tell them apart.`);
  if (!label && !attrs["aria-label"] && !attrs["aria-labelledby"]) {
    problems.push("has no name, so screen readers can't say what's in it: give it a label, or aria-labelledby.");
  }
  if (selection === "multiple" && rows.value.some(({ status, item }) => !status && item?.href)) {
    problems.push('has items with an href and selection="multiple", where a press checks an item, so they aren\'t links.');
  }
  for (const problem of problems.filter((text) => !warned.has(text))) {
    warned.add(problem);
    console.warn(`[TreeView] ${problem}`, root.value);
  }
}

onMounted(() => {
  askForItems();
  warn();
});
onBeforeUnmount(() => typeahead.reset());
</script>

<template>
  <!-- One flat list, with the level on each item, so an item never holds its children and a closed
       branch's aren't in the page. The wrappers have no role: with role="none", Safari no longer
       sees a tree. -->
  <div
    ref="root"
    class="tree-view"
    role="tree"
    :aria-label="label"
    :aria-multiselectable="selection === 'multiple' ? true : undefined"
    :data-size="size"
    @click="onClick"
    @keydown="onKeydown"
    @focusin="focused = keyOf($event.target)"
  >
    <div v-for="row in rows" :key="row.key" data-slot="row">
      <!-- The name is set outright, since VoiceOver misses one made of several elements. -->
      <component
        :is="row.link ? 'a' : 'div'"
        role="treeitem"
        :href="row.link ? row.item?.href : undefined"
        :data-slot="row.status ? 'status' : 'item'"
        :data-status="row.status"
        :data-key="row.key"
        :tabindex="row.key === stop ? 0 : -1"
        :aria-label="nameOf(row)"
        :aria-level="row.level"
        :aria-posinset="row.position"
        :aria-setsize="row.size"
        :aria-expanded="row.branch ? row.open : undefined"
        :aria-selected="ariaSelected(row)"
        :aria-checked="ariaChecked(row)"
        :aria-current="row.link && isPicked(row) ? 'page' : undefined"
        :aria-disabled="!row.status && row.item?.disabled ? true : undefined"
      >
        <span v-for="guide in row.level - 1" :key="guide" data-slot="guide" aria-hidden="true" />
        <span :data-slot="row.branch ? 'toggle' : 'spacer'" aria-hidden="true" />
        <template v-if="row.item && !row.status">
          <span v-if="checks" data-slot="check" aria-hidden="true" />
          <span v-if="$slots.icon" data-slot="icon" aria-hidden="true"><slot name="icon" :item="row.item" :open="row.open" /></span>
          <span data-slot="label"><slot name="item" :item="row.item" :open="row.open" :level="row.level">{{ row.item.label }}</slot></span>
        </template>
        <span v-else data-slot="label">{{ nameOf(row) }}</span>
      </component>
    </div>
  </div>
</template>
```

```ts [rows.ts]
// What a tree shows, worked out from its items alone: the rows, the tab stop, where focus goes
// when a row leaves, and what's picked. Nothing here reads the page, so it's the same on the server.

export interface TreeViewItem {
  /** The item's key, unique in the whole tree. `expanded` and `selected` hold these. */
  id: string;
  /** The item's name. Typing searches it, and screen readers read it. */
  label: string;
  /** What's inside. An empty list is a branch with nothing in it, and no list is an item that never opens. */
  children?: Array<TreeViewItem>;
  /** A branch whose `children` come later. The tree fires `load` when it needs them. */
  lazy?: boolean;
  /** The last load didn't work. The branch says so, and a press on the message fires `load` again. */
  failed?: boolean;
  /** Makes the item a link. */
  href?: string;
  /** People can reach the item and hear it, and can't pick or follow it. A disabled branch still opens. */
  disabled?: boolean;
}

export type TreeViewSelection = "none" | "single" | "multiple";

/** The tree's own words. */
export interface TreeViewLabels {
  /** The row in a branch while its items load. */
  loading: string;
  /** What's announced once they're in. `{label}` is the branch's name, and `{count}` how many it holds. */
  loaded: string;
  /** The row in a branch, or a tree, with nothing in it. */
  empty: string;
  /** The row in a branch whose load didn't work, which loads it again when pressed. */
  failed: string;
}

export const LABELS: TreeViewLabels = {
  loading: "Loading…",
  loaded: "{label}: {count} loaded",
  empty: "No items",
  failed: "Couldn't load. Try again",
};

/** What a branch has to show: its items, or a message in their place. */
export type BranchStatus = "items" | "loading" | "empty" | "failed";

export interface TreeRow {
  /** The same for as long as the row stands for the same thing, so it keeps its element, and focus. */
  key: string;
  /** Set on a message row, which stands where a branch's items would. */
  status?: Exclude<BranchStatus, "items">;
  /** The row's item. On a message row, the branch it's in, and nothing when the whole tree is empty. */
  item?: TreeViewItem;
  level: number;
  position: number;
  size: number;
  /** The key of the branch it's in, or an empty string at the top level. */
  parent: string;
  branch: boolean;
  open: boolean;
  /** Whether it's an `<a>`. A disabled item isn't one, and nor is one in a tree with checkboxes. */
  link: boolean;
}

export const isBranch = (item: TreeViewItem) => item.children !== undefined || !!item.lazy;

export function statusOf(item: TreeViewItem): BranchStatus {
  if (item.children) {
    return item.children.length ? "items" : "empty";
  }
  return item.failed ? "failed" : "loading";
}

const message = (row: Pick<TreeRow, "key" | "status" | "item" | "level" | "parent">): TreeRow => ({
  ...row,
  position: 1,
  size: 1,
  branch: false,
  open: false,
  link: false,
});

/** Every row on screen, in order. What's in a closed branch has none, so nothing can reach it. */
export function rowsOf(items: Array<TreeViewItem>, expanded: Array<string>, selection: TreeViewSelection): Array<TreeRow> {
  if (!items.length) {
    return [message({ key: "status:", status: "empty", level: 1, parent: "" })];
  }
  const openIds = new Set(expanded);
  const rows: Array<TreeRow> = [];
  function walk(list: Array<TreeViewItem>, level: number, parent: string) {
    list.forEach((item, index) => {
      const key = `item:${item.id}`;
      const branch = isBranch(item);
      const open = branch && openIds.has(item.id);
      const link = !!item.href && !item.disabled && selection !== "multiple";
      rows.push({ key, item, level, position: index + 1, size: list.length, parent, branch, open, link });
      if (!open) {
        return;
      }
      const status = statusOf(item);
      if (status === "items") {
        walk(item.children ?? [], level + 1, key);
      } else {
        rows.push(message({ key: `status:${item.id}`, status, item, level: level + 1, parent: key }));
      }
    });
  }
  walk(items, 1, "");
  return rows;
}

/** The one row `Tab` reaches: the last one with focus, or else the first picked one on screen, or the first. */
export function tabStop(rows: Array<TreeRow>, focused: string, selected: Array<string>): string {
  if (rows.some((row) => row.key === focused)) {
    return focused;
  }
  const picked = new Set(selected.map((id) => `item:${id}`));
  return (rows.find((row) => picked.has(row.key)) ?? rows[0])?.key ?? "";
}

/**
 * Where focus goes when the rows change around the one that had it: it stays, or it goes from a
 * message to the first of the items that took its place, to the nearest branch above it that's
 * still on screen, or to the item now where its top-level one was, or the last.
 */
export function focusAfter(previous: Array<TreeRow>, next: Array<TreeRow>, key: string): string {
  const left = new Set(next.map((row) => row.key));
  const before = new Map(previous.map((row) => [row.key, row]));
  let row = before.get(key);
  if (!row || left.has(key)) {
    return key;
  }
  if (row.status) {
    const first = next.find((other) => other.parent === row?.parent);
    if (first) {
      return first.key;
    }
  }
  while (row.parent) {
    if (left.has(row.parent)) {
      return row.parent;
    }
    row = before.get(row.parent) ?? row;
  }
  const top = next.filter((other) => other.level === 1);
  return (top[row.position - 1] ?? top.at(-1))?.key ?? "";
}

/** The status of every branch in the tree, on screen or not, to tell when a load ends. */
export function statusesOf(items: Array<TreeViewItem>, statuses = new Map<string, BranchStatus>()) {
  for (const item of items) {
    if (isBranch(item)) {
      statuses.set(item.id, statusOf(item));
      statusesOf(item.children ?? [], statuses);
    }
  }
  return statuses;
}

/** The IDs that more than one item has. */
export function repeatedIds(items: Array<TreeViewItem>, seen = new Set<string>(), repeated = new Set<string>()) {
  for (const item of items) {
    (seen.has(item.id) ? repeated : seen).add(item.id);
    repeatedIds(item.children ?? [], seen, repeated);
  }
  return repeated;
}

export type Checked = "true" | "false" | "mixed";

/**
 * Reads `selected` in a tree with checkboxes: the ends that are checked, which are the items with
 * nothing inside them, and what each item's box shows. A branch's ID stands for everything in it
 * but its disabled items.
 */
export function checksOf(items: Array<TreeViewItem>, selected: Array<string>) {
  const picked = new Set(selected);
  const ends = new Set<string>();
  const states = new Map<string, Checked>();
  function walk(item: TreeViewItem, inherited: boolean): Checked {
    const on = picked.has(item.id) || (inherited && !item.disabled);
    let state: Checked = on ? "true" : "false";
    if (item.children?.length) {
      const inside = item.children.map((child) => walk(child, on));
      state = inside.every((other) => other === inside[0]) ? (inside[0] ?? state) : "mixed";
    } else if (on) {
      ends.add(item.id);
    }
    states.set(item.id, state);
    return state;
  }
  for (const item of items) {
    walk(item, false);
  }
  return { ends, states };
}

/** The ends a press on an item's box changes: all the ones in it, less the disabled ones. */
function endsIn(item: TreeViewItem): Array<string> {
  if (item.disabled) {
    return [];
  }
  return item.children?.length ? item.children.flatMap(endsIn) : [item.id];
}

/** `selected` once an item is picked, or its box is pressed. The same array when that changes nothing. */
export function selectedAfter(
  items: Array<TreeViewItem>,
  item: TreeViewItem,
  selected: Array<string>,
  selection: TreeViewSelection,
): Array<string> {
  if (selection === "none" || item.disabled) {
    return selected;
  }
  if (selection === "single") {
    return selected.length === 1 && selected[0] === item.id ? selected : [item.id];
  }
  const changed = endsIn(item);
  if (!changed.length) {
    return selected;
  }
  const { ends, states } = checksOf(items, selected);
  const uncheck = changed.every((id) => ends.has(id));
  for (const id of changed) {
    if (uncheck) {
      ends.delete(id);
    } else {
      ends.add(id);
    }
  }
  // An ID the tree doesn't know may be in a branch that hasn't loaded, so it stays.
  return [...new Set(selected.filter((id) => !states.has(id))), ...ends];
}
```

```css [tree-view.css]
/* The same layer order as Tailwind CSS. The tree's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .tree-view {
    /* Set per size. Every size is at least 24px tall (WCAG 2.5.8). */
    --tree-view--item--min-height: 1.75rem;
    --tree-view--font-size: 0.875rem;
    /* How much further in each level starts. Small, so five levels fit a phone. */
    --tree-view--indent: 1rem;
    --tree-view--gap: 0.25rem;
    --tree-view--item--radius: 0.25rem;
    --tree-view--item--hover--background: color-mix(in srgb, var(--color--neutral-text) 6%, transparent);
    --tree-view--item--selected--background: color-mix(in srgb, var(--color--primary) 12%, transparent);
    /* The bar at the start of a selected item, so it doesn't rest on color alone. */
    --tree-view--mark--color: var(--color--primary);
    --tree-view--mark--width: 0.1875rem;
    /* The chevron's hit area, and the box's. */
    --tree-view--toggle--size: 1.5rem;
    --tree-view--guide--color: color-mix(in srgb, var(--color--neutral-text) 20%, transparent);
    /* The text color at 60%, which has 3:1 against the page, hovered and selected too. */
    --tree-view--check--border-color: color-mix(in srgb, var(--color--neutral-text) 60%, transparent);
    --tree-view--check--fill: var(--color--primary);
    --tree-view--check--color: var(--color--primary-contrast);
    --tree-view--status--color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    --tree-view--duration: 150ms;

    color: var(--color--neutral-text);
    font-size: var(--tree-view--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .tree-view[data-size="sm"] {
    --tree-view--item--min-height: 1.5rem;
    --tree-view--font-size: 0.75rem;
  }
  .tree-view[data-size="lg"] {
    --tree-view--item--min-height: 2.25rem;
    --tree-view--font-size: 1rem;
  }
  /* A finger needs more room than a pointer, at every size. */
  @media (any-pointer: coarse) {
    .tree-view[data-size] {
      --tree-view--item--min-height: 2.75rem;
    }
  }

  .tree-view [role="treeitem"] {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--tree-view--gap);
    min-height: var(--tree-view--item--min-height);
    padding-inline: var(--tree-view--gap);
    border-radius: var(--tree-view--item--radius);
    color: inherit;
    text-decoration: none;
    cursor: pointer;
  }

  /* Parts. Each one is as tall as a row of one line, so it stays beside the first line of a name that wraps. */
  .tree-view :is([data-slot="toggle"], [data-slot="spacer"], [data-slot="check"], [data-slot="icon"]) {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    height: var(--tree-view--item--min-height);
  }
  .tree-view :is([data-slot="toggle"], [data-slot="spacer"], [data-slot="check"]) {
    width: var(--tree-view--toggle--size);
  }
  /* One for each level above, which makes the indent and draws its line under the branch's chevron. */
  .tree-view [data-slot="guide"] {
    flex: none;
    align-self: stretch;
    position: relative;
    width: var(--tree-view--indent);
    margin-inline-end: calc(-1 * var(--tree-view--gap));
  }
  .tree-view [data-slot="guide"]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--tree-view--toggle--size) / 2);
    border-inline-start: 1px solid var(--tree-view--guide--color);
  }
  /* A name wraps, and one with no spaces breaks anywhere, so it's never cut off. */
  .tree-view [data-slot="label"] {
    flex: 1;
    min-width: 0;
    padding-block: calc((var(--tree-view--item--min-height) - 1.25em) / 2);
    overflow-wrap: anywhere;
  }
  .tree-view [data-slot="status"] {
    color: var(--tree-view--status--color);
  }
  .tree-view [data-status="failed"] [data-slot="label"] {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .tree-view [data-slot="status"]:not([data-status="failed"]),
  .tree-view [aria-disabled="true"]:not([aria-expanded]) {
    cursor: default;
  }

  /* The chevron, drawn with two borders, so it takes the text's color in forced colors too. */
  .tree-view [data-slot="toggle"]::before {
    content: "";
    width: 0.375em;
    height: 0.375em;
    border: solid currentColor;
    border-width: 0.125em 0.125em 0 0;
    rotate: 45deg;
    transition: rotate var(--tree-view--duration);
  }
  .tree-view:dir(rtl) [data-slot="toggle"]::before {
    rotate: 225deg;
  }
  .tree-view [aria-expanded="true"] > [data-slot="toggle"]::before {
    rotate: 135deg;
  }

  /* The box, and the check or the dash in it. */
  .tree-view [data-slot="check"] {
    position: relative;
  }
  .tree-view [data-slot="check"]::before {
    content: "";
    box-sizing: border-box;
    width: 1rem;
    height: 1rem;
    border: 1px solid var(--tree-view--check--border-color);
    border-radius: 0.25rem;
  }
  .tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > [data-slot="check"]::before {
    border-color: var(--tree-view--check--fill);
    background: var(--tree-view--check--fill);
  }
  .tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > [data-slot="check"]::after {
    content: "";
    position: absolute;
    box-sizing: border-box;
    border: solid var(--tree-view--check--color);
  }
  .tree-view [aria-checked="true"] > [data-slot="check"]::after {
    width: 0.625rem;
    height: 0.375rem;
    border-width: 0 0 2px 2px;
    translate: 0 -0.0625rem;
    rotate: -45deg;
  }
  .tree-view [aria-checked="mixed"] > [data-slot="check"]::after {
    width: 0.5rem;
    border-width: 2px 0 0;
  }

  /* States. Each one reads the attribute that assistive technologies report, so what people see
     and what they hear can't drift apart. */
  @media (hover: hover) {
    .tree-view [role="treeitem"]:hover {
      background: var(--tree-view--item--hover--background);
    }
  }
  .tree-view :is([aria-selected="true"], [aria-current="page"]) {
    background: var(--tree-view--item--selected--background);
  }
  .tree-view :is([aria-selected="true"], [aria-current="page"])::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    border-inline-start: var(--tree-view--mark--width) solid var(--tree-view--mark--color);
  }
  /* Inside the row, so nothing around the tree can cut it off. */
  .tree-view [role="treeitem"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  .tree-view [aria-disabled="true"] > :not([data-slot="guide"], [data-slot="toggle"]) {
    opacity: 0.5;
  }

  @media (prefers-reduced-motion: reduce) {
    .tree-view [data-slot="toggle"]::before {
      transition: none;
    }
  }

  /* Forced colors keep borders and drop backgrounds, so what's picked is marked with system colors. */
  @media (forced-colors: active) {
    .tree-view {
      --tree-view--mark--color: Highlight;
      --tree-view--status--color: CanvasText;
    }
    .tree-view [data-slot="check"]::before {
      border-color: CanvasText;
    }
    .tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > [data-slot="check"]::before {
      forced-color-adjust: none;
      border-color: Highlight;
      background: Highlight;
    }
    .tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > [data-slot="check"]::after {
      border-color: HighlightText;
    }
    .tree-view [role="treeitem"]:focus-visible {
      outline-color: Highlight;
    }
    .tree-view [aria-disabled="true"] > :not([data-slot="guide"], [data-slot="toggle"]) {
      color: GrayText;
      opacity: 1;
    }
  }
}
```

```ts [TreeView.test.ts]
import { render, screen, waitFor } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import TreeView from "./TreeView.vue";
import type { TreeViewItem, TreeViewProps } from "./TreeView.vue";

const FILES: Array<TreeViewItem> = [
  {
    id: "docs",
    label: "Documents",
    children: [
      { id: "work", label: "Work", children: [{ id: "plan", label: "Plan.md" }, { id: "budget", label: "Budget.csv" }] },
      { id: "cv", label: "CV.pdf" },
    ],
  },
  { id: "photos", label: "Photos", lazy: true },
  { id: "readme", label: "Readme" },
];
const PHOTOS: Array<TreeViewItem> = [
  { id: "cat", label: "Cat.jpg" },
  { id: "dog", label: "Dog.jpg" },
];

const row = (name: string) => screen.getByRole("treeitem", { name });
const names = () => screen.getAllByRole("treeitem").map((item) => item.getAttribute("aria-label"));
const part = (name: string, slot: string) => row(name).querySelector(`[data-slot="${slot}"]`)!;
const press = (keys: string) => userEvent.keyboard(keys);
const announced = () => document.querySelector('[role="status"]')?.textContent ?? "";
// The tree finishes what follows a change once its rows are in the page.
const settled = async () => {
  await nextTick();
  await nextTick();
};

// The live region is shared by the whole page, so it would outlive each test, along with what it announced.
beforeEach(() => document.querySelector('[role="status"]')?.remove());
afterEach(() => {
  document.documentElement.style.direction = "";
  vi.restoreAllMocks();
});

type Options = Partial<Omit<TreeViewProps, "items">> & { items?: Array<TreeViewItem>; expanded?: Array<string>; selected?: Array<string> };

// A page that owns everything the tree lets it: the items, what's open and what's picked.
function renderOwned({ items: start = FILES, expanded: opened = [], selected: picked = [], ...props }: Options = {}) {
  const items = ref(start);
  const expanded = ref(opened);
  const selected = ref(picked);
  const onExpanded = vi.fn((ids: Array<string>) => (expanded.value = ids));
  const onSelected = vi.fn((ids: Array<string>) => (selected.value = ids));
  const onLoad = vi.fn();
  const Page = defineComponent({
    setup: () => () => [
      h(TreeView, {
        label: "Files",
        ...props,
        items: items.value,
        expanded: expanded.value,
        "onUpdate:expanded": onExpanded,
        selected: selected.value,
        "onUpdate:selected": onSelected,
        onLoad,
      }),
      h("button", { type: "button" }, "Outside"),
    ],
  });
  const change = (id: string, next: Partial<TreeViewItem>) => {
    const walk = (list: Array<TreeViewItem>): Array<TreeViewItem> =>
      list.map((item) => (item.id === id ? { ...item, ...next } : item.children ? { ...item, children: walk(item.children) } : item));
    items.value = walk(items.value);
    return settled();
  };
  return { ...render(Page), items, expanded, selected, onExpanded, onSelected, onLoad, change };
}

const tree = () => screen.getByRole("tree");

describe("TreeView", () => {
  it("tree-view/tree-role, tree-view/named: is a tree named by its label, with no role between it and its items", () => {
    renderOwned({ expanded: ["docs", "work"] });

    expect(screen.getByRole("tree", { name: "Files" })).toHaveClass("tree-view");
    for (const item of screen.getAllByRole("treeitem")) {
      // Safari doesn't take a wrapper with role="none" as part of a tree.
      expect(item.parentElement?.getAttributeNames()).toEqual(["data-slot"]);
      expect(item.parentElement?.parentElement).toBe(tree());
      expect(item.querySelector('[role="treeitem"]')).toBeNull();
    }
  });

  it("tree-view/named: takes its name from a visible heading through aria-labelledby", () => {
    render({ render: () => [h("h2", { id: "files" }, "Your files"), h(TreeView, { items: FILES, "aria-labelledby": "files" })] });
    expect(screen.getByRole("tree", { name: "Your files" })).toBeInTheDocument();
  });

  it("tree-view/item-name: names each item by its label, whatever its slots show, and hides every other part", () => {
    render(TreeView, {
      props: { items: FILES, label: "Files", expanded: ["docs"], selection: "multiple" },
      slots: {
        icon: ({ open }: { open: boolean }) => (open ? "open folder" : "icon"),
        item: ({ item, level }: { item: TreeViewItem; level: number }) => h("b", `${item.label} at ${level}`),
      },
    });

    expect(row("Work")).toHaveTextContent("Work at 2");
    expect(part("Documents", "icon")).toHaveTextContent("open folder");
    for (const slot of ["toggle", "check", "icon"]) {
      expect(part("Documents", slot)).toHaveAttribute("aria-hidden", "true");
    }
    expect(part("Work", "guide")).toHaveAttribute("aria-hidden", "true");
  });

  it("tree-view/level-position: gives every item its level, position and set size", () => {
    renderOwned({ expanded: ["docs", "work"] });
    const read = (name: string) => ["aria-level", "aria-posinset", "aria-setsize"].map((attribute) => row(name).getAttribute(attribute));

    expect(read("Documents")).toEqual(["1", "1", "3"]);
    expect(read("Work")).toEqual(["2", "1", "2"]);
    expect(read("Budget.csv")).toEqual(["3", "2", "2"]);
    expect(read("CV.pdf")).toEqual(["2", "2", "2"]);
    expect(read("Readme")).toEqual(["1", "3", "3"]);
  });

  it("tree-view/expanded-state: says whether a branch is open, and says nothing on any other item", () => {
    renderOwned({ expanded: ["docs"] });
    expect(row("Documents")).toHaveAttribute("aria-expanded", "true");
    expect(row("Work")).toHaveAttribute("aria-expanded", "false");
    expect(row("Photos")).toHaveAttribute("aria-expanded", "false");
    expect(row("CV.pdf")).not.toHaveAttribute("aria-expanded");
  });

  it("tree-view/hides-closed: leaves what's in a closed branch out of the page", async () => {
    const { container } = renderOwned({ expanded: ["docs", "work"] });
    await userEvent.click(part("Documents", "toggle"));
    expect(names()).toEqual(["Documents", "Photos", "Readme"]);
    expect(container).not.toHaveTextContent("Plan.md");

    // What was open inside it is open again.
    await userEvent.click(part("Documents", "toggle"));
    expect(names()).toContain("Plan.md");
  });

  describe("tree-view/one-tab-stop", () => {
    const stops = () => screen.getAllByRole("treeitem").filter((item) => item.tabIndex === 0).map((item) => item.getAttribute("aria-label"));

    it("starts on the first item, follows focus, and is one press of Tab from leaving", async () => {
      renderOwned({ expanded: ["docs"] });
      expect(stops()).toEqual(["Documents"]);

      await userEvent.tab();
      await press("{ArrowDown}");
      expect(row("Work")).toHaveFocus();
      expect(stops()).toEqual(["Work"]);
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(row("Work")).toHaveFocus();
    });

    it("goes back to the first item when the one that had focus leaves while focus is elsewhere", async () => {
      const { items } = renderOwned();
      row("Readme").focus();
      screen.getByRole("button", { name: "Outside" }).focus();
      items.value = items.value.slice(0, 2);
      await settled();
      expect(stops()).toEqual(["Documents"]);
      await userEvent.tab({ shift: true });
      expect(row("Documents")).toHaveFocus();
    });

    it("starts on the first picked item on screen", () => {
      renderOwned({ expanded: ["docs"], selected: ["plan", "cv"] });
      expect(stops()).toEqual(["CV.pdf"]);
    });
  });

  it("tree-view/arrow-keys: Up, Down, Home and End move through the items on screen, and stop at both ends", async () => {
    renderOwned({ expanded: ["docs"] });
    row("Documents").focus();
    await press("{ArrowUp}");
    expect(row("Documents")).toHaveFocus();
    await press("{ArrowDown}{ArrowDown}");
    expect(row("CV.pdf")).toHaveFocus();
    await press("{ArrowUp}");
    expect(row("Work")).toHaveFocus();
    await press("{End}");
    expect(row("Readme")).toHaveFocus();
    await press("{ArrowDown}");
    expect(row("Readme")).toHaveFocus();
    await press("{Home}");
    expect(row("Documents")).toHaveFocus();
    // The browser would scroll the page with these as well.
    for (const key of ["ArrowDown", "ArrowUp", "Home", "End", " "]) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      document.activeElement?.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    }
  });

  it("tree-view/open-close-keys: Right opens a branch, then goes in, and Left closes it, then goes to its parent", async () => {
    renderOwned();
    row("Documents").focus();
    const element = document.activeElement;
    await press("{ArrowRight}");
    expect(names()).toContain("Work");
    // The same element, or a screen reader would start again.
    expect(document.activeElement).toBe(element);
    await press("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(row("Plan.md")).toHaveFocus();
    await press("{ArrowRight}");
    expect(row("Plan.md")).toHaveFocus();
    await press("{ArrowLeft}");
    expect(row("Work")).toHaveFocus();
    await press("{ArrowLeft}");
    expect(row("Work")).toHaveAttribute("aria-expanded", "false");
    await press("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(row("Documents")).toHaveFocus();
    expect(names()).toEqual(["Documents", "Photos", "Readme"]);
  });

  it("tree-view/keys-follow-direction: Left opens and Right closes in right-to-left", async () => {
    document.documentElement.style.direction = "rtl";
    renderOwned();
    row("Documents").focus();
    await press("{ArrowRight}");
    expect(row("Documents")).toHaveAttribute("aria-expanded", "false");
    await press("{ArrowLeft}{ArrowLeft}");
    expect(row("Work")).toHaveFocus();
    await press("{ArrowRight}{ArrowRight}");
    expect(row("Documents")).toHaveFocus();
    expect(row("Documents")).toHaveAttribute("aria-expanded", "false");
  });

  describe("tree-view/typeahead", () => {
    const items = ["Alpha", "my budget", "my_notes", "Beta", "Bravo", "_draft"].map((label, index) => ({ id: String(index), label }));

    it("goes to the next name that starts with what's typed, with capitals, spaces and symbols", async () => {
      renderOwned({ items });
      row("Alpha").focus();
      await press("my{Shift>}_{/Shift}");
      expect(row("my_notes")).toHaveFocus();
      await press("{Home}my b");
      expect(row("my budget")).toHaveFocus();
      expect(row("my budget")).toHaveAttribute("aria-selected", "false");
      await press("{Home}{Shift>}B{/Shift}");
      expect(row("Beta")).toHaveFocus();
      // The same letter again goes to the next one that starts with it.
      await press("b");
      expect(row("Bravo")).toHaveFocus();
      await press("{Home}zzz");
      expect(row("Alpha")).toHaveFocus();
    });

    it.each(["{ArrowDown}", "{ArrowUp}", "{ArrowLeft}", "{ArrowRight}", "{Home}", "{End}", "{Enter}", "*"])("ends with %s, so Space picks right after it", async (key) => {
      const { onSelected } = renderOwned({ items });
      row("Alpha").focus();
      await press(`b${key}`);
      onSelected.mockClear();
      // From an item that isn't picked yet, since Enter picks the one it's on.
      const target = key === "{Enter}" ? "Bravo" : document.activeElement?.getAttribute("aria-label");
      row(target!).focus();
      await press(" ");
      expect(onSelected).toHaveBeenCalledWith([items.find((item) => item.label === target)?.id]);
    });
  });

  it("tree-view/open-siblings: * opens every branch beside the focused item, in one change", async () => {
    const { onExpanded } = renderOwned();
    row("Readme").focus();
    await press("*");
    expect(onExpanded.mock.calls).toEqual([[["docs", "photos"]]]);
    expect(row("Work")).toHaveAttribute("aria-expanded", "false");
    await press("*");
    expect(onExpanded).toHaveBeenCalledTimes(1);
  });

  it("tree-view/modifier-keys: leaves a key with Ctrl, Alt or Cmd to the page", () => {
    const { onSelected, onExpanded } = renderOwned();
    row("Documents").focus();
    for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
      for (const key of ["ArrowDown", "ArrowRight", "Home", "End", "Enter", " ", "*", "r"]) {
        const event = new KeyboardEvent("keydown", { key, [modifier]: true, bubbles: true, cancelable: true });
        row("Documents").dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
      }
    }
    expect(row("Documents")).toHaveFocus();
    expect(onSelected).not.toHaveBeenCalled();
    expect(onExpanded).not.toHaveBeenCalled();
  });

  describe("tree-view/press-opens", () => {
    it.each(["none", "single", "multiple"] as const)("a press on a branch's name opens and closes it, and so does Enter, with selection %s", async (selection) => {
      const { selected } = renderOwned({ selection });
      const picked = selection === "single" ? ["docs"] : [];
      await userEvent.click(part("Documents", "label"));
      expect(row("Documents")).toHaveAttribute("aria-expanded", "true");
      expect(selected.value).toEqual(picked);
      expect(row("Documents")).toHaveFocus();
      await press("{Enter}");
      expect(row("Documents")).toHaveAttribute("aria-expanded", "false");
      expect(selected.value).toEqual(picked);
    });

    it("a press on the chevron opens it and picks nothing", async () => {
      const { onSelected } = renderOwned();
      await userEvent.click(part("Documents", "toggle"));
      expect(row("Documents")).toHaveAttribute("aria-expanded", "true");
      expect(onSelected).not.toHaveBeenCalled();
    });
  });

  it("tree-view/focus-never-selects: moving focus picks nothing", async () => {
    const { onSelected } = renderOwned({ expanded: ["docs", "work"] });
    await userEvent.tab();
    await press("{ArrowDown}{End}{Home}r{ArrowUp}");
    expect(onSelected).not.toHaveBeenCalled();
  });

  it("tree-view/select-keys: Space picks the focused item, and leaves its branch as it was", async () => {
    const { selected, onExpanded } = renderOwned();
    row("Documents").focus();
    await press(" ");
    expect(selected.value).toEqual(["docs"]);
    expect(onExpanded).not.toHaveBeenCalled();
  });

  describe("tree-view/selected-state", () => {
    it("uses aria-selected for one", async () => {
      renderOwned({ expanded: ["docs"], selected: ["cv"] });
      expect(row("CV.pdf")).toHaveAttribute("aria-selected", "true");
      expect(row("Work")).toHaveAttribute("aria-selected", "false");
      expect(row("CV.pdf")).not.toHaveAttribute("aria-checked");
      expect(tree()).not.toHaveAttribute("aria-multiselectable");
    });

    it("uses aria-checked for several, and neither for none", () => {
      const { unmount } = renderOwned({ expanded: ["docs", "work"], selected: ["plan"], selection: "multiple" });
      expect(tree()).toHaveAttribute("aria-multiselectable", "true");
      expect(row("Plan.md")).toHaveAttribute("aria-checked", "true");
      expect(row("Work")).toHaveAttribute("aria-checked", "mixed");
      expect(row("Documents")).toHaveAttribute("aria-checked", "mixed");
      expect(row("CV.pdf")).toHaveAttribute("aria-checked", "false");
      expect(row("Plan.md")).not.toHaveAttribute("aria-selected");
      unmount();

      renderOwned({ selection: "none", selected: ["readme"] });
      expect(row("Readme")).not.toHaveAttribute("aria-selected");
      expect(row("Readme")).not.toHaveAttribute("aria-checked");
    });
  });

  describe("tree-view/checks-branch", () => {
    it("checks everything in a branch, then clears it, and only its box does", async () => {
      const { selected, onExpanded } = renderOwned({ expanded: ["docs", "work"], selection: "multiple", selected: ["plan"] });
      await userEvent.click(part("Documents", "check"));
      expect(selected.value).toEqual(["plan", "budget", "cv"]);
      expect(row("Documents")).toHaveAttribute("aria-checked", "true");
      await userEvent.click(part("Documents", "check"));
      expect(selected.value).toEqual([]);
      expect(onExpanded).not.toHaveBeenCalled();
    });

    it("leaves a disabled item out, so its branch is mixed, and can still be cleared", async () => {
      const items = [{ id: "docs", label: "Documents", children: [{ id: "a", label: "A" }, { id: "b", label: "B", disabled: true }] }];
      const { selected } = renderOwned({ items, expanded: ["docs"], selection: "multiple" });
      row("Documents").focus();
      await press(" ");
      expect(selected.value).toEqual(["a"]);
      expect(row("Documents")).toHaveAttribute("aria-checked", "mixed");
      expect(row("B")).toHaveAttribute("aria-checked", "false");
      await press(" ");
      expect(selected.value).toEqual([]);
    });
  });

  it("tree-view/selected-ends: a branch's id stands for what's in it, and selected comes back as items with no children", async () => {
    const { selected } = renderOwned({ expanded: ["docs", "work"], selection: "multiple", selected: ["docs"] });
    expect(row("Plan.md")).toHaveAttribute("aria-checked", "true");
    expect(row("Documents")).toHaveAttribute("aria-checked", "true");
    await userEvent.click(part("Plan.md", "label"));
    expect(selected.value).toEqual(["budget", "cv"]);
  });

  it("tree-view/selected-ends: a branch's id leaves out its disabled items", async () => {
    const items = [{ id: "docs", label: "Documents", children: [{ id: "a", label: "A" }, { id: "b", label: "B", disabled: true }, { id: "c", label: "C" }] }];
    const { selected } = renderOwned({ items, expanded: ["docs"], selection: "multiple", selected: ["docs"] });
    expect(row("A")).toHaveAttribute("aria-checked", "true");
    expect(row("B")).toHaveAttribute("aria-checked", "false");
    expect(row("Documents")).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(part("C", "label"));
    expect(selected.value).toEqual(["a"]);
  });

  it("tree-view/selected-ends: a branch checked before it loads checks what loads", async () => {
    const { selected, change } = renderOwned({ expanded: ["photos"], selection: "multiple" });
    await userEvent.click(part("Photos", "check"));
    expect(selected.value).toEqual(["photos"]);
    await change("photos", { children: PHOTOS });
    expect(row("Cat.jpg")).toHaveAttribute("aria-checked", "true");
    await userEvent.click(part("Cat.jpg", "label"));
    expect(selected.value).toEqual(["dog"]);
    expect(row("Photos")).toHaveAttribute("aria-checked", "mixed");
  });

  it("tree-view/selected-kept: keeps an id it doesn't know as people check other items", async () => {
    const { selected } = renderOwned({ selection: "multiple", selected: ["cat", "readme"] });
    await userEvent.click(part("Readme", "label"));
    expect(selected.value).toEqual(["cat"]);
    await userEvent.click(part("Readme", "label"));
    expect(selected.value).toEqual(["cat", "readme"]);
  });

  describe("tree-view/keeps-focus", () => {
    it("goes to the nearest branch still on screen when the app closes the ones around it", async () => {
      const { expanded } = renderOwned({ expanded: ["docs", "work"] });
      row("Plan.md").focus();
      expanded.value = ["docs"];
      await settled();
      expect(row("Work")).toHaveFocus();
      row("CV.pdf").focus();
      expanded.value = [];
      await settled();
      expect(row("Documents")).toHaveFocus();
    });

    it("goes to the branch when it closes around its loading row", async () => {
      const { expanded } = renderOwned({ expanded: ["photos"] });
      row("Loading…").focus();
      expanded.value = [];
      await settled();
      expect(row("Photos")).toHaveFocus();
    });

    it("goes to the branch when its chevron closes it around the focus", async () => {
      renderOwned({ expanded: ["docs", "work"] });
      row("Plan.md").focus();
      // Safari moves no focus on a press, so the row has to be the one that takes it.
      part("Documents", "toggle").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      await settled();
      expect(row("Documents")).toHaveFocus();
    });

    it("goes to the item now in a top-level one's place, or the last, wherever it was", async () => {
      const items = ["A", "B", "C", "D"].map((label) => ({ id: label, label }));
      const { items: shown } = renderOwned({ items });
      row("B").focus();
      shown.value = items.filter(({ id }) => id !== "B");
      await settled();
      expect(row("C")).toHaveFocus();
      row("D").focus();
      shown.value = items.filter(({ id }) => id === "A" || id === "C");
      await settled();
      expect(row("C")).toHaveFocus();
    });

    it("goes to the item now in a top-level one's place, then the last, then the message", async () => {
      const { items } = renderOwned({ expanded: ["docs"] });
      row("CV.pdf").focus();
      items.value = items.value.slice(1);
      await settled();
      expect(row("Photos")).toHaveFocus();
      row("Readme").focus();
      items.value = items.value.slice(0, 1);
      await settled();
      expect(row("Photos")).toHaveFocus();
      items.value = [];
      await settled();
      expect(row("No items")).toHaveFocus();
      items.value = FILES;
      await settled();
      expect(row("Documents")).toHaveFocus();
    });

    it("stays on an item that moves, or turns from a link into plain text", async () => {
      const { items, change } = renderOwned({ items: [...FILES, { id: "site", label: "Site", href: "#site" }] });
      row("Site").focus();
      await change("site", { disabled: true });
      expect(row("Site").tagName).toBe("DIV");
      expect(row("Site")).toHaveFocus();
      items.value = [...items.value].reverse();
      await settled();
      expect(row("Site")).toHaveFocus();
    });

    it("leaves focus where the app moved it as the item left", async () => {
      const { items } = renderOwned();
      row("Readme").focus();
      items.value = items.value.slice(0, 2);
      nextTick(() => screen.getByRole("button", { name: "Outside" }).focus());
      await settled();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });

    it("takes no focus that was somewhere else", async () => {
      const { items } = renderOwned();
      row("Readme").focus();
      screen.getByRole("button", { name: "Outside" }).focus();
      items.value = items.value.slice(0, 1);
      await settled();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });
  });

  it("tree-view/disabled-reachable: a disabled item takes focus, can't be picked or followed, and still opens", async () => {
    const items = [
      { id: "old", label: "Old", disabled: true, children: [{ id: "a", label: "A" }] },
      { id: "link", label: "Link", href: "#link", disabled: true },
      { id: "kept", label: "Kept", disabled: true },
    ];
    const { onSelected, selected } = renderOwned({ items, selected: ["kept"] });
    row("Old").focus();
    await press(" {Enter}");
    expect(row("Old")).toHaveAttribute("aria-expanded", "true");
    expect(row("Old")).toHaveAttribute("aria-disabled", "true");
    expect(row("Old")).not.toHaveAttribute("aria-selected");
    await press("{ArrowDown}{ArrowDown}");
    expect(row("Link")).toHaveFocus();
    expect(row("Link")).not.toHaveAttribute("href");
    await userEvent.click(part("Link", "label"));
    expect(onSelected).not.toHaveBeenCalled();
    // One the app picked still says so.
    expect(selected.value).toEqual(["kept"]);
    expect(row("Kept")).toHaveAttribute("aria-selected", "true");
  });

  describe("tree-view/branch-loads, tree-view/load-announced", () => {
    it.each([
      ["its items", { children: PHOTOS }, "Cat.jpg", "Photos: 2 loaded"],
      ["that it's empty", { children: [] }, "No items", "Photos: No items"],
      ["that it failed", { failed: true }, "Couldn't load. Try again", "Photos: Couldn't load. Try again"],
    ])("says it's loading, then shows %s, says so, and moves focus from the message", async (_, result, shown, message) => {
      const { change } = renderOwned();
      row("Photos").focus();
      await press("{ArrowRight}{ArrowRight}");
      expect(row("Loading…")).toHaveFocus();
      expect(row("Loading…")).toHaveAttribute("data-status", "loading");
      expect(row("Loading…")).toHaveAttribute("aria-level", "2");
      expect(row("Loading…")).not.toHaveAttribute("aria-selected");

      await change("photos", result);
      expect(row(shown)).toHaveFocus();
      expect(row("Photos")).toHaveAttribute("aria-expanded", "true");
      await waitFor(() => expect(announced()).toBe(message));
    });

    it("says it in the app's own words, whatever is in the name", async () => {
      const { change } = renderOwned({
        items: [{ id: "photos", label: "$& Fotos", lazy: true }],
        expanded: ["photos"],
        labels: { loading: "Lädt…", loaded: "{label}: {count} geladen" },
      });
      expect(row("Lädt…")).toBeInTheDocument();
      await change("photos", { children: PHOTOS });
      await waitFor(() => expect(announced()).toBe("$& Fotos: 2 geladen"));
    });

    it("says nothing about a branch people closed while it loaded", async () => {
      const { change } = renderOwned({ expanded: ["photos"] });
      await userEvent.click(part("Photos", "toggle"));
      await change("photos", { children: PHOTOS });
      await new Promise((resolve) => {
        setTimeout(resolve, 150);
      });
      expect(announced()).toBe("");
      // Opening it later is no news either, since the load ended long ago.
      await userEvent.click(part("Photos", "toggle"));
      expect(row("Cat.jpg")).toBeInTheDocument();
      expect(announced()).toBe("");
    });
  });

  it.each(["{Enter}", " ", "press"])("tree-view/try-again: loads a failed branch again with %s, and keeps focus", async (how) => {
    const { onLoad, change } = renderOwned({ expanded: ["photos"] });
    for (const count of [2, 3]) {
      await change("photos", { failed: true });
      const failed = row("Couldn't load. Try again");
      if (how === "press") {
        await userEvent.click(failed);
      } else {
        failed.focus();
        await press(how);
      }
      expect(onLoad).toHaveBeenCalledTimes(count);
      await change("photos", { failed: false });
      expect(row("Loading…")).toHaveFocus();
      expect(onLoad).toHaveBeenCalledTimes(count);
    }
  });

  describe("tree-view/loads-once", () => {
    it("fires once for a new try, when something else changes before the app clears failed", async () => {
      const { onLoad, change } = renderOwned({ expanded: ["photos"] });
      await change("photos", { failed: true });
      await userEvent.click(row("Couldn't load. Try again"));
      await userEvent.click(part("Documents", "toggle"));
      await settled();
      await change("photos", { failed: false });
      expect(onLoad).toHaveBeenCalledTimes(2);
    });

    it("fires for a branch people open, and not again as they close and open it", async () => {
      const { onLoad, change } = renderOwned();
      row("Photos").focus();
      await press("{ArrowRight}{ArrowLeft}{ArrowRight}");
      expect(onLoad.mock.calls).toEqual([["photos"]]);
      await change("photos", { children: PHOTOS });
      await press("{ArrowLeft}{ArrowRight}");
      expect(onLoad).toHaveBeenCalledTimes(1);
      // Taking the items away is how an app refreshes a branch.
      await change("photos", { children: undefined });
      expect(onLoad).toHaveBeenCalledTimes(2);
    });

    it("fires again for a branch whose load ended while it was closed, once its items are taken away", async () => {
      const { onLoad, change } = renderOwned({ expanded: ["photos"] });
      await userEvent.click(part("Photos", "toggle"));
      await change("photos", { children: PHOTOS });
      await change("photos", { children: undefined });
      expect(onLoad).toHaveBeenCalledTimes(1);
      await userEvent.click(part("Photos", "toggle"));
      await settled();
      expect(onLoad).toHaveBeenCalledTimes(2);
    });

    it("fires for a branch that's open as the page starts, and for one the app opens", async () => {
      const { onLoad, unmount } = renderOwned({ expanded: ["photos"] });
      // The live region is there long before the load ends, or screen readers wouldn't hear it.
      expect(document.querySelector('[role="status"]')).toBeInTheDocument();
      expect(onLoad.mock.calls).toEqual([["photos"]]);
      unmount();

      const opened = renderOwned();
      expect(opened.onLoad).not.toHaveBeenCalled();
      opened.expanded.value = ["docs", "photos"];
      await settled();
      expect(opened.onLoad.mock.calls).toEqual([["photos"]]);
    });

    it("fires for an open branch that arrives as its parent loads, and waits while its parent is closed", async () => {
      const { onLoad, change } = renderOwned({ expanded: ["trip"] });
      await change("photos", { children: [{ id: "trip", label: "Trip", lazy: true }] });
      expect(onLoad).not.toHaveBeenCalled();
      await userEvent.click(part("Photos", "toggle"));
      await settled();
      expect(onLoad.mock.calls).toEqual([["trip"]]);
      // A change somewhere else doesn't end it, however deep it is.
      await userEvent.click(part("Documents", "toggle"));
      await settled();
      expect(onLoad).toHaveBeenCalledTimes(1);
      await change("trip", { children: PHOTOS });
      await waitFor(() => expect(announced()).toBe("Trip: 2 loaded"));
    });
  });

  it("tree-view/empty-tree: shows one row that says it has no items, and it takes focus", async () => {
    renderOwned({ items: [] });
    expect(names()).toEqual(["No items"]);
    await userEvent.tab();
    expect(row("No items")).toHaveFocus();
    await press("{ArrowDown}{ArrowRight}{ArrowLeft}{Enter} *n");
    expect(row("No items")).toHaveFocus();
  });

  describe("tree-view/controllable", () => {
    it("keeps its own state, and starts from what it's given", async () => {
      render(TreeView, { props: { items: FILES, label: "Files" } });
      await userEvent.click(part("Documents", "label"));
      expect(row("Documents")).toHaveAttribute("aria-expanded", "true");
      expect(row("Documents")).toHaveAttribute("aria-selected", "true");
    });

    it("reports each change once, and nothing when a press changes nothing", async () => {
      const { onExpanded, onSelected } = renderOwned();
      await userEvent.click(part("Documents", "label"));
      expect(onExpanded.mock.calls).toEqual([[["docs"]]]);
      expect(onSelected.mock.calls).toEqual([[["docs"]]]);
      await userEvent.click(part("Documents", "label"));
      expect(onSelected).toHaveBeenCalledTimes(1);
    });

    it("reports nothing when a branch holds only disabled items", async () => {
      const items = [{ id: "docs", label: "Documents", children: [{ id: "a", label: "A", disabled: true }] }];
      const { onSelected } = renderOwned({ items, selection: "multiple" });
      await userEvent.click(part("Documents", "check"));
      expect(onSelected).not.toHaveBeenCalled();
    });

    it("follows the app when it keeps what it had", async () => {
      render(TreeView, { props: { items: FILES, label: "Files", expanded: [], "onUpdate:expanded": () => {} } });
      await userEvent.click(part("Documents", "toggle"));
      expect(row("Documents")).toHaveAttribute("aria-expanded", "false");
    });
  });

  it("tree-view/root-attributes: puts attributes, classes and listeners on the root", async () => {
    const onClick = vi.fn((event: MouseEvent) => event.defaultPrevented);
    render(TreeView, {
      props: { items: [{ id: "docs", label: "Documents", href: "#docs", children: [] }], label: "Files" },
      attrs: { id: "files", class: "mine", onClick },
    });
    expect(tree()).toHaveAttribute("id", "files");
    expect(tree()).toHaveClass("tree-view", "mine");
    // A router reads this to leave the chevron alone.
    await userEvent.click(part("Documents", "toggle"));
    await userEvent.click(part("Documents", "label"));
    expect(onClick.mock.results.map(({ value }) => value)).toEqual([true, false]);
  });

  describe("tree-view/dev-warnings", () => {
    it("warns about a missing name, a repeated id and links with several, and only then", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      renderOwned({ expanded: ["docs", "work"] }).unmount();
      expect(warn).not.toHaveBeenCalled();

      render(TreeView, { props: { items: FILES } });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("has no name"), expect.anything());
      renderOwned({ items: [...FILES, { id: "copy", label: "Copy", children: [{ id: "cv", label: "CV.pdf" }] }] });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('the id "cv"'), expect.anything());
      renderOwned({ items: [{ id: "site", label: "Site", href: "#site" }], selection: "multiple" });
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('selection="multiple"'), expect.anything());
      expect(warn).toHaveBeenCalledTimes(3);

      // It reads the items again as they change, since they often come from a server.
      const { items } = renderOwned();
      items.value = [...FILES, { id: "readme", label: "Readme" }];
      await settled();
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('the id "readme"'), expect.anything());
    });
  });

  describe("tree-view/link-item", () => {
    const items = [
      { id: "guide", label: "Guide", href: "#guide", children: [{ id: "start", label: "Start", href: "#start" }] },
      { id: "plain", label: "Plain" },
    ];

    it("is an <a> that says which one is current", () => {
      renderOwned({ items, expanded: ["guide"], selected: ["start"], selection: "none" });
      expect(row("Guide").tagName).toBe("A");
      expect(row("Guide")).toHaveAttribute("href", "#guide");
      expect(row("Guide")).not.toHaveAttribute("aria-current");
      expect(row("Start")).toHaveAttribute("aria-current", "page");
      expect(row("Plain").tagName).toBe("DIV");
    });

    it("opens a linked branch as it's followed, and only the chevron and Left close it", async () => {
      const { selected } = renderOwned({ items });
      row("Guide").focus();
      const followed = vi.fn((event: MouseEvent) => event.defaultPrevented);
      tree().addEventListener("click", followed);
      await press("{Enter}{Enter}");
      expect(followed.mock.results.map(({ value }) => value)).toEqual([false, false]);
      expect(row("Guide")).toHaveAttribute("aria-expanded", "true");
      expect(selected.value).toEqual(["guide"]);
      await userEvent.click(part("Guide", "toggle"));
      expect(followed).toHaveLastReturnedWith(true);
      expect(row("Guide")).toHaveAttribute("aria-expanded", "false");
    });

    it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])("leaves the tree as it was when a press with %s opens a link elsewhere", async (modifier) => {
      const { onExpanded, onSelected } = renderOwned({ items });
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, [modifier]: true });
      part("Guide", "label").dispatchEvent(event);
      await settled();
      expect(event.defaultPrevented).toBe(false);
      expect(onExpanded).not.toHaveBeenCalled();
      expect(onSelected).not.toHaveBeenCalled();
    });

    it("isn't a link in a tree with checkboxes", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      renderOwned({ items, selection: "multiple" });
      expect(row("Guide").tagName).toBe("DIV");
      expect(row("Guide")).not.toHaveAttribute("href");
    });
  });

  it("tree-view/deterministic-dom: renders the same markup each time, on the server and in the browser", async () => {
    const props = { items: FILES, label: "Files", expanded: ["docs", "photos"], selected: ["cv"] };
    const html = await renderToString(createSSRApp({ render: () => h(TreeView, props) }));
    expect(await renderToString(createSSRApp({ render: () => h(TreeView, props) }))).toBe(html);

    const { container } = render(TreeView, { props });
    const plain = (markup: string) => markup.replaceAll(/<!--.*?-->/gs, "");
    expect(plain(container.innerHTML)).toBe(plain(html));
    expect(html).not.toMatch(/ (?:id|style)="/);
  });

  it("tree-view/data-attributes: marks its parts with data-slot, each item with data-key and the size with data-size", () => {
    renderOwned({ expanded: ["docs", "photos"], size: "lg", selection: "multiple" });
    expect(tree()).toHaveAttribute("data-size", "lg");
    expect(row("Work")).toHaveAttribute("data-key", "item:work");
    expect(row("Loading…")).toHaveAttribute("data-key", "status:photos");
    const slots = (name: string) => [...row(name).children].map((element) => element.getAttribute("data-slot"));
    expect(slots("Work")).toEqual(["guide", "toggle", "check", "label"]);
    expect(slots("CV.pdf")).toEqual(["guide", "spacer", "check", "label"]);
    expect(slots("Loading…")).toEqual(["guide", "spacer", "label"]);
    expect(row("CV.pdf")).toHaveAttribute("data-slot", "item");
    expect(row("Loading…")).toHaveAttribute("data-slot", "status");
  });
});
```
:::
::

## Sources

We read all of these on December 23, 2026.

- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for what a `tree` can own, and for setting the level, the position and the set size on a flat list
- [WAI-ARIA Authoring Practices: Tree View](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/), for the keys, for keeping focus apart from selection, and for `aria-selected` or `aria-checked`
- [APG: Navigation Treeview example](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/), for the warning about site navigation, and for a link as a tree item
- [APG issue 2477](https://github.com/w3c/aria-practices/issues/2477), for TalkBack and Android, and for a link and a button in one item
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [SC 2.5.3: Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) and [SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for an item's level, name and state
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the names, the parts and the selected mark
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for large text, small screens and the size of a row
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the keys and the focus
- [Understanding SC 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [SC 2.5.7: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for the chevron's turn, for moving items and for how a load ended
- [Accessible Culture: ARIA tree views and screen readers](https://accessibleculture.org/articles/2013/02/not-so-simple-aria-tree-views-and-screen-readers/), a test from 2013, for what NVDA, JAWS and VoiceOver said
- [GitHub: Making a tree view component accessible](https://blog.github.com/engineering/user-experience/considerations-for-making-a-tree-view-component-accessible/), for names VoiceOver missed, and for focus on the loading row
- [Primer: Tree View guidelines](https://primer.style/product/components/tree-view/guidelines/), for one action per item, and Primer's pull requests [2429](https://github.com/primer/react/pull/2429) and [5168](https://github.com/primer/react/pull/5168), for announced loads and the empty row
- [VS Code's `abstractTree.ts`](https://raw.githubusercontent.com/microsoft/vscode/main/src/vs/base/browser/ui/tree/abstractTree.ts), for a flat list with the level on each item
- [WebKit's `AccessibilityNodeObject.cpp`](https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp), for what Safari takes as a tree
- [React Aria: Tree](https://react-aria.adobe.com/Tree) and [its source](https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/tree/useTree.ts), for a tree built as a grid, and for dragging with a keyboard
- [Adrian Roselli: Be careful using "menu"](https://adrianroselli.com/2023/05/be-careful-using-menu.html) and [Deque University: Navigation](https://dequeuniversity.com/library/aria/navigation), for keeping trees out of site navigation
