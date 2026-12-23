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
