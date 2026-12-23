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
// Hears of every control that goes, whether its row goes too or its cell shows something else.
let removals: MutationObserver | undefined;
onMounted(() => {
  // The live region has to be in the page before the first message.
  prepareAnnouncer();
  resizes = new ResizeObserver(measure);
  for (const el of [region.value, table.value]) {
    if (el) {
      resizes.observe(el);
    }
  }
  removals = new MutationObserver(keepFocus);
  if (table.value) {
    removals.observe(table.value, { childList: true, subtree: true });
  }
});
onBeforeUnmount(() => {
  resizes?.disconnect();
  removals?.disconnect();
});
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
