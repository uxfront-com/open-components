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
