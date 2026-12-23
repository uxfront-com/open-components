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
