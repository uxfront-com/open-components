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
