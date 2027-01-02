---
title: Table
description: How to build a table that screen readers can navigate, that scrolls on a phone without the page moving, and that says so when it's sorted, empty or failed.
seo:
  title: "Accessible Table - Guidelines"
  description: "How to build a table that screen readers can navigate, that scrolls on a phone, and that says so when it's sorted, empty or failed."
navigation:
  title: Overview
  category: Data display
---

Tables let people compare things by the same details, like the members of a team, last month's invoices or the parts in stock. They read down a column to find the highest number and along a row to learn about one thing.

The browser has a table already, and most of the trouble comes from what gets built on top. Think of a row that only opens with a mouse, a table that pushes the whole page sideways on a phone, or a "Select all" that deletes rows nobody could see. Screen reader users get a grid of loose text when the headers go missing.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/table/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a table looks, from its sizes and its numbers to what it does with too many columns, its states and the tokens that restyle it.
:::

:::card{to="/docs/components/table/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a table behaves for every person, input and setting, from sorting and selecting to what people hear when it's empty or fails.
:::

:::card{to="/docs/components/table/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Table, with one typed component that takes your columns and rows as data and leaves the order to you.
:::

:::card{to="/docs/components/table/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a table, from its accessibility tree to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Table from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can sort, select and scroll them as you read.

With Astro picked, nothing sorts and no count changes, since Inkline's Astro preview runs no client code. The playground shows React instead.

Inkline's Table has the standard's names for its props and slots, and adds a `color` and a `variant`. The examples keep the defaults, `neutral` and `line`, and the playground has a control for each.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Table with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/table/ax#deterministic).

The Table is one component. You give it `columns` and `rows`, and it renders a native `<table>`. It never changes your data. When people press a header, it tells you the sort they asked for, and you hand back the rows in that order.

::inkline-example{example="table/TablePlayground" title="Table playground" controls :height="420"}
::

| Aspect   | Table |
| -------- | ----- |
| Element  | A `<div>` holding a region that scrolls, with a `<table>` in it |
| Role     | `table`, with rows, column headers, row headers and cells. Never `grid` |
| Name     | `caption`, in a `<caption>` people can see |
| Keyboard | `Tab` to each button, link and checkbox. The arrow keys scroll a table that's cut off |
| States   | Sorted, selected, loading, empty and failed |
| Parts    | The region, the caption, the headers and their sort buttons, the checkboxes, the rows and the cells |
| Pattern  | The APG's [table](https://www.w3.org/WAI/ARIA/apg/patterns/table/), with buttons as in its [sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) |
| WCAG 2.2 | 1.3.1, 1.4.10, 2.1.1, 2.4.3, 2.4.11, 4.1.2 and 4.1.3, among others |

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A table meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it. Its checkboxes meet the [Checkbox's rules](/docs/components/checkbox#checklist) too, since each one is a Checkbox.

The scope says who meets a rule. **Component** rules are met by the Table, so they're the ones to check when you build or review one. **Usage** rules are met by the screens that use it, like sorting every row across every page. Check those when you review a screen.

**Both** rules need the two to work together, like the name: the Table puts it in a `<caption>`, as long as you give it one.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and the rules that rest on it name their success criteria. A few come from the **APG** and **WAI-ARIA**. The rest are our own **Open Components** rules, like keeping rows as rows on a small screen.

A rule that asks for more than its criterion says **beyond** in its basis. `table/region-named` is one. WCAG doesn't ask for a name on a region that only scrolls, and we want people to know what they've landed on.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/table/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/table/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/table/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/table/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: the native elements, the region that scrolls, the messages and where focus goes when a row leaves.

It renders the [Checkbox](/docs/components/checkbox#reference-implementation)'s reference implementation and announces through the Button's `announce.ts`. Copy those too, along with the [Button](/docs/components/button#reference-implementation)'s `tokens.css`.

The tests are in `Table.test.ts`. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Table.vue]
<script lang="ts">
export interface TableRow {
  /** Tells the row from every other one, on this page and the next, and is what `selected` holds. */
  id: string;
}

export interface TableColumn {
  /** The field of a row the column shows, and the column's own key. */
  key: string;
  /** The header's text, which also names its sort button. */
  label: string;
  /** `end` for numbers people compare, which moves the header along with them. */
  align?: "start" | "end";
  /** Puts a sort button in the header. The table asks for the sort, and your app does it. */
  sortable?: boolean;
  /** Hides the header's text from sight, and keeps it for screen readers. */
  hiddenLabel?: boolean;
}

export interface TableSort {
  /** The sorted column's key. */
  key: string;
  direction: "ascending" | "descending";
}

export interface TableProps<Row extends TableRow> {
  /** The `<table>`'s id. The caption's is made from it, so the markup is the same on the server. */
  id: string;
  /** Names the table, in a `<caption>` people see. */
  caption: string;
  /** The columns, in order. The first one names each row. */
  columns: Array<TableColumn>;
  /** The rows, in order. The table shows them and never sorts, filters or changes them. */
  rows: Array<Row>;
  size?: "sm" | "md" | "lg";
  /** Tints every other row. */
  striped?: boolean;
  /** Puts a checkbox in every row, and one in the header for all the rows shown. */
  selectable?: boolean;
  /** Keeps the headers in view as the rows scroll under them, inside the table's own height. */
  stickyHeader?: boolean;
  /** Keeps the first column in view as the others scroll under it. */
  stickyColumn?: boolean;
  /** The rows are on their way. The ones there stay until then. */
  loading?: boolean;
  /** What went wrong, in words people can act on. */
  error?: string;
  /** Each row's checkbox, where `{label}` is the row's first cell. */
  selectLabel?: string;
  selectAllLabel?: string;
  /** What screen readers announce after a sort, where `{label}` is the column's label. */
  ascendingLabel?: string;
  descendingLabel?: string;
  emptyLabel?: string;
  loadingLabel?: string;
  /** What screen readers announce once the rows are there, where `{count}` is how many. */
  loadedLabel?: string;
}
</script>

<script setup lang="ts" generic="Row extends TableRow">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import Checkbox from "../checkbox/Checkbox.vue";

const {
  id,
  caption,
  columns,
  rows,
  size = "md",
  striped = false,
  selectable = false,
  stickyHeader = false,
  stickyColumn = false,
  loading = false,
  error = "",
  selectLabel = "Select {label}",
  selectAllLabel = "Select all rows",
  ascendingLabel = "Sorted by {label}, ascending",
  descendingLabel = "Sorted by {label}, descending",
  emptyLabel = "Nothing to show",
  loadingLabel = "Loading",
  loadedLabel = "{count} rows",
} = defineProps<TableProps<Row>>();

/** The sort the rows are in, which `v-model:sort` binds. A press on a header asks for another. */
const sort = defineModel<TableSort | undefined>("sort");
/** The ids of the rows selected, on every page, which `v-model:selected` binds. */
const selected = defineModel<Array<string>>("selected", { default: () => [] });

defineSlots<{
  /** A cell's content, when it's more than its value as text. */
  cell?: (props: { row: Row; column: TableColumn; value: string }) => unknown;
  /** A header's content, in place of its label. In a sortable column, it goes in the button. */
  header?: (props: { column: TableColumn }) => unknown;
  /** What the table shows with no rows, in place of `emptyLabel`. */
  empty?: () => unknown;
  /** What it shows after a failure, in place of the message, like the message and "Try again". */
  errorContent?: (props: { message: string }) => unknown;
}>();

const root = useTemplateRef<HTMLElement>("root");
const region = useTemplateRef<HTMLElement>("region");
const table = useTemplateRef<HTMLTableElement>("table");
const head = useTemplateRef<HTMLElement>("head");

// A function as the replacement, since a value with "$&" in it means something else in a string.
const fill = (text: string, name: string, value: string) => text.replaceAll(`{${name}}`, () => value);

// A field that's missing is an empty cell, and not the word "undefined".
function cellText(row: Row, key = ""): string {
  const value = row[key as keyof Row];
  return value === null || value === undefined ? "" : String(value);
}

// Sorting. The table only asks. `aria-sort` shows what `sort` says, so an app that keeps the old
// one shows no change.

function onSort(key: string) {
  const direction = sort.value?.key === key && sort.value.direction === "ascending" ? "descending" : "ascending";
  sort.value = { key, direction };
}
const ariaSort = (column: TableColumn) => (sort.value?.key === column.key ? sort.value.direction : undefined);

const sortMessage = computed(() => {
  const column = columns.find((candidate) => candidate.key === sort.value?.key);
  if (!column) {
    return "";
  }
  return fill(sort.value?.direction === "ascending" ? ascendingLabel : descendingLabel, "label", column.label);
});

// Selecting. The header's box is about the rows shown, and ids from other pages stay as they are.

const every = computed(() => rows.length > 0 && rows.every((row) => selected.value.includes(row.id)));
const some = computed(() => !every.value && rows.some((row) => selected.value.includes(row.id)));

function onSelect(rowId: string, checked: boolean) {
  const others = selected.value.filter((other) => other !== rowId);
  selected.value = checked ? [...others, rowId] : others;
}
function onSelectAll(checked: boolean) {
  const shown = rows.map((row) => row.id);
  const others = selected.value.filter((other) => !shown.includes(other));
  selected.value = checked ? [...others, ...shown] : others;
}

// What the message row shows, if there's one. Loading only takes a row when there are no others.
const state = computed(() => {
  if (loading) {
    return rows.length ? undefined : "loading";
  }
  if (error) {
    return "error";
  }
  return rows.length ? undefined : "empty";
});
const span = computed(() => columns.length + (selectable ? 1 : 0));

// The region is a tab stop only while it scrolls. It starts as one, since the server can't
// measure it, and a wide table has to scroll from the keyboard before this script runs.
const scrolls = ref(true);

function measure() {
  const el = region.value;
  if (!el) {
    return;
  }
  // A pixel of rounding isn't worth a tab stop. While the region has focus it stays one, since
  // taking its tabindex away would drop people at the top of the page.
  scrolls.value =
    el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || document.activeElement === el;
  // The browser scrolls a focused control clear of this much, so none ends up behind a sticky
  // header or name. The CSS has a guess for before this runs, and a header can wrap.
  const name = head.value?.querySelector<HTMLElement>('[data-slot="column"]');
  el.style.scrollPaddingBlockStart = stickyHeader && head.value ? `${head.value.offsetHeight}px` : "";
  el.style.scrollPaddingInlineStart = stickyColumn && name ? `${name.offsetWidth}px` : "";
}

let resizes: ResizeObserver | undefined;
onMounted(() => {
  // The live region has to be in the page before the first message.
  prepareAnnouncer();
  resizes = new ResizeObserver(measure);
  for (const el of [region.value, table.value]) {
    if (el) {
      resizes.observe(el);
    }
  }
  if (table.value) {
    // Hears of every control that goes, whether its row goes too or its cell shows something else.
    new MutationObserver(keepFocus).observe(table.value, { childList: true, subtree: true });
  }
});
onBeforeUnmount(() => resizes?.disconnect());
watch(() => [stickyHeader, stickyColumn], measure, { flush: "post" });

// The control people are on, until they leave it.
let held: HTMLElement | undefined;

function onFocusin(event: FocusEvent) {
  held = event.target as HTMLElement;
}
// A control loses focus when it's removed too, so this looks once the page has settled.
function onFocusout() {
  queueMicrotask(() => {
    if (held?.isConnected && document.activeElement !== held) {
      held = undefined;
    }
    measure();
  });
}

// When the control people were on has gone, like "Try again" or a deleted row's
// button, focus would drop to the top of the page. The table takes it, and says its name.
function keepFocus() {
  const el = table.value;
  if (!el || !held || held.isConnected) {
    return;
  }
  held = undefined;
  // An app that has already moved focus somewhere better keeps it there.
  if (document.activeElement && document.activeElement !== document.body) {
    return;
  }
  el.setAttribute("tabindex", "-1");
  el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
  el.focus();
}

// Each change says one polite message, or nothing. While it loads, a sort waits for its rows. A
// failure is said each time loading ends in one, even when a retry fails with the same words.
let sorted = "";
watch(
  () => ({ sort: sortMessage.value, loading, error, count: rows.length, ids: rows.map((row) => row.id) }),
  (to, from) => {
    if (to.sort !== from.sort) {
      sorted = to.sort;
    }
    if (to.loading) {
      if (!from.loading) {
        announce(loadingLabel);
      }
      return;
    }
    const failed = to.error && (from.loading || to.error !== from.error);
    // Rows came or went, or the table is back from loading or from a failure.
    const settled = !to.error && (from.loading || !!from.error || !to.count !== !from.count);
    let message = sorted;
    if (failed) {
      message = to.error;
    } else if (settled) {
      message = to.count ? sorted || fill(loadedLabel, "count", String(to.count)) : emptyLabel;
    }
    // After a failure, a sort still waits for its rows.
    if (!failed) {
      sorted = "";
    }
    if (message) {
      announce(message);
    }
  },
  { flush: "post" },
);

if (import.meta.env.DEV) {
  const problems = () => {
    const found: Array<string> = [];
    if (!caption.trim()) {
      found.push("[Table] has no caption, so screen readers can't say what it holds: give it one.");
    }
    for (const column of columns) {
      if (!column.label.trim()) {
        found.push(`[Table] has no label for the column "${column.key}": give it one, and hiddenLabel to hide it from sight.`);
      }
    }
    const keys = new Set<string>();
    for (const { key } of columns) {
      if (keys.has(key)) {
        found.push(`[Table] has two columns with the key "${key}": give each its own.`);
      }
      keys.add(key);
    }
    const ids = new Set<string>();
    for (const row of rows) {
      if (ids.has(row.id)) {
        found.push(`[Table] has two rows with the id "${row.id}", so selecting one selects both: give each its own.`);
      }
      ids.add(row.id);
    }
    return found.join("\n");
  };
  onMounted(() => watch(problems, (text) => text && console.warn(text, root.value), { immediate: true }));
}
</script>

<template>
  <div
    ref="root"
    class="table"
    :data-size="size"
    :data-striped="striped ? '' : undefined"
    :data-sticky-header="stickyHeader ? '' : undefined"
    :data-sticky-column="stickyColumn ? '' : undefined"
    :data-loading="loading ? '' : undefined"
  >
    <!-- The table scrolls in here, so the page never does. -->
    <div
      ref="region"
      data-slot="scroll"
      :role="scrolls ? 'region' : undefined"
      :aria-labelledby="scrolls ? `${id}-caption` : undefined"
      :tabindex="scrolls ? 0 : undefined"
      @focusin="onFocusin"
      @focusout="onFocusout"
    >
      <table :id="id" ref="table" data-slot="table">
        <caption data-slot="caption"><span :id="`${id}-caption`">{{ caption }}</span></caption>
        <thead ref="head" data-slot="head">
          <tr>
            <!-- A <td>, since a <th> with no text is a header that says nothing. -->
            <td v-if="selectable" data-slot="check">
              <Checkbox
                :size="size"
                :aria-label="selectAllLabel"
                :checked="every"
                :indeterminate="some"
                @update:checked="onSelectAll"
              />
            </td>
            <th
              v-for="column in columns"
              :key="column.key"
              data-slot="column"
              scope="col"
              :data-align="column.align"
              :aria-sort="ariaSort(column)"
            >
              <button v-if="column.sortable" type="button" data-slot="sort" @click="onSort(column.key)">
                <span data-slot="label" :data-hidden="column.hiddenLabel ? '' : undefined">
                  <slot name="header" :column="column">{{ column.label }}</slot>
                </span>
                <svg data-slot="arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path data-mark="up" d="M4.5 6.5 8 3l3.5 3.5" />
                  <path data-mark="down" d="M4.5 9.5 8 13l3.5-3.5" />
                </svg>
              </button>
              <template v-else>
                <span data-slot="label" :data-hidden="column.hiddenLabel ? '' : undefined">
                  <slot name="header" :column="column">{{ column.label }}</slot>
                </span>
                <!-- A column that's sorted without a button, like on the server, shows its direction too. -->
                <svg v-if="ariaSort(column)" data-slot="arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path data-mark="up" d="M4.5 6.5 8 3l3.5 3.5" />
                  <path data-mark="down" d="M4.5 9.5 8 13l3.5-3.5" />
                </svg>
              </template>
            </th>
          </tr>
        </thead>
        <tbody data-slot="body">
          <tr v-if="state" data-slot="message" :data-state="state">
            <td :colspan="span">
              <div data-slot="content">
                <template v-if="state === 'loading'">{{ loadingLabel }}</template>
                <slot v-else-if="state === 'error'" name="errorContent" :message="error">{{ error }}</slot>
                <slot v-else name="empty">{{ emptyLabel }}</slot>
              </div>
            </td>
          </tr>
          <!-- Keyed by id, so a row keeps its elements, and what people typed in them, when the order changes. -->
          <tr
            v-for="row in rows"
            :key="row.id"
            data-slot="row"
            :data-selected="selectable && selected.includes(row.id) ? '' : undefined"
          >
            <td v-if="selectable" data-slot="check">
              <Checkbox
                :size="size"
                :aria-label="fill(selectLabel, 'label', cellText(row, columns[0]?.key))"
                :checked="selected.includes(row.id)"
                @update:checked="(checked) => onSelect(row.id, checked)"
              />
            </td>
            <template v-for="(column, index) in columns" :key="column.key">
              <!-- The first column names the row, so screen readers say it as people move down another. -->
              <th v-if="index === 0" data-slot="name" scope="row" :data-align="column.align">
                <slot name="cell" :row="row" :column="column" :value="cellText(row, column.key)">{{ cellText(row, column.key) }}</slot>
              </th>
              <td v-else data-slot="cell" :data-align="column.align">
                <slot name="cell" :row="row" :column="column" :value="cellText(row, column.key)">{{ cellText(row, column.key) }}</slot>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The table's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .table {
    /* What's behind the table. Sticky cells need it, or the rows would show through them. */
    --table--background: Canvas;
    --table--border-color: color-mix(in srgb, currentColor 20%, transparent);
    --table--font-size: 0.875rem;
    --table--cell--padding-block: 0.625rem;
    --table--cell--padding-inline: 0.75rem;
    /* Text wraps at this width, and no cell is wider than a phone's screen (WCAG 1.4.10). */
    --table--cell--max-width: min(20rem, 75vw);
    --table--row--stripe--background: color-mix(in srgb, currentColor 4%, transparent);
    --table--row--hover--background: color-mix(in srgb, currentColor 7%, transparent);
    --table--row--selected--background: color-mix(in srgb, var(--color--primary) 12%, transparent);
    --table--message--color: color-mix(in srgb, var(--color--neutral-text) 75%, transparent);
    /* The shortest a sort button gets, whatever the size (WCAG 2.5.8). */
    --table--sort--min-height: 1.5rem;
    --table--arrow--size: 1rem;
    --table--shadow--color: color-mix(in srgb, currentColor 28%, transparent);
    /* The table's own height, which a sticky header needs, since it sticks inside it. */
    --table--max-height: none;

    /* One column that can be narrower than the table in it. In a flex or grid parent, the table's
       full width would otherwise make the page scroll sideways. */
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    /* Tailwind CSS has a `table` utility, which turns this root into a table box. These two keep it
       as narrow as its parent then too, and a class that hides the root still works. */
    width: 100%;
    table-layout: fixed;
    color: var(--color--neutral-text);
    font-size: var(--table--font-size);
    line-height: 1.5;
  }

  /* Sizes */
  .table[data-size="sm"] {
    --table--font-size: 0.8125rem;
    --table--cell--padding-block: 0.25rem;
    --table--cell--padding-inline: 0.5rem;
  }
  .table[data-size="lg"] {
    --table--font-size: 1rem;
    --table--cell--padding-block: 0.875rem;
    --table--cell--padding-inline: 1rem;
  }

  .table[data-sticky-header] {
    --table--max-height: 80vh;
  }

  /* The region. A shadow shows on the side there's more to see: two shadows stay at its edges, and
     two covers move with the table, over each shadow once people reach that end. */
  .table > [data-slot="scroll"] {
    position: relative;
    overflow: auto;
    max-height: var(--table--max-height);
    background:
      linear-gradient(to right, var(--table--background) 40%, transparent) left / 2rem 100% no-repeat local,
      linear-gradient(to left, var(--table--background) 40%, transparent) right / 2rem 100% no-repeat local,
      linear-gradient(to right, var(--table--shadow--color), transparent) left / 0.75rem 100% no-repeat scroll,
      linear-gradient(to left, var(--table--shadow--color), transparent) right / 0.75rem 100% no-repeat scroll,
      var(--table--background);
  }
  /* A guess at what the header and the names cover, until the script measures them. */
  .table[data-sticky-header] > [data-slot="scroll"] {
    scroll-padding-block-start: calc(1.5em + 2 * var(--table--cell--padding-block) + 1px);
  }
  .table[data-sticky-column] > [data-slot="scroll"] {
    scroll-padding-inline-start: var(--table--cell--max-width);
  }
  /* The table takes focus when the control people were on has gone. Its own ring would be cut off
     by the region, so the region draws it. */
  .table > [data-slot="scroll"]:focus-visible,
  .table > [data-slot="scroll"]:has(> [data-slot="table"]:focus-visible) {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* No `display` on the table's own elements, which can cost them their roles. */
  .table [data-slot="table"] {
    width: 100%;
    margin: 0;
    border: 0;
    /* Collapsed borders don't move with a sticky cell. */
    border-collapse: separate;
    border-spacing: 0;
    font-size: inherit;
    outline: none;
  }
  .table [data-slot="caption"] {
    padding: 0 var(--table--cell--padding-inline) var(--table--cell--padding-block);
    color: inherit;
    font-weight: 600;
    text-align: start;
  }
  /* The caption and a message stay in view as a wide table scrolls, and wrap on a narrow screen. */
  .table [data-slot="caption"] > span,
  .table [data-slot="content"] {
    position: sticky;
    inset-inline-start: var(--table--cell--padding-inline);
    display: inline-block;
    max-width: min(40rem, 75vw);
  }

  .table :where([data-slot="head"], [data-slot="body"]) > :where(tr) > * {
    box-sizing: border-box;
    padding: var(--table--cell--padding-block) var(--table--cell--padding-inline);
    border: 0;
    border-block-end: 1px solid var(--table--border-color);
    text-align: start;
    vertical-align: top;
  }
  .table :is([data-slot="column"], [data-slot="name"], [data-slot="cell"]) {
    max-width: var(--table--cell--max-width);
    /* A word that's too long breaks, and only then. */
    overflow-wrap: break-word;
  }
  .table [data-slot="body"] > tr:last-child > * {
    border-block-end: 0;
  }
  .table :is([data-slot="column"], [data-slot="name"]) {
    font-weight: 600;
  }
  .table [data-slot="name"] {
    font-weight: 500;
  }
  .table :is([data-slot="column"], [data-slot="name"], [data-slot="cell"])[data-align="end"] {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }

  /* The checkbox, as tall as a line of text, so the row's first lines share one. */
  .table [data-slot="check"] {
    width: 1px;
    padding-inline-end: 0;
    line-height: 0;
  }

  /* Headers. The button fills its cell, so all of it can be pressed. */
  .table [data-slot="column"] {
    /* A label that's hidden from sight stays in its header. */
    position: relative;
    vertical-align: bottom;
  }
  .table [data-slot="column"]:has(> [data-slot="sort"]) {
    padding: 0;
  }
  .table [data-slot="sort"] {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    width: 100%;
    min-height: var(--table--sort--min-height);
    margin: 0;
    padding: var(--table--cell--padding-block) var(--table--cell--padding-inline);
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: inherit;
    cursor: pointer;
  }
  .table [data-slot="sort"]:focus-visible {
    /* Inside its edge, since the region would cut off a ring outside it. */
    outline: 2px solid var(--color--focus);
    outline-offset: -2px;
  }
  .table [data-slot="label"] {
    min-width: 0;
  }
  /* Hidden from sight, but not with display: none, which would take it from screen readers too. */
  .table [data-slot="label"][data-hidden] {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* The arrow goes before a label that's aligned to the end, so the label lines up with the numbers. */
  .table [data-align="end"] > [data-slot="sort"] {
    flex-direction: row-reverse;
  }
  .table [data-slot="arrow"] {
    flex-shrink: 0;
    vertical-align: middle;
    width: var(--table--arrow--size);
    height: var(--table--arrow--size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* Both ways, quieter, on a column that isn't sorted. One way, in the text color, on the one that is. */
  .table [data-slot="column"]:not([aria-sort]) [data-mark] {
    stroke-opacity: 0.6;
  }
  .table [aria-sort="ascending"] [data-mark="down"],
  .table [aria-sort="descending"] [data-mark="up"] {
    display: none;
  }

  /* Rows. The tints are see-through, so the shadow at the region's edge still shows. */
  .table [data-slot="row"] {
    /* A link in the cell that names the row can stretch over all of it. */
    position: relative;
    background-color: var(--table--row--background, transparent);
  }
  .table[data-striped] [data-slot="row"]:nth-child(even) {
    --table--row--background: var(--table--row--stripe--background);
  }
  @media (hover: hover) {
    .table [data-slot="row"]:hover {
      --table--row--background: var(--table--row--hover--background);
    }
  }
  .table [data-slot="row"][data-selected] {
    --table--row--background: var(--table--row--selected--background);
  }
  .table [data-slot="message"] {
    color: var(--table--message--color);
  }
  .table [data-slot="message"][data-state="error"] {
    color: var(--color--error-text);
  }

  /* Sticky cells. The row's tint is drawn again, over the background that hides what's under them. */
  .table[data-sticky-header] [data-slot="head"] > tr > * {
    position: sticky;
    inset-block-start: 0;
    z-index: 2;
    background-color: var(--table--background);
  }
  .table[data-sticky-column] :is([data-slot="name"], [data-slot="column"]:nth-child(1 of [data-slot="column"])) {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    border-inline-end: 1px solid var(--table--border-color);
    background-color: var(--table--background);
    background-image: linear-gradient(var(--table--row--background, transparent), var(--table--row--background, transparent));
  }
  .table[data-sticky-column][data-sticky-header] [data-slot="column"]:nth-child(1 of [data-slot="column"]) {
    z-index: 3;
  }
  /* On a short screen, or at a high zoom, a header that sticks would leave little room for rows.
     The region drops its limit here, and not through the token, since a class of yours that sets
     the token would win, and leave the rows in a box with no headers. */
  @media (max-height: 30rem) {
    .table[data-sticky-header] > [data-slot="scroll"] {
      max-height: none;
    }
    .table[data-sticky-header] [data-slot="head"] > tr > * {
      inset-block-start: auto;
    }
  }

  /* On touch screens, a sort button and a checkbox are at least 44px tall. */
  @media (any-pointer: coarse) {
    .table {
      --table--sort--min-height: 2.75rem;
    }
    .table [data-slot="check"] > :deep(.checkbox) {
      --checkbox--hit-area--size: 2.75rem;
    }
    .table [data-slot="check"] {
      padding-block: 0;
    }
  }

  @media (prefers-contrast: more) {
    .table {
      --table--border-color: currentColor;
      --table--message--color: var(--color--neutral-text);
    }
    .table [data-slot="column"]:not([aria-sort]) [data-mark] {
      stroke-opacity: 1;
    }
  }

  /* Forced colors drop the tints. The checked box still says which rows are selected. */
  @media (forced-colors: active) {
    .table {
      --table--border-color: CanvasText;
      --table--message--color: CanvasText;
    }
    .table [data-slot="arrow"] {
      stroke: ButtonText;
    }
    .table [data-slot="sort"]:focus-visible,
    .table > [data-slot="scroll"]:focus-visible,
    .table > [data-slot="scroll"]:has(> [data-slot="table"]:focus-visible) {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Table.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, reactive } from "vue";
import Table from "./Table.vue";
import type { TableColumn, TableProps, TableSort } from "./Table.vue";

interface Person {
  id: string;
  name: string;
  role: string;
  amount: number;
}

const PEOPLE: Array<Person> = [
  { id: "ada", name: "Ada Lovelace", role: "Owner", amount: 1200 },
  { id: "grace", name: "Grace Hopper", role: "Admin", amount: 80 },
  { id: "alan", name: "Alan Turing", role: "Member", amount: 950 },
];
const COLUMNS: Array<TableColumn> = [
  { key: "name", label: "Name", sortable: true },
  { key: "role", label: "Role" },
  { key: "amount", label: "Amount", align: "end", sortable: true },
];
const NEW_REGION_DELAY = 100;

// jsdom has no layout, so the tests give the region its sizes, and a ResizeObserver to hear of them.
let sizes = { scrollWidth: 0, clientWidth: 0, scrollHeight: 0, clientHeight: 0 };
let observers: Array<() => void> = [];
function resize(next: Partial<typeof sizes>) {
  sizes = { ...sizes, ...next };
  observers.forEach((measure) => measure());
  return nextTick();
}

beforeEach(() => {
  sizes = { scrollWidth: 0, clientWidth: 0, scrollHeight: 0, clientHeight: 0 };
  observers = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private measure: () => void) {
        observers.push(measure);
      }
      observe() {}
      disconnect() {
        observers = observers.filter((measure) => measure !== this.measure);
      }
    },
  );
  for (const name of Object.keys(sizes) as Array<keyof typeof sizes>) {
    vi.spyOn(Element.prototype, name, "get").mockImplementation(() => sizes[name]);
  }
  // The live region is shared by the whole page, so it would outlive each test, with what it said.
  document.querySelector('[role="status"]')?.remove();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const region = () => document.querySelector<HTMLElement>('[data-slot="scroll"]')!;
const root = () => document.querySelector<HTMLElement>(".table")!;
const names = () => [...document.querySelectorAll('[data-slot="name"]')].map((cell) => cell.textContent);
/** Every message so far, in order. A message for a new live region waits a moment. */
async function said() {
  await new Promise((done) => {
    setTimeout(done, NEW_REGION_DELAY + 20);
  });
  return [...document.querySelector('[role="status"]')!.childNodes].map((node) => node.textContent);
}

type Props = Partial<TableProps<Person>> & { sort?: TableSort; selected?: Array<string> };

// A page that owns the table's data, as an app would, and changes it as the test says.
function renderPage(initial: Props = {}, slots: Record<string, (props: never) => unknown> = {}, onSort?: (page: Props) => void) {
  const page = reactive<Props>({ id: "team", caption: "Team", columns: COLUMNS, rows: PEOPLE, sort: undefined, selected: [], ...initial });
  const onUpdateSort = vi.fn((sort: TableSort | undefined) => {
    page.sort = sort;
    onSort?.(page);
  });
  const onUpdateSelected = vi.fn((selected: Array<string>) => {
    page.selected = selected;
  });
  const Page = defineComponent({
    setup: () => () => [
      h(
        Table as never,
        { ...page, "onUpdate:sort": onUpdateSort, "onUpdate:selected": onUpdateSelected } as never,
        slots as never,
      ),
      h("button", { type: "button" }, "After"),
    ],
  });
  return { ...render(Page), page, onUpdateSort, onUpdateSelected };
}

/** The app's sort, as the DX page shows it. */
function sortPeople(page: Props) {
  const { key, direction } = page.sort!;
  const step = direction === "ascending" ? 1 : -1;
  page.rows = [...page.rows!].sort((a, b) =>
    key === "amount" ? (a.amount - b.amount) * step : a.name.localeCompare(b.name, "en") * step,
  );
}

describe("Table", () => {
  describe("its markup", () => {
    it("is a native table, with its rows and cells and no grid (table/native-table)", () => {
      renderPage({ selectable: true });

      const table = screen.getByRole("table", { name: "Team" });
      expect(table.tagName).toBe("TABLE");
      expect([...table.children].map((part) => part.tagName)).toEqual(["CAPTION", "THEAD", "TBODY"]);
      expect(within(table).getAllByRole("row")).toHaveLength(4);
      expect(within(table).getAllByRole("columnheader")).toHaveLength(3);
      expect(within(table).getAllByRole("rowheader")).toHaveLength(3);
      // Three rows with a checkbox and two more cells, and the cell above the checkboxes.
      expect(within(table).getAllByRole("cell")).toHaveLength(10);
      expect(table.querySelector("[role]")).toBeNull();
      expect(table).not.toHaveAttribute("role");
    });

    it("is named by its caption (table/named)", () => {
      renderPage();

      const caption = document.querySelector("caption")!;
      expect(caption).toHaveTextContent("Team");
      expect(screen.getByRole("table", { name: "Team" }).firstElementChild).toBe(caption);
    });

    it("gives every column a header with text, hidden from sight or not (table/column-headers)", () => {
      renderPage({ columns: [...COLUMNS, { key: "actions", label: "Actions", hiddenLabel: true }] });

      const headers = screen.getAllByRole("columnheader");
      expect(headers.map((header) => header.textContent)).toEqual(["Name", "Role", "Amount", "Actions"]);
      expect(headers.every((header) => header.getAttribute("scope") === "col")).toBe(true);
      expect(headers[3]!.querySelector('[data-slot="label"]')).toHaveAttribute("data-hidden");
      expect(headers[0]!.querySelector('[data-slot="label"]')).not.toHaveAttribute("data-hidden");
    });

    it("names each row by its first column (table/row-headers)", () => {
      renderPage({ selectable: true });

      const headers = screen.getAllByRole("rowheader");
      expect(headers.map((header) => header.textContent)).toEqual(["Ada Lovelace", "Grace Hopper", "Alan Turing"]);
      expect(headers.every((header) => header.getAttribute("scope") === "row")).toBe(true);
    });

    it("puts the checkbox for all the rows in a plain cell (table/no-empty-header)", () => {
      renderPage({ selectable: true });

      const cell = screen.getByRole("checkbox", { name: "Select all rows" }).closest("tr > *")!;
      expect(cell.tagName).toBe("TD");
      expect(document.querySelectorAll("th:empty")).toHaveLength(0);
    });

    it("renders the same markup for the same props, with ids made from its own (table/deterministic-dom)", () => {
      const first = renderPage({ selectable: true, sort: { key: "name", direction: "ascending" } });
      const html = first.html();
      first.unmount();
      const second = renderPage({ selectable: true, sort: { key: "name", direction: "ascending" } });

      expect(second.html()).toBe(html);
      expect([...document.querySelectorAll("[id]")].map((element) => element.id)).toEqual(["team", "team-caption"]);
    });

    it("marks its parts and its state with data attributes (table/data-attributes)", async () => {
      const { page } = renderPage({ selectable: true, selected: ["ada"], size: "sm", striped: true, stickyHeader: true, stickyColumn: true });

      const slots = new Set([...root().querySelectorAll<HTMLElement>("[data-slot]")].map((part) => part.dataset.slot));
      for (const slot of ["scroll", "table", "caption", "head", "check", "column", "sort", "label", "arrow", "body", "row", "name", "cell"]) {
        expect(slots).toContain(slot);
      }
      expect(root().dataset).toMatchObject({ size: "sm", striped: "", stickyHeader: "", stickyColumn: "" });
      expect(root()).not.toHaveAttribute("data-loading");
      expect([...document.querySelectorAll('[data-slot="row"]')].map((row) => row.hasAttribute("data-selected"))).toEqual([true, false, false]);
      const amount = screen.getByRole("columnheader", { name: "Amount" });
      expect(amount).toHaveAttribute("data-align", "end");
      expect(document.querySelectorAll('[data-slot="cell"][data-align="end"]')).toHaveLength(3);

      page.rows = [];
      await nextTick();
      const message = () => document.querySelector<HTMLElement>('[data-slot="message"]')?.dataset.state;
      expect(message()).toBe("empty");
      page.error = "Couldn't load the team.";
      await nextTick();
      expect(message()).toBe("error");
      page.loading = true;
      await nextTick();
      expect(message()).toBe("loading");
      expect(root()).toHaveAttribute("data-loading", "");
    });

    it("aligns the first column's values with their header", () => {
      renderPage({ columns: [{ key: "amount", label: "Amount", align: "end" }, { key: "name", label: "Name" }] });
      expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("data-align", "end");
      expect(screen.getByRole("rowheader", { name: "1200" })).toHaveAttribute("data-align", "end");
    });

    it("gives every checkbox the table's size", async () => {
      const { page } = renderPage({ selectable: true, size: "sm" });
      const boxes = () => [...document.querySelectorAll<HTMLElement>(".checkbox")].map((box) => box.dataset.size);
      expect(boxes()).toEqual(["sm", "sm", "sm", "sm"]);
      page.size = "lg";
      await nextTick();
      expect(boxes()).toEqual(["lg", "lg", "lg", "lg"]);
    });

    it("marks every checkbox's cell, and what a message row holds (table/data-attributes)", () => {
      const { page } = renderPage({ selectable: true });
      const cells = screen.getAllByRole("checkbox").map((box) => box.closest("td")?.dataset.slot);
      expect(cells).toEqual(["check", "check", "check", "check"]);
      page.rows = [];
      return nextTick(() => {
        expect(document.querySelector('[data-slot="message"] [data-slot="content"]')).toHaveTextContent("Nothing to show");
      });
    });

    it("draws both arrows in a hidden picture, on a sort button and on a column sorted without one", () => {
      renderPage({ sort: { key: "role", direction: "ascending" } });
      const arrows = [...document.querySelectorAll('[data-slot="arrow"]')];
      // The two sortable columns, and Role, which is sorted and has no button.
      expect(arrows).toHaveLength(3);
      for (const arrow of arrows) {
        expect(arrow).toHaveAttribute("aria-hidden", "true");
        expect([...arrow.querySelectorAll("path")].map((path) => path.dataset.mark)).toEqual(["up", "down"]);
      }
    });

    it("shows a missing value as an empty cell, and spans every column with its message", () => {
      const rows = [{ id: "mary", name: "Mary Jackson", role: undefined, amount: null }];
      render(Table as never, { props: { id: "team", caption: "Team", columns: COLUMNS, rows, error: "No.", selectable: true } as never });

      expect(screen.getAllByRole("cell").slice(-2).map((cell) => cell.textContent)).toEqual(["", ""]);
      expect(document.querySelector('[data-slot="message"] > td')).toHaveAttribute("colspan", "4");
    });

    it("renders with no columns yet", () => {
      renderPage({ columns: [], rows: [] });
      expect(screen.getByRole("table", { name: "Team" })).toBeInTheDocument();
    });
  });

  describe("sorting", () => {
    it("has a button in each sortable header, named by the header's text (table/sort-button)", async () => {
      const user = userEvent.setup();
      const { onUpdateSort } = renderPage();

      expect(screen.getAllByRole("button").map((button) => button.textContent!.trim())).toEqual(["Name", "Amount", "After"]);
      const button = within(screen.getByRole("columnheader", { name: "Name" })).getByRole("button", { name: "Name" });
      expect(button).toHaveAttribute("type", "button");
      button.focus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(onUpdateSort).toHaveBeenCalledTimes(2);
    });

    it("keeps a sort button's name when its label is hidden from sight", () => {
      renderPage({ columns: [{ key: "name", label: "Name", sortable: true, hiddenLabel: true }] });
      expect(screen.getByRole("button", { name: "Name" })).toBeInTheDocument();
      expect(document.querySelector('[data-slot="sort"] [data-slot="label"]')).toHaveAttribute("data-hidden", "");
    });

    it("asks for ascending first, then for the other direction, and for ascending on another column (table/sort-order)", async () => {
      const user = userEvent.setup();
      const { onUpdateSort } = renderPage();

      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("button", { name: "Amount" }));
      expect(onUpdateSort.mock.calls.map(([sort]) => sort)).toEqual([
        { key: "name", direction: "ascending" },
        { key: "name", direction: "descending" },
        { key: "name", direction: "ascending" },
        { key: "amount", direction: "ascending" },
      ]);
    });

    it("has aria-sort on the sorted header alone, and follows what the app says (table/aria-sort)", async () => {
      const { page } = renderPage();
      const sorts = () => screen.getAllByRole("columnheader").map((header) => header.getAttribute("aria-sort"));

      expect(sorts()).toEqual([null, null, null]);
      page.sort = { key: "amount", direction: "descending" };
      await nextTick();
      expect(sorts()).toEqual([null, null, "descending"]);
      // A column with no button, sorted on the server, says so and shows its arrow too.
      page.sort = { key: "role", direction: "ascending" };
      await nextTick();
      expect(sorts()).toEqual([null, "ascending", null]);
      expect(screen.getByRole("columnheader", { name: "Role" }).querySelector('[data-slot="arrow"]')).not.toBeNull();
    });

    it("shows no change when the app keeps the old sort", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({}, {}, (kept) => {
        kept.sort = undefined;
      });

      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(page.sort).toBeUndefined();
      expect(document.querySelector("[aria-sort]")).toBeNull();
      expect(await said()).toEqual([]);
    });

    it("keeps focus on the button after the rows move (table/sort-keeps-focus)", async () => {
      const user = userEvent.setup();
      renderPage({}, {}, sortPeople);

      const button = screen.getByRole("button", { name: "Name" });
      await user.click(button);
      expect(names()).toEqual(["Ada Lovelace", "Alan Turing", "Grace Hopper"]);
      expect(button).toHaveFocus();
    });

    it("announces a sort, politely (table/sort-announced)", async () => {
      const user = userEvent.setup();
      renderPage({}, {}, sortPeople);

      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(await said()).toEqual(["Sorted by Name, ascending", "Sorted by Name, descending"]);
      expect(document.querySelector('[role="status"]')).toBeInTheDocument();
    });

    it("waits for the rows before it announces a sort that loads (table/sort-announced)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({}, {}, (loading) => {
        loading.loading = true;
      });

      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(await said()).toEqual(["Loading"]);
      sortPeople(page);
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual(["Loading", "Sorted by Name, ascending"]);
    });

    it("still announces a sort whose rows only come after a failure (table/sort-announced)", async () => {
      const { page } = renderPage({ loading: true });
      page.sort = { key: "name", direction: "ascending" };
      await nextTick();
      page.loading = false;
      page.error = "Couldn't load the team.";
      await nextTick();
      page.loading = true;
      page.error = undefined;
      await nextTick();
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual(["Couldn't load the team.", "Loading", "Sorted by Name, ascending"]);
    });

    it("never sorts, filters or changes the rows (table/leaves-data)", async () => {
      const user = userEvent.setup();
      const rows = PEOPLE.map((person) => Object.freeze({ ...person }));
      Object.freeze(rows);
      renderPage({ rows, selectable: true });

      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
      expect(names()).toEqual(["Ada Lovelace", "Grace Hopper", "Alan Turing"]);
    });

    it("keeps each row's elements when the order changes (table/stable-rows)", async () => {
      const { page } = renderPage({ selectable: true });
      const row = screen.getByRole("row", { name: /Alan Turing/ });
      const box = within(row).getByRole("checkbox");

      page.sort = { key: "name", direction: "descending" };
      sortPeople(page);
      await nextTick();
      expect(names()).toEqual(["Grace Hopper", "Alan Turing", "Ada Lovelace"]);
      expect(screen.getByRole("row", { name: /Alan Turing/ })).toBe(row);
      expect(within(row).getByRole("checkbox")).toBe(box);
    });
  });

  describe("selecting", () => {
    it("names each checkbox by its row (table/select-named)", () => {
      renderPage({ selectable: true });
      expect(screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-label"))).toEqual([
        "Select all rows",
        "Select Ada Lovelace",
        "Select Grace Hopper",
        "Select Alan Turing",
      ]);
    });

    it("puts a name in a label as it is, whatever is in it", () => {
      renderPage({ selectable: true, rows: [{ ...PEOPLE[0]!, name: "$& and {label}" }] });
      expect(screen.getByRole("checkbox", { name: "Select $& and {label}" })).toBeInTheDocument();
    });

    it("selects the rows shown from the header, and is mixed when only some are (table/select-all-shown)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({ selectable: true });
      const all = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all rows" });
      expect(all).not.toBeChecked();
      expect(all.indeterminate).toBe(false);

      await user.click(screen.getByRole("checkbox", { name: "Select Grace Hopper" }));
      expect(all.indeterminate).toBe(true);
      await user.click(all);
      expect(page.selected).toEqual(["ada", "grace", "alan"]);
      expect(all).toBeChecked();
      expect(all.indeterminate).toBe(false);
      await user.click(all);
      expect(page.selected).toEqual([]);
      expect(all).not.toBeChecked();
    });

    it("keeps the rows selected on other pages (table/selection-kept)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({ selectable: true, selected: ["elsewhere"] });
      const all = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all rows" });
      // A selection on another page says nothing about this one.
      expect(all).not.toBeChecked();
      expect(all.indeterminate).toBe(false);

      await user.click(all);
      expect(page.selected).toEqual(["elsewhere", "ada", "grace", "alan"]);
      await user.click(all);
      expect(page.selected).toEqual(["elsewhere"]);
      await user.click(screen.getByRole("checkbox", { name: "Select Ada Lovelace" }));

      page.rows = [{ id: "elsewhere", name: "Mary Jackson", role: "Member", amount: 10 }];
      await nextTick();
      expect(screen.getByRole("checkbox", { name: "Select Mary Jackson" })).toBeChecked();
      expect(page.selected).toEqual(["elsewhere", "ada"]);
    });

    it("leaves the header's box unchecked with no rows", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({ selectable: true, rows: [], selected: ["elsewhere"] });
      const all = screen.getByRole("checkbox", { name: "Select all rows" });
      await user.click(all);
      expect(all).not.toBeChecked();
      expect(page.selected).toEqual(["elsewhere"]);
    });

    it("says what's selected through the checkbox alone (table/no-aria-selected)", () => {
      renderPage({ selectable: true, selected: ["ada"] });
      expect(document.querySelector("[aria-selected]")).toBeNull();
      expect(screen.getByRole("checkbox", { name: "Select Ada Lovelace" })).toBeChecked();
    });
  });

  describe("scrolling", () => {
    it("is a tab stop only while it scrolls (table/no-extra-stop)", async () => {
      renderPage();
      // Before it's measured, as the server writes it, so a wide table scrolls without a script.
      expect(region()).toHaveAttribute("tabindex", "0");

      await resize({ scrollWidth: 300, clientWidth: 300, scrollHeight: 200, clientHeight: 200 });
      expect(region()).not.toHaveAttribute("tabindex");
      await resize({ scrollWidth: 600 });
      expect(region()).toHaveAttribute("tabindex", "0");
      await resize({ scrollWidth: 300, scrollHeight: 900 });
      expect(region()).toHaveAttribute("tabindex", "0");
    });

    it("stays a tab stop while people are on it, and stops being one once they leave", async () => {
      const user = userEvent.setup();
      renderPage({ columns: [{ key: "name", label: "Name" }] });
      await resize({ scrollWidth: 600, clientWidth: 300 });
      region().focus();
      await resize({ scrollWidth: 300 });
      expect(region()).toHaveFocus();
      expect(region()).toHaveAttribute("tabindex", "0");

      await user.tab();
      await nextTick();
      expect(region()).not.toHaveAttribute("tabindex");
    });

    it("has a role and the caption's name while it scrolls, and neither once it fits (table/region-named)", async () => {
      renderPage();
      await resize({ scrollWidth: 600, clientWidth: 300 });
      expect(screen.getByRole("region", { name: "Team" })).toBe(region());

      await resize({ scrollWidth: 300 });
      expect(screen.queryByRole("region")).toBeNull();
      expect(region()).not.toHaveAttribute("aria-labelledby");
    });

    it("tells the browser how much the sticky header and names cover", async () => {
      vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(48);
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(160);
      const { page } = renderPage({ stickyHeader: true, stickyColumn: true });
      await resize({});
      expect(region().style.scrollPaddingBlockStart).toBe("48px");
      expect(region().style.scrollPaddingInlineStart).toBe("160px");

      page.stickyHeader = false;
      page.stickyColumn = false;
      await nextTick();
      expect(region().style.scrollPaddingBlockStart).toBe("");
      expect(region().style.scrollPaddingInlineStart).toBe("");
    });

    it("stops each control in reading order, and no cell (table/tab-order)", async () => {
      const user = userEvent.setup();
      renderPage(
        { selectable: true, rows: PEOPLE.slice(0, 2) },
        { cell: ({ row, column, value }: { row: Person; column: TableColumn; value: string }) => (column.key === "role" ? h("button", { type: "button" }, `Edit ${row.name}`) : value) },
      );
      await resize({ scrollWidth: 300, clientWidth: 300 });

      const stops: Array<string> = [];
      for (let index = 0; index < 8; index++) {
        await user.tab();
        const active = document.activeElement!;
        stops.push(active.getAttribute("aria-label") ?? active.textContent!.trim());
      }
      expect(stops).toEqual([
        "Select all rows",
        "Name",
        "Amount",
        "Select Ada Lovelace",
        "Edit Ada Lovelace",
        "Select Grace Hopper",
        "Edit Grace Hopper",
        "After",
      ]);
      expect(document.querySelectorAll("td[tabindex], th[tabindex], tr[tabindex]")).toHaveLength(0);
    });
  });

  describe("loading, empty and failed", () => {
    it("shows and announces that it's loading, and says when the rows are there (table/loading)", async () => {
      const { page } = renderPage({ rows: [] });
      page.loading = true;
      await nextTick();
      expect(document.querySelector('[data-state="loading"]')).toHaveTextContent("Loading");
      expect(screen.getAllByRole("columnheader")).toHaveLength(3);

      page.rows = PEOPLE;
      page.loading = false;
      await nextTick();
      expect(document.querySelector('[data-slot="message"]')).toBeNull();
      expect(await said()).toEqual(["Loading", "3 rows"]);
    });

    it("keeps the rows while new ones load, and when that fails (table/keeps-rows)", async () => {
      const { page } = renderPage({ loading: true });
      expect(names()).toHaveLength(3);
      expect(document.querySelector('[data-slot="message"]')).toBeNull();

      page.loading = false;
      page.error = "Couldn't load the team.";
      await nextTick();
      expect(names()).toHaveLength(3);
      // The failure comes first, right under the headers.
      expect(document.querySelector("tbody")!.firstElementChild).toHaveTextContent("Couldn't load the team.");
    });

    it("says that a filter left no rows, with no loading, and that they're back (table/empty)", async () => {
      const { page } = renderPage();
      page.rows = [];
      await nextTick();
      expect(document.querySelector('[data-state="empty"]')).toHaveTextContent("Nothing to show");
      expect(screen.getAllByRole("columnheader")).toHaveLength(3);
      expect(await said()).toEqual(["Nothing to show"]);

      page.rows = PEOPLE.slice(0, 2);
      await nextTick();
      expect(await said()).toEqual(["Nothing to show", "2 rows"]);
    });

    it("says that loading found nothing (table/empty)", async () => {
      const { page } = renderPage({ rows: [], loading: true });
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual(["Nothing to show"]);
    });

    it("says a failure again when a retry fails with the same words (table/error)", async () => {
      const { page } = renderPage({ rows: [], error: "Couldn't load the team." });
      expect(document.querySelector('[data-state="error"]')).toHaveTextContent("Couldn't load the team.");

      page.loading = true;
      await nextTick();
      expect(document.querySelector('[data-state="loading"]')).toHaveTextContent("Loading");
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual(["Loading", "Couldn't load the team."]);
    });

    it("says a failure with no loading, and another one after it (table/error)", async () => {
      const { page } = renderPage();
      page.error = "Couldn't save.";
      await nextTick();
      page.error = "You're offline.";
      await nextTick();
      expect(await said()).toEqual(["Couldn't save.", "You're offline."]);
    });

    it("says a failure from while it loads once loading ends (table/error)", async () => {
      const { page } = renderPage({ loading: true });
      page.error = "Couldn't load the team.";
      await nextTick();
      expect(await said()).toEqual([]);
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual(["Couldn't load the team."]);
    });

    it("says what's there once a failure goes, with no loading", async () => {
      const { page } = renderPage({ error: "Couldn't save." });
      page.error = undefined;
      await nextTick();
      expect(await said()).toEqual(["3 rows"]);

      page.error = "Couldn't save.";
      page.rows = [];
      await nextTick();
      page.error = undefined;
      await nextTick();
      expect(await said()).toEqual(["3 rows", "Couldn't save.", "Nothing to show"]);
    });

    it("says nothing when some rows give way to others, or as it mounts", async () => {
      const { page } = renderPage();
      page.rows = PEOPLE.slice(1);
      await nextTick();
      expect(await said()).toEqual([]);
    });

    it("never says it's busy, which could hide the rows (table/no-aria-busy)", () => {
      renderPage({ loading: true });
      expect(document.querySelector("[aria-busy]")).toBeNull();
    });
  });

  describe("focus", () => {
    const editable = {
      cell: ({ row, column, value }: { row: Person; column: TableColumn; value: string }) =>
        column.key === "role" ? h("button", { type: "button" }, `Delete ${row.name}`) : value,
    };

    it("moves to the table when the control people were on goes with its row (table/focus-after-removal)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({}, editable);
      screen.getByRole("button", { name: "Delete Ada Lovelace" }).focus();
      page.rows = PEOPLE.slice(1);
      await nextTick();

      const table = screen.getByRole("table", { name: "Team" });
      expect(table).toHaveFocus();
      await user.tab();
      expect(table).not.toHaveAttribute("tabindex");
    });

    it("moves to the table when Try again goes (table/focus-after-removal)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage(
        { rows: [], error: "Couldn't load the team." },
        {
          errorContent: ({ message }: { message: string }) => [
            message,
            h("button", { type: "button", onClick: () => (page.loading = true) }, "Try again"),
          ],
        },
      );
      await user.click(screen.getByRole("button", { name: "Try again" }));
      expect(screen.getByRole("table", { name: "Team" })).toHaveFocus();
    });

    it("moves to the table when a control goes and its row stays (table/focus-after-removal)", async () => {
      const approved = reactive({ ada: false });
      renderPage(
        {},
        {
          cell: ({ row, column, value }: { row: Person; column: TableColumn; value: string }) =>
            column.key === "role" && row.id === "ada" && !approved.ada ? h("button", { type: "button" }, "Approve") : value,
        },
      );
      screen.getByRole("button", { name: "Approve" }).focus();
      approved.ada = true;
      await nextTick();
      expect(screen.getByRole("table", { name: "Team" })).toHaveFocus();
    });

    it("stays where the app moved it, or where people went (table/focus-after-removal)", async () => {
      const { page } = renderPage({}, editable);
      const after = screen.getByRole("button", { name: "After" });

      screen.getByRole("button", { name: "Delete Ada Lovelace" }).focus();
      page.rows = PEOPLE.slice(1);
      after.focus();
      await nextTick();
      expect(after).toHaveFocus();

      screen.getByRole("button", { name: "Delete Grace Hopper" }).focus();
      after.focus();
      after.blur();
      await nextTick();
      page.rows = PEOPLE.slice(2);
      await nextTick();
      expect(document.body).toHaveFocus();
    });
  });

  describe("its API", () => {
    it("works with sort and selected bound, reporting each change once (table/controllable)", async () => {
      const user = userEvent.setup();
      const { onUpdateSort, onUpdateSelected } = renderPage({ selectable: true });

      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("checkbox", { name: "Select Ada Lovelace" }));
      await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
      expect(onUpdateSort).toHaveBeenCalledTimes(1);
      expect(onUpdateSelected.mock.calls).toEqual([[["ada"]], [["ada", "grace", "alan"]]]);
    });

    it("works with neither bound (table/controllable)", async () => {
      const user = userEvent.setup();
      render(Table as never, { props: { id: "team", caption: "Team", columns: COLUMNS, rows: PEOPLE, selectable: true } as never });

      await user.click(screen.getByRole("button", { name: "Name" }));
      expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
      await user.click(screen.getByRole("checkbox", { name: "Select Ada Lovelace" }));
      expect(screen.getByRole("checkbox", { name: "Select Ada Lovelace" })).toBeChecked();
    });

    it("takes custom content in any cell, any header and its messages (table/custom-cells)", async () => {
      const cell = vi.fn(({ row, column, value }: { row: Person; column: TableColumn; value: string }) =>
        h(column.key === "name" ? "a" : "i", column.key === "name" ? { href: `/people/${row.id}` } : {}, value),
      );
      const { page } = renderPage(
        { rows: PEOPLE.slice(0, 1) },
        {
          cell,
          header: ({ column }: { column: TableColumn }) => h("b", column.label.toUpperCase()),
          empty: () => "No one yet.",
          errorContent: ({ message }: { message: string }) => h("strong", message),
        },
      );

      expect(within(screen.getByRole("rowheader")).getByRole("link", { name: "Ada Lovelace" })).toHaveAttribute("href", "/people/ada");
      expect(cell).toHaveBeenCalledWith({ row: PEOPLE[0], column: COLUMNS[2], value: "1200" });
      expect(screen.getByRole("button", { name: "NAME" })).toBeInTheDocument();
      expect(screen.getByRole("columnheader", { name: "ROLE" })).toBeInTheDocument();

      page.rows = [];
      await nextTick();
      expect(screen.getByText("No one yet.")).toBeInTheDocument();
      page.error = "Failed";
      await nextTick();
      expect(screen.getByText("Failed", { selector: "td strong" })).toBeInTheDocument();
    });

    it("says every text in another language (table/translatable)", async () => {
      const user = userEvent.setup();
      const { page } = renderPage({
        selectable: true,
        selectLabel: "{label} auswählen",
        selectAllLabel: "Alle auswählen",
        ascendingLabel: "Nach {label} aufsteigend sortiert",
        descendingLabel: "Nach {label} absteigend sortiert",
        emptyLabel: "Keine Einträge",
        loadingLabel: "Wird geladen",
        loadedLabel: "{count} Zeilen",
      });

      expect(screen.getByRole("checkbox", { name: "Alle auswählen" })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Ada Lovelace auswählen" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Name" }));
      await user.click(screen.getByRole("button", { name: "Name" }));
      page.rows = [];
      await nextTick();
      expect(screen.getByText("Keine Einträge", { selector: "td *" })).toBeInTheDocument();
      page.loading = true;
      await nextTick();
      page.rows = PEOPLE;
      page.loading = false;
      await nextTick();
      expect(await said()).toEqual([
        "Nach Name aufsteigend sortiert",
        "Nach Name absteigend sortiert",
        "Keine Einträge",
        "Wird geladen",
        "3 Zeilen",
      ]);
    });

    it("puts attributes, classes and listeners on the root (table/root-attributes)", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      renderPage({ class: "roomy", "data-testid": "team", dir: "rtl", onClick } as Props);

      expect(screen.getByTestId("team")).toBe(root());
      expect(root()).toHaveClass("table", "roomy");
      expect(root()).toHaveAttribute("dir", "rtl");
      await user.click(screen.getByText("Ada Lovelace"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("table")).toHaveAttribute("id", "team");
    });

    it("warns in development about an empty caption or label and a repeated id or key, and only then (table/dev-warnings)", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      renderPage().unmount();
      expect(warn).not.toHaveBeenCalled();

      const { page } = renderPage({ caption: " ", columns: [...COLUMNS, { key: "role", label: "" }], rows: [] });
      const messages = () => warn.mock.calls.map(([text]) => String(text)).join("\n");
      expect(messages()).toContain("[Table] has no caption");
      expect(messages()).toContain('[Table] has no label for the column "role"');
      expect(messages()).toContain('[Table] has two columns with the key "role"');
      // Rows often come later.
      page.rows = [PEOPLE[0]!, PEOPLE[0]!];
      await nextTick();
      expect(messages()).toContain('[Table] has two rows with the id "ada"');
    });

    it("stops measuring once it's gone", () => {
      const { unmount } = renderPage();
      expect(observers).toHaveLength(1);
      unmount();
      expect(observers).toHaveLength(0);
    });
  });
});

// Checked by vue-tsc, and not by running it: a row needs an id (table/typed).
// @ts-expect-error A row without an id can't be selected, or kept apart from the others.
export type RowWithoutId = TableProps<{ name: string }>;
```
:::
::

## Sources

- [HTML Standard: Tabular data](https://html.spec.whatwg.org/multipage/tables.html), for the table's elements, and the `<tbody>` the parser adds when it's missing
- [WAI-ARIA 1.2: aria-sort](https://www.w3.org/TR/wai-aria-1.2/#aria-sort), for one sorted header at a time, [aria-selected](https://www.w3.org/TR/wai-aria-1.2/#aria-selected), for the widgets it belongs to, and [aria-busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy), for content that assistive technologies may wait to read
- [WAI-ARIA Authoring Practices Guide: Table pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/), for controls that are each a tab stop, [Sortable Table Example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/), for a button in the header, [Grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), for the pattern we chose not to use, and [Checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/), for the mixed state
- [W3C Tables Tutorial](https://www.w3.org/WAI/tutorials/tables/), for what a table is for, its [Caption & Summary](https://www.w3.org/WAI/tutorials/tables/caption-summary/) page, for the name, and its [Tips and Tricks](https://www.w3.org/WAI/tutorials/tables/tips/) page, for numbers aligned to the end
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), for headers that belong to their cells in the markup, with its techniques [H39](https://www.w3.org/WAI/WCAG22/Techniques/html/H39), for the caption, and [H63](https://www.w3.org/WAI/WCAG22/Techniques/html/H63), for `scope`, and its failure [F91](https://www.w3.org/WAI/WCAG22/Techniques/failures/F91), for missing headers
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for a sort and a selection that show in a shape
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [SC 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the text on every tint, and for the arrow, the checkboxes and the focus ring
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [SC 1.4.12: Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), for cells that grow with their text
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for a table that can scroll sideways, and the text in each cell that still wraps
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), for scrolling and sorting without a mouse
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), for focus that isn't lost with a row
- [Understanding SC 2.4.6: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), for buttons that name their row
- [Understanding SC 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the focus ring
- [Understanding SC 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), for controls behind a sticky header, with its failure [F110](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110) and its techniques [C43](https://www.w3.org/WAI/WCAG22/Techniques/css/C43), for `scroll-padding`, and [C34](https://www.w3.org/WAI/WCAG22/Techniques/css/C34), for a header that stops sticking
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for sort buttons and checkboxes people can hit
- [Understanding SC 4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for checkboxes named by their row
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), for a sort, a count and each state said out loud
- [Adrian Roselli: ARIA Grid As an Anti-Pattern](https://adrianroselli.com/2020/07/aria-grid-as-an-anti-pattern.html), for keeping a table a table, [Don't Turn a Table into an ARIA Grid Just for a Clickable Row](https://adrianroselli.com/2023/11/dont-turn-a-table-into-an-aria-grid-just-for-a-clickable-row.html), for rows with no click handler, [Sortable Table Columns](https://adrianroselli.com/2021/04/sortable-table-columns.html), for the screen readers that stay silent after a sort, [Under-Engineered Responsive Tables](https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html), for scrolling over stacking, [Fixed Table Headers](https://adrianroselli.com/2020/01/fixed-table-headers.html), for sticky headers, and [Uniquely Labeling Fields in a Table](https://adrianroselli.com/2019/05/uniquely-labeling-fields-in-a-table.html), for row headers in the first column
- [Adrian Roselli: It's Mid-2022 and Browsers (Mostly Safari) Still Break Accessibility via Display Properties](https://adrianroselli.com/2022/07/its-mid-2022-and-browsers-mostly-safari-still-break-accessibility-via-display-properties.html), for tables that lost their roles to CSS
- [Chrome: Keyboard focusable scrollers](https://developer.chrome.com/blog/keyboard-focusable-scrollers) and [axe: scrollable-region-focusable](https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable), for regions the keyboard can scroll
- [MOJ Design Patterns: Multi select](https://design-patterns.service.justice.gov.uk/components/multi-select/), for checkboxes named by their row, and [Sortable table](https://design-patterns.service.justice.gov.uk/components/sortable-table/), for two directions and no third
- [EUI: Table selection](https://eui.elastic.co/docs/patterns/tables/table-selection/), for selecting a page first and every page as a choice of its own, and [Agriculture Design System: Selectable table with batch actions](https://design-system.agriculture.gov.au/patterns/selectable-table-with-batch-actions), for the mixed box
- [GOV.UK Design System: Table](https://design-system.service.gov.uk/components/table/), for row headers, and [Primer: Data table](https://primer.style/product/components/data-table/), for an actions column whose header is hidden from sight
- [Adobe Research: Web Table Formatting Affects Readability on Mobile Devices](https://research.adobe.com/publication/web-table-formatting-affects-readability-on-mobile-devices), for tighter rows and headers that stay in view, [A List Apart: Zebra Striping: More Data for the Case](https://alistapart.com/article/zebrastripingmoredataforthecase/), for what stripes do and don't help with, and [Nielsen Norman Group: Data Tables](https://www.nngroup.com/articles/data-tables/), for frozen headers and a frozen first column
- [MDN: font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric), for figures of equal width
