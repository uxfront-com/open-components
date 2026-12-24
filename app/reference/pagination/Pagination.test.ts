import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Pagination from "./Pagination.vue";
import PaginationButton from "./PaginationButton.vue";
import PaginationLink from "./PaginationLink.vue";

const HREF = "/orders?page={page}";

const nav = () => document.querySelector("nav")!;
const control = (name: string) => screen.getByRole("button", { name });
const next = () => nav().querySelector<HTMLElement>('[data-kind="next"]')!;
const previous = () => nav().querySelector<HTMLElement>('[data-kind="previous"]')!;
const currentPages = () => [...nav().querySelectorAll("[aria-current]")].map((el) => el.textContent!.trim());
// The row as people see it, without Previous and Next.
const row = () =>
  [...nav().querySelectorAll("li")]
    .slice(1, -1)
    .map((item) => item.textContent!.trim())
    .join(" ");
// jsdom has no layout, but it keeps every message the announcer adds, for 5 seconds.
const said = () => [...document.querySelectorAll('[role="status"] > *')].map((message) => message.textContent);

// The window hears a click last. jsdom can't navigate, so a click on a link is cancelled there.
const stay = (event: MouseEvent) => event.preventDefault();

beforeEach(() => {
  window.addEventListener("click", stay);
  document.querySelector('[role="status"]')?.remove();
});
afterEach(() => {
  window.removeEventListener("click", stay);
  vi.useRealTimers();
});

// A Pagination of links behind a router, which answers after `delay` milliseconds.
function renderRouted(delay = 0, props: Record<string, unknown> = {}) {
  const page = ref(1);
  const visited: Array<string> = [];
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    visited.push(link.getAttribute("href")!);
    // Read now, since the control can point at another page by the time the router answers.
    const target = Number(link.getAttribute("data-page"));
    const go = () => (page.value = target);
    if (delay) {
      setTimeout(go, delay);
    } else {
      go();
    }
  };
  render({ render: () => h(Pagination, { pages: 3, href: HREF, page: page.value, onClick, ...props }) });
  return { page, visited };
}

describe("Pagination", () => {
  it.each([
    [1, "1 2 3 4 5 … 10"],
    [4, "1 2 3 4 5 … 10"],
    [5, "1 … 4 5 6 … 10"],
    [6, "1 … 5 6 7 … 10"],
    [7, "1 … 6 7 8 9 10"],
    [10, "1 … 6 7 8 9 10"],
  ])("pagination/first-and-last: page %d of 10 shows %s", (page, shown) => {
    render(Pagination, { props: { page, pages: 10 } });

    expect(row()).toBe(shown);
    expect(currentPages()).toEqual([String(page)]);
  });

  // Every total up to 14, with every number of siblings up to 3. Each is a test of its own, since
  // one test that renders them all can pass its time limit on a busy machine.
  const rows = [0, 1, 2, 3].flatMap((siblings) =>
    Array.from({ length: 14 }, (_, index) => ({ pages: index + 1, siblings })),
  );
  const everyPage = (pages: number, siblings: number, check: (page: number) => void) => {
    for (let page = 1; page <= pages; page++) {
      const { unmount } = render(Pagination, { props: { page, pages, siblings } });
      check(page);
      unmount();
    }
  };

  it.each(rows)(
    "pagination/steady-row: shows 2 × siblings + 5 entries, or every page when there are fewer ($pages pages, $siblings siblings)",
    ({ pages, siblings }) => {
      everyPage(pages, siblings, (page) => {
        expect(row().split(" "), `page ${page} of ${pages}, ${siblings} siblings`).toHaveLength(
          Math.min(pages, siblings * 2 + 5),
        );
      });
    },
  );

  it.each(rows)(
    "pagination/honest-ellipsis: an ellipsis stands for two pages or more ($pages pages, $siblings siblings)",
    ({ pages, siblings }) => {
      everyPage(pages, siblings, (page) => {
        const shown = row().split(" ");
        shown.forEach((entry, index) => {
          if (entry === "…") {
            const hidden = Number(shown[index + 1]) - Number(shown[index - 1]) - 1;
            expect(hidden, `page ${page} of ${pages}, ${siblings} siblings`).toBeGreaterThanOrEqual(2);
          }
        });
      });
    },
  );

  it("pagination/links-navigate: renders links with an href, and buttons without one", () => {
    const { unmount } = render(Pagination, { props: { page: 2, pages: 3, href: HREF } });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/orders?page=1",
      "/orders?page=1",
      "/orders?page=2",
      "/orders?page=3",
      "/orders?page=3",
    ]);
    unmount();

    render(Pagination, { props: { page: 2, pages: 3 } });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(5);
    // It never submits a form it's in.
    screen.getAllByRole("button").forEach((button) => expect(button).toHaveAttribute("type", "button"));
  });

  it("pagination/links-navigate: a link leaves the page to its address, and lets the click through", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const followed = vi.fn<(prevented: boolean) => void>();
    render(Pagination, {
      props: { pages: 3, href: HREF, "onUpdate:page": onUpdate },
      attrs: { onClick: (event: MouseEvent) => followed(event.defaultPrevented) },
    });

    await user.click(next());
    expect(followed.mock.calls).toEqual([[false]]);
    expect(onUpdate).not.toHaveBeenCalled();
    expect(currentPages()).toEqual(["1"]);
  });

  it.each([
    ["buttons", undefined],
    ["links", HREF],
  ])("pagination/keyboard: Tab reaches the %s in the order they're shown", async (_, href) => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10, href } });

    const reached: Array<string> = [];
    for (let index = 0; index < 8; index++) {
      await user.tab();
      reached.push(document.activeElement!.textContent!.trim());
    }
    expect(reached).toEqual(["Previous", "1", "2", "3", "4", "5", "10", "Next"]);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("pagination/keyboard: Enter and Space change the page", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10 } });

    next().focus();
    await user.keyboard("{Enter}");
    expect(currentPages()).toEqual(["2"]);
    await user.keyboard(" ");
    expect(currentPages()).toEqual(["3"]);
  });

  it("pagination/landmark: is a navigation landmark, named Pagination or what you call it", async () => {
    const { rerender } = render(Pagination, { props: { pages: 3 } });
    expect(screen.getByRole("navigation", { name: "Pagination" }).tagName).toBe("NAV");

    await rerender({ label: "Orders" });
    expect(screen.getByRole("navigation", { name: "Orders" })).toBeInTheDocument();
  });

  it("pagination/list: keeps every control in one list, whose role survives without bullets", () => {
    render(Pagination, { props: { page: 5, pages: 10 } });

    const list = within(nav()).getByRole("list");
    expect(list).toHaveAttribute("role", "list");
    // Seven controls are heard, and the two ellipses aren't.
    expect(within(list).getAllByRole("listitem")).toHaveLength(7);
    within(nav())
      .getAllByRole("button")
      .forEach((button) => expect(button.parentElement!.parentElement).toBe(list));
  });

  it.each([
    ["button", undefined],
    ["link", HREF],
  ] as const)("pagination/page-names: names each %s after its page, with the number people see", (role, href) => {
    render(Pagination, { props: { pages: 3, href } });

    for (const number of ["1", "2", "3"]) {
      expect(screen.getByRole(role, { name: `Page ${number}` })).toHaveTextContent(new RegExp(`^${number}$`));
    }
  });

  it("pagination/visible-words: Previous and Next are named by the words they show", () => {
    render(Pagination, { props: { page: 2, pages: 3 } });

    for (const name of ["Previous", "Next"]) {
      expect(control(name)).toHaveTextContent(new RegExp(`^${name}$`));
      expect(control(name)).not.toHaveAttribute("aria-label");
    }
  });

  it("pagination/decorative-icons: hides the arrows and the ellipses", () => {
    render(Pagination, { props: { page: 5, pages: 10 } });

    const icons = nav().querySelectorAll("svg");
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => expect(icon).toHaveAttribute("aria-hidden", "true"));
    const ellipses = nav().querySelectorAll('[data-slot="ellipsis"]');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((ellipsis) => expect(ellipsis.closest("li")).toHaveAttribute("aria-hidden", "true"));
  });

  it.each([
    ["button", undefined],
    ["link", HREF],
  ])("pagination/aria-current: marks one page, a %s that still works", (_, href) => {
    render(Pagination, { props: { page: 2, pages: 3, href } });

    const marked = nav().querySelectorAll("[aria-current]");
    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveAttribute("aria-current", "page");
    expect(marked[0]).toHaveAccessibleName("Page 2");
    expect(marked[0]).not.toHaveAttribute("aria-disabled");
    expect(marked[0]!.getAttribute("href")).toBe(href ? "/orders?page=2" : null);
  });

  it("pagination/ends-keep-focus: Next and Previous keep their focus at the ends, and do nothing there", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { pages: 3, "onUpdate:page": onUpdate } });

    for (const [end, updates] of [[next(), [2, 3]], [previous(), [2, 1]]] as const) {
      onUpdate.mockClear();
      end.focus();
      await user.keyboard("{Enter}{Enter}");
      expect(end).toHaveFocus();
      expect(end).toHaveAttribute("aria-disabled", "true");
      expect(end).not.toBeDisabled();

      await user.keyboard("{Enter}");
      await user.click(end);
      expect(end).toHaveFocus();
      expect(onUpdate.mock.calls.flat()).toEqual(updates);
    }
  });

  it("pagination/ends-keep-focus: a link at the end has no address, and is still a link that holds focus", async () => {
    const user = userEvent.setup();
    const { visited } = renderRouted();

    const link = next();
    link.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(next()).toBe(link);
    expect(link).toHaveFocus();
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("aria-disabled", "true");

    await user.keyboard("{Enter}");
    await user.click(link);
    expect(visited).toEqual(["/orders?page=2", "/orders?page=3"]);

    // On the way back it's an ordinary link again.
    await user.click(previous());
    expect(link).toHaveAttribute("href", "/orders?page=3");
    expect(link).not.toHaveAttribute("role");
    expect(link).not.toHaveAttribute("tabindex");
  });

  it("pagination/focus-stays: a page that's pressed keeps its focus, wherever the row puts it", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 10 } });

    for (const page of ["5", "6", "7", "10", "6", "5", "4", "1"]) {
      const button = control(`Page ${page}`);
      button.focus();
      await user.keyboard("{Enter}");
      expect(control(`Page ${page}`)).toBe(button);
      expect(button).toHaveFocus();
      expect(currentPages()).toEqual([page]);
    }
  });

  it("pagination/announces-page: says the page once, when someone presses a control", async () => {
    vi.useFakeTimers();
    render(Pagination, { props: { pages: 10 } });

    // Nothing has focus, as in Safari, which doesn't focus a button that's clicked.
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);
    await fireEvent.click(next());
    expect(document.body).toHaveFocus();
    expect(said()).toEqual(["Page 2"]);

    await fireEvent.click(control("Page 5"));
    expect(said()).toEqual(["Page 2", "Page 5"]);
    // The current page is where they already are.
    await fireEvent.click(control("Page 5"));
    expect(said()).toEqual(["Page 2", "Page 5"]);
  });

  it("pagination/announces-page: prepares the live region before a press, by keyboard too", () => {
    render(Pagination, { props: { pages: 10, href: HREF } });
    expect(document.querySelector('[role="status"]')).toBeNull();

    next().focus();
    expect(document.querySelector('[role="status"]')).toBeEmptyDOMElement();
  });

  it("pagination/announces-page: says nothing when the page changes from outside", async () => {
    const { rerender } = render(Pagination, { props: { page: 4, pages: 10 } });
    next().focus();

    await rerender({ page: 1 });
    // A shorter list moves the current page too.
    await rerender({ page: 10 });
    await rerender({ pages: 3 });
    expect(currentPages()).toEqual(["3"]);
    expect(said()).toEqual([]);
  });

  it("pagination/announces-page: forgets a press once the page goes somewhere else", async () => {
    vi.useFakeTimers();
    const { page } = renderRouted(300);
    await fireEvent.focusIn(next());
    vi.advanceTimersByTime(200);

    // Page 2 is asked for, and a filter goes to page 3 before the router answers.
    await fireEvent.click(next());
    page.value = 3;
    await nextTick();
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual([]);
  });

  it.each([0, 300])("pagination/announces-page: works for links behind a router that takes %dms", async (delay) => {
    vi.useFakeTimers();
    renderRouted(delay);
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);

    await fireEvent.click(next());
    vi.advanceTimersByTime(delay);
    await nextTick();
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual(["Page 2"]);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"])(
    "pagination/announces-page: a link pressed with %s opens elsewhere, so it asks for nothing here",
    async (modifier) => {
      const { page } = renderRouted();
      next().focus();
      await fireEvent.click(next(), { [modifier]: true });
      page.value = 2;
      await nextTick();
      expect(said()).toEqual([]);
    },
  );

  it("pagination/announces-page: a button works with a modifier key, and says so", async () => {
    vi.useFakeTimers();
    render(Pagination, { props: { pages: 10 } });
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);

    await fireEvent.click(next(), { ctrlKey: true });
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual(["Page 2"]);
  });

  it("pagination/announces-page: a press on a disabled control asks for nothing", async () => {
    const { rerender } = render(Pagination, { props: { page: 3, pages: 3 } });
    next().focus();
    await fireEvent.click(next());
    await rerender({ page: 4, pages: 5 });
    expect(currentPages()).toEqual(["4"]);
    expect(said()).toEqual([]);
  });

  it("pagination/unknown-total: shows no last page, and Next follows hasNext", async () => {
    const user = userEvent.setup();
    const { rerender } = render(Pagination, { props: { hasNext: true } });

    const rows = [row()];
    for (let page = 2; page <= 6; page++) {
      await user.click(next());
      rows.push(row());
    }
    expect(rows).toEqual(["1", "1 2", "1 2 3", "1 2 3 4", "1 … 4 5", "1 … 5 6"]);

    await rerender({ hasNext: false });
    expect(next()).toHaveAttribute("aria-disabled", "true");
    await user.click(next());
    expect(currentPages()).toEqual(["6"]);

    // With a total, hasNext isn't read.
    await rerender({ hasNext: true, pages: 6 });
    expect(next()).toHaveAttribute("aria-disabled", "true");
  });

  it("pagination/works-without-scripts: the server renders every address", async () => {
    const html = await renderToString(createSSRApp({ render: () => h(Pagination, { page: 2, pages: 3, href: HREF }) }));
    const page = document.createElement("div");
    page.innerHTML = html;

    expect([...page.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
      "/orders?page=1",
      "/orders?page=1",
      "/orders?page=2",
      "/orders?page=3",
      "/orders?page=3",
    ]);
    expect(page.querySelector("[aria-current]")).toHaveTextContent("2");
  });

  it("pagination/translatable: replaces every word it shows or announces", async () => {
    vi.useFakeTimers();
    render(Pagination, {
      props: {
        pages: 3,
        label: "Seitennavigation",
        previousLabel: "Zurück",
        nextLabel: "Weiter",
        pageLabel: "Seite {page}",
        changedLabel: "Seite {page} von {pages}",
      },
    });
    await fireEvent.pointerDown(next());
    vi.advanceTimersByTime(200);
    await fireEvent.click(control("Weiter"));

    expect(screen.getByRole("navigation", { name: "Seitennavigation" })).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label") ?? button.textContent)).toEqual([
      "Zurück",
      "Seite 1",
      "Seite 2",
      "Seite 3",
      "Weiter",
    ]);
    expect(said()).toEqual(["Seite 2 von 3"]);
  });

  it("pagination/translatable: fills in a placeholder everywhere it's used", () => {
    render(Pagination, { props: { pages: 3, pageLabel: "Page {page} ({page} of {pages})" } });
    expect(control("Page 2 (2 of 3)")).toBeInTheDocument();
  });

  it("pagination/translatable: announces nothing with an empty changedLabel", async () => {
    const user = userEvent.setup();
    render(Pagination, { props: { pages: 3, changedLabel: "" } });

    await user.click(next());
    expect(currentPages()).toEqual(["2"]);
    expect(said()).toEqual([]);
  });

  it("pagination/controllable: follows a binding both ways, and works without one", async () => {
    const user = userEvent.setup();
    const page = ref(3);
    render({
      render: () => h(Pagination, { pages: 10, page: page.value, "onUpdate:page": (value: number) => (page.value = value) }),
    });

    expect(currentPages()).toEqual(["3"]);
    await user.click(next());
    expect(page.value).toBe(4);
    page.value = 9;
    await nextTick();
    expect(currentPages()).toEqual(["9"]);
  });

  it("pagination/controllable: stays where it is when the page outside doesn't follow", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 3, pages: 10, "onUpdate:page": onUpdate } });

    await user.click(next());
    expect(onUpdate.mock.calls).toEqual([[4]]);
    expect(currentPages()).toEqual(["3"]);
    expect(said()).toEqual([]);
  });

  it.each([
    { page: 0, pages: 10, siblings: 1, current: "1", shown: "1 2 3 4 5 … 10" },
    { page: -3, pages: 10, siblings: 1, current: "1", shown: "1 2 3 4 5 … 10" },
    { page: 99, pages: 10, siblings: 1, current: "10", shown: "1 … 6 7 8 9 10" },
    { page: 2.7, pages: 3.9, siblings: 1, current: "2", shown: "1 2 3" },
    { page: Number.NaN, pages: 3, siblings: 1, current: "1", shown: "1 2 3" },
    // A list that's still loading, and a total divided by a page size of 0.
    { page: 1, pages: 0, siblings: 1, current: "1", shown: "1" },
    { page: 4, pages: -1, siblings: 1, current: "1", shown: "1" },
    { page: 1, pages: Number.POSITIVE_INFINITY, siblings: 1, current: "1", shown: "1" },
    { page: 5, pages: 10, siblings: -2, current: "5", shown: "1 … 5 … 10" },
    { page: 5, pages: 10, siblings: 1.9, current: "5", shown: "1 … 4 5 6 … 10" },
    { page: 5, pages: 10, siblings: 1000, current: "5", shown: "1 2 3 4 5 6 7 8 9 10" },
  ])("pagination/safe-page: page $page of $pages with $siblings siblings is page $current", ({ current, shown, ...props }) => {
    render(Pagination, { props });

    expect(currentPages()).toEqual([current]);
    expect(row()).toBe(shown);
  });

  it("pagination/safe-page: starts from the page it shows, and Next stops with it", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 99, pages: 10, "onUpdate:page": onUpdate } });

    expect(next()).toHaveAttribute("aria-disabled", "true");
    await user.click(previous());
    expect(onUpdate.mock.calls).toEqual([[9]]);
  });

  it("pagination/root-attributes: puts attributes, a class, listeners and refs on the root", async () => {
    const user = userEvent.setup();
    const pagination = ref<{ $el: HTMLElement }>();
    const onClick = vi.fn();
    render({
      render: () => h(Pagination, { ref: pagination, id: "orders", class: "brand", pages: 3, onClick }),
    });

    expect(nav()).toHaveAttribute("id", "orders");
    expect(nav()).toHaveClass("pagination", "brand");
    expect(pagination.value?.$el).toBe(nav());
    await user.click(next());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  // A browser renders between two listeners of a real click, so changing the page any sooner would
  // disable Next before the click that reaches the last page gets to it.
  it("pagination/root-attributes: leaves the page alone until the click reaches the root", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(Pagination, { props: { page: 2, pages: 3, "onUpdate:page": onUpdate } });
    const updatesBefore: Array<number> = [];
    next().addEventListener("click", () => updatesBefore.push(onUpdate.mock.calls.length));

    await user.click(next());
    expect(updatesBefore).toEqual([0]);
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(3);
  });

  it("pagination/root-attributes: ignores a data-page that isn't one of its controls", async () => {
    const onUpdate = vi.fn();
    render({
      render: () => h("main", { "data-page": "orders" }, h(Pagination, { page: 5, pages: 10, "onUpdate:page": onUpdate })),
    });

    await fireEvent.click(nav().querySelector('[data-slot="ellipsis"]')!);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("pagination/controllable: works with items of your own in the default slot", async () => {
    const user = userEvent.setup();
    render({
      render: () =>
        h(Pagination, { pages: 2, label: "Orders" }, () => [
          h("li", { "data-slot": "item" }, h(PaginationButton, { kind: "page", page: 2, label: "2", ariaLabel: "Page 2" })),
          h("li", { "data-slot": "item" }, h(PaginationLink, { kind: "next", page: 3, label: "More", href: "/more" })),
        ]),
    });

    expect(nav().querySelectorAll("li")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "More" })).toHaveAttribute("href", "/more");
    await user.click(control("Page 2"));
    await vi.waitFor(() => expect(said()).toEqual(["Page 2"]));
  });

  it("pagination/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const options = { props: { page: 5, pages: 10, href: HREF } };
    const first = render(Pagination, options).container.innerHTML;
    const second = render(Pagination, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("pagination/data-attributes: gives each control its kind and its page, and each part its slot", async () => {
    const { rerender } = render(Pagination, { props: { page: 5, pages: 10 } });

    expect([...nav().querySelectorAll("[data-kind]")].map((el) => `${el.getAttribute("data-kind")} ${el.getAttribute("data-page")}`)).toEqual([
      "previous 4",
      "page 1",
      "page 4",
      "page 5",
      "page 6",
      "page 10",
      "next 6",
    ]);
    expect(nav().firstElementChild).toHaveAttribute("data-slot", "list");
    expect(nav().querySelectorAll('li[data-slot="item"]')).toHaveLength(9);
    expect(nav().querySelectorAll('[data-slot="icon"]')).toHaveLength(2);
    expect(nav().querySelectorAll('[data-slot="ellipsis"]')).toHaveLength(2);
    expect(nav().dataset).toMatchObject({ color: "neutral", variant: "ghost", size: "md" });

    await rerender({ color: "dark", variant: "soft", size: "lg" });
    expect(nav().dataset).toMatchObject({ color: "dark", variant: "soft", size: "lg" });
  });
});
