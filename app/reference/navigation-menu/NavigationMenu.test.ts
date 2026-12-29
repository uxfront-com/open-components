import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import NavigationMenu from "./NavigationMenu.vue";
import type { NavigationMenuItem, NavigationMenuLink, NavigationMenuProps } from "./NavigationMenu.vue";

// jsdom has no Popover API, so these stand in for the parts the Navigation Menu relies on:
// showing and hiding with `toggle`, one popover open at a time unless one holds the other,
// giving focus back to whatever had it, a `popovertarget` button toggling its popover, and
// the browser closing one on Escape. The checklist checks the rest in a browser.
const shown = new Map<HTMLElement, Element | null>();
const isShown = (el: Element) => shown.has(el as HTMLElement);

function fire(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}
function show(el: HTMLElement) {
  if (isShown(el)) {
    return;
  }
  for (const other of shown.keys()) {
    if (!other.contains(el)) {
      other.hidePopover();
    }
  }
  shown.set(el, document.activeElement);
  el.toggleAttribute("data-shown", true);
  fire(el, "open");
}
function hide(el: HTMLElement) {
  if (!isShown(el)) {
    return;
  }
  for (const other of shown.keys()) {
    if (other !== el && el.contains(other)) {
      other.hidePopover();
    }
  }
  const before = shown.get(el);
  shown.delete(el);
  if (el.contains(document.activeElement)) {
    (before as HTMLElement | null)?.focus();
  }
  el.toggleAttribute("data-shown", false);
  fire(el, "closed");
}

// The parts of the stylesheet that decide what shows, since jsdom has no layout to fold the
// list by, and doesn't know `:popover-open`.
const layout = document.createElement("style");
const WIDE = `
  [data-slot="toggle"] { display: none; }
  [data-slot="list"] { display: flex; }
`;
const SHARED = `
  [popover][data-shown] { display: flex; }
  [data-slot="list"][data-shown] [aria-expanded="true"] + [data-slot="panel"] { display: flex; }
`;
const wide = () => (layout.textContent = WIDE + SHARED);
const small = () => (layout.textContent = SHARED);

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    show(this);
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    hide(this);
  };
  const matches = Element.prototype.matches;
  Object.defineProperty(Element.prototype, "matches", {
    configurable: true,
    writable: true,
    value(this: Element, selector: string) {
      return selector === ":popover-open" ? isShown(this) : matches.call(this, selector);
    },
  });
  // On the window, after everything else, so it only sees what nobody canceled.
  window.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("[popovertarget]");
    const target = button && document.getElementById(button.getAttribute("popovertarget")!);
    if (target && !event.defaultPrevented) {
      (isShown(target) ? hide : show)(target);
    }
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      [...shown.keys()].at(-1)?.hidePopover();
    }
  });
  document.head.append(layout);
});
beforeEach(wide);
afterEach(() => {
  shown.clear();
  vi.restoreAllMocks();
});

const items: Array<NavigationMenuItem> = [
  {
    label: "Products",
    items: [
      { label: "All products", href: "#products" },
      {
        label: "Sound",
        items: [
          { label: "Headphones", href: "#headphones", description: "Over and in ear" },
          { label: "Speakers", href: "#speakers" },
        ],
      },
    ],
  },
  { label: "Support", items: [{ label: "Help", href: "#help" }] },
  { label: "Pricing", href: "#pricing" },
];
const hrefs = ["#products", "#headphones", "#speakers", "#help", "#pricing"];

// The navigation as the server sends it, in the page before any script runs.
const app = (props = {}) => createSSRApp({ render: () => h(NavigationMenu, { items, ...props }) });
async function served(props = {}) {
  const container = document.createElement("div");
  container.innerHTML = await renderToString(app(props));
  document.body.append(container);
  return container;
}

// A page with the navigation and a button after it.
function page(props: Partial<NavigationMenuProps> & Record<string, unknown> = {}, slots = {}) {
  return render({
    render: () => [h(NavigationMenu, { items, ...props }, slots), h("button", { type: "button" }, "After")],
  });
}
const nav = () => screen.getByRole("navigation");
const section = (name: string) => within(nav()).getByRole("button", { name });
const menu = () => section("Menu");
const link = (name: string) => screen.queryByRole("link", { name });
const panelOf = (name: string) => section(name).nextElementSibling as HTMLElement;
const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

describe("NavigationMenu", () => {
  it("navigation-menu/lists-of-links: is a navigation with lists of links, and no menu roles", () => {
    const { container } = page();

    const lists = [...container.querySelectorAll("ul")];
    expect(lists).toHaveLength(4);
    for (const list of lists) {
      expect(list).toHaveAttribute("role", "list");
      expect([...list.children].every((child) => child.tagName === "LI")).toBe(true);
    }
    expect([...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(hrefs);
    expect(container.querySelector("[role^='menu'], [aria-haspopup]")).toBeNull();
  });

  it("navigation-menu/section-button: opens a section from a button that says whether it's open, with its panel right after it", async () => {
    page();

    const products = section("Products");
    expect(products).toHaveAttribute("aria-expanded", "false");
    expect(products.nextElementSibling).toHaveAttribute("id", products.getAttribute("popovertarget"));

    await userEvent.click(products);
    expect(products).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "Sound" })).toBeVisible();
    expect(link("Headphones")).toHaveAccessibleName("Headphones");
  });

  it("navigation-menu/unique-name: is named Main, or in your own words", () => {
    render({
      render: () => [
        h(NavigationMenu, { items }),
        h(NavigationMenu, { items, label: "Hilfe" }),
        h("h2", { id: "shop" }, "Shop"),
        h(NavigationMenu, { items, "aria-labelledby": "shop" }),
      ],
    });

    const names = ["Main", "Hilfe", "Shop"];
    for (const [index, el] of screen.getAllByRole("navigation").entries()) {
      expect(el).toHaveAccessibleName(names[index]);
    }
  });

  describe.each(["wide", "small"])("on a %s screen", (screenSize) => {
    beforeEach(() => {
      if (screenSize === "small") {
        small();
      }
    });
    const start = async () => {
      page();
      if (screenSize === "small") {
        await userEvent.click(menu());
      }
    };

    it.each(["click", "tap", "{Enter}", " "])("navigation-menu/press-opens: opens a section on one press, by %s, and it stays open", async (press) => {
      await start();
      const support = section("Support");

      if (press === "click") {
        await userEvent.hover(support);
        await userEvent.click(support);
      } else if (press === "tap") {
        await userEvent.pointer({ keys: "[TouchA]", target: support });
      } else {
        support.focus();
        await userEvent.keyboard(press);
      }

      expect(support).toHaveAttribute("aria-expanded", "true");
      expect(link("Help")).toBeVisible();
      expect(support).toHaveFocus();

      await userEvent.click(support);
      expect(support).toHaveAttribute("aria-expanded", "false");
      expect(link("Help")).toBeNull();
    });

    it("navigation-menu/no-hover: opens nothing on hover or focus", async () => {
      await start();

      await userEvent.hover(section("Products"));
      section("Support").focus();

      expect(section("Products")).toHaveAttribute("aria-expanded", "false");
      expect(section("Support")).toHaveAttribute("aria-expanded", "false");
    });

    it("navigation-menu/closed-is-hidden: skips a closed section's links, and goes through an open one's", async () => {
      await start();
      expect(link("Help")).toBeNull();

      section("Products").focus();
      await userEvent.tab();
      expect(section("Support")).toHaveFocus();

      await userEvent.keyboard("{Enter}");
      await userEvent.tab();
      expect(link("Help")).toHaveFocus();
    });

    it("navigation-menu/no-arrow-keys: leaves the arrow keys, Home and End to the page", async () => {
      await start();
      const onKeydown = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
      window.addEventListener("keydown", onKeydown);
      section("Products").focus();

      await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowLeft}{ArrowRight}{Home}{End}");

      window.removeEventListener("keydown", onKeydown);
      expect(onKeydown.mock.results.map((result) => result.value)).toEqual(Array(6).fill(false));
      expect(section("Products")).toHaveFocus();
      expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    });

    it("navigation-menu/router-links: closes what's open and moves the marks when a router follows a link", async () => {
      const current = ref("#headphones");
      const follow = (event: MouseEvent, href: string) => {
        event.preventDefault();
        current.value = href;
      };
      render({
        render: () =>
          h(
            NavigationMenu,
            { items, current: current.value },
            {
              item: ({ item, current: here }: { item: NavigationMenuLink; current: boolean }) =>
                h(
                  "a",
                  { href: item.href, "aria-current": here ? "page" : undefined, onClick: (event: MouseEvent) => follow(event, item.href) },
                  item.label,
                ),
            },
          ),
      });
      if (screenSize === "small") {
        await userEvent.click(menu());
      }
      await userEvent.click(section("Support"));
      await userEvent.click(link("Help")!);

      expect(shown.size).toBe(0);
      const opener = screenSize === "small" ? menu() : section("Support");
      expect(opener).toHaveAttribute("aria-expanded", "false");
      expect(opener).toHaveFocus();
      const marked = [...nav().querySelectorAll("[aria-current]")];
      expect(marked.map((el) => [el.textContent!.trim(), el.getAttribute("aria-current")])).toEqual([
        ["Support", "true"],
        ["Help", "page"],
      ]);
    });
  });

  it("navigation-menu/router-links: stays open when a link opens in a new tab", async () => {
    page();
    await userEvent.click(section("Support"));

    const user = userEvent.setup();
    await user.keyboard("{Control>}");
    await user.click(link("Help")!);

    expect(link("Help")).toBeVisible();
  });

  it("navigation-menu/one-open: keeps one section open at a time on a wide screen", async () => {
    page();

    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Support")).toHaveAttribute("aria-expanded", "true");
  });

  it("navigation-menu/escape: closes the open section, and focus goes to its button", async () => {
    page();
    await userEvent.click(section("Products"));
    link("Speakers")!.focus();

    await userEvent.keyboard("{Escape}");

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: works in a browser that doesn't focus a button on a click, like Safari", async () => {
    page();
    await fireEvent.click(section("Products"));
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: closes the section focus is in, then the folded list, and then leaves the key alone", async () => {
    small();
    const onKeydown = vi.fn();
    render({ render: () => h("div", { onKeydown }, h(NavigationMenu, { items })) });
    await userEvent.click(menu());
    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));
    link("Help")!.focus();

    await userEvent.keyboard("{Escape}");
    expect(section("Support")).toHaveFocus();
    expect(section("Support")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    expect(menu()).toHaveFocus();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
    expect(onKeydown).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    expect(onKeydown).toHaveBeenCalledOnce();
  });

  it("navigation-menu/escape: still knows the section after a press on its text", async () => {
    page();
    await userEvent.click(section("Products"));
    await userEvent.click(screen.getByText("Over and in ear"));
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(section("Products")).toHaveFocus();
  });

  it("navigation-menu/escape: closes one level at a time after a press on text in the folded list", async () => {
    small();
    page();
    await userEvent.click(menu());
    await userEvent.click(section("Products"));
    await userEvent.click(screen.getByText("Over and in ear"));

    await userEvent.keyboard("{Escape}");
    expect(section("Products")).toHaveFocus();
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(menu()).toHaveAttribute("aria-expanded", "true");

    // The list's own edge, beside its links.
    await userEvent.click(screen.getAllByRole("list")[0]!);
    await userEvent.keyboard("{Escape}");
    expect(menu()).toHaveFocus();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: stays open on a press on its text, inside something that takes focus", async () => {
    render({ render: () => h("div", { tabindex: -1 }, h(NavigationMenu, { items })) });
    await userEvent.click(section("Products"));

    await userEvent.click(screen.getByText("Over and in ear"));

    expect(section("Products")).toHaveAttribute("aria-expanded", "true");
  });

  it("navigation-menu/leaving-closes: stops listening to the page once it's gone", () => {
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    const { unmount } = page();
    const listeners = added.mock.calls.filter(([type]) => type === "focusin");
    expect(listeners).toHaveLength(1);

    unmount();

    expect(removed.mock.calls.filter(([type]) => type === "focusin").map(([, listener]) => listener)).toEqual([
      listeners[0]![1],
    ]);
  });

  it("navigation-menu/small-screen: closes what's open when collapse changes where the list folds", async () => {
    const { rerender } = render(NavigationMenu, { props: { items } });
    const products = section("Products");
    await userEvent.click(products);

    small();
    await rerender({ collapse: "lg" });

    expect(products).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/section-button: starts closed when a section that was open comes back", async () => {
    const { rerender } = render(NavigationMenu, { props: { items } });
    await userEvent.click(section("Support"));

    await rerender({ items: items.slice(0, 1) });
    // The browser hides a popover that leaves the page, and tells nobody.
    shown.clear();
    await rerender({ items });

    expect(section("Support")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: closes a section when focus goes to the next section's button", async () => {
    page();
    section("Products").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    section("Support").focus();
    await nextTick();

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    expect(link("Headphones")).toBeNull();
    expect(section("Support")).toHaveFocus();
  });

  it("navigation-menu/leaving-closes: closes a section when focus was nowhere, like when the link that had it is gone", async () => {
    page();
    await userEvent.click(section("Products"));
    (document.activeElement as HTMLElement).blur();

    screen.getByRole("button", { name: "After" }).focus();
    await nextTick();

    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/leaving-closes: closes the folded list, and its sections, only when focus leaves the navigation", async () => {
    small();
    page();
    await userEvent.click(menu());
    await userEvent.click(section("Products"));

    section("Support").focus();
    await nextTick();
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    screen.getByRole("button", { name: "After" }).focus();
    await nextTick();
    expect(menu()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();

    await userEvent.click(menu());
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation-menu/current-page: marks one link in the navigation, which keeps its href", () => {
    const { container } = page({
      current: "#headphones",
      items: [...items, { label: "Headphones again", href: "#headphones" }],
    });

    const current = [...container.querySelectorAll("[aria-current='page']")];
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Headphones");
    expect(current[0]).toHaveAttribute("href", "#headphones");
  });

  it("navigation-menu/current-section: marks the button of the section the page is in, open or closed", async () => {
    page({ current: "#headphones" });

    expect(section("Products")).toHaveAttribute("aria-current", "true");
    expect(section("Support")).not.toHaveAttribute("aria-current");

    await userEvent.click(section("Products"));
    expect(section("Products")).toHaveAttribute("aria-current", "true");
  });

  it("navigation-menu/app-says-where: marks nothing on its own, whatever the page's address is", async () => {
    window.history.replaceState(null, "", "#pricing");
    const { container, rerender } = render(NavigationMenu, { props: { items } });
    expect(container.querySelector("[aria-current]")).toBeNull();

    await rerender({ current: "#pricing" });
    expect(link("Pricing")).toHaveAttribute("aria-current", "page");

    await rerender({ current: "#nowhere" });
    expect(container.querySelector("[aria-current]")).toBeNull();
    window.history.replaceState(null, "", " ");
  });

  it("navigation-menu/small-screen: reaches every link from the Menu button, with several sections open in place", async () => {
    small();
    page();
    expect(link("Pricing")).toBeNull();

    await userEvent.click(menu());
    expect(menu()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(section("Products"));
    await userEvent.click(section("Support"));

    expect(screen.getAllByRole("link").map((el) => el.getAttribute("href"))).toEqual(hrefs);
    // In place, so neither is a popover over the other.
    expect([...shown.keys()]).toEqual([screen.getAllByRole("list")[0]]);
  });

  it("navigation-menu/small-screen: opens and closes the folded list with the open model", async () => {
    small();
    const open = ref(false);
    render({
      render: () => h(NavigationMenu, { items, open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) }),
    });

    open.value = true;
    await nextTick();
    expect(link("Pricing")).toBeVisible();
    await userEvent.click(section("Products"));

    await userEvent.click(menu());
    expect(open.value).toBe(false);
    expect(link("Pricing")).toBeNull();

    // A press opens it too, places it, and finds its sections closed.
    await userEvent.click(menu());
    expect(open.value).toBe(true);
    expect(screen.getAllByRole("list")[0]).toHaveAttribute("data-side", "bottom");
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");

    // On a wide screen there's no folded list to open.
    await userEvent.click(menu());
    wide();
    open.value = true;
    await nextTick();
    expect(open.value).toBe(false);
  });

  it("navigation-menu/small-screen: closes what's open when the screen crosses the width where it folds", async () => {
    page();
    await userEvent.click(section("Products"));
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");

    small();
    window.dispatchEvent(new Event("resize"));
    await nextTick();
    expect(shown.size).toBe(0);
  });

  it("navigation-menu/before-script: gives every link a way in that needs no script", async () => {
    const body = await served();

    const list = body.querySelector("[data-slot='list']")!;
    expect(list).toHaveAttribute("popover", "auto");
    expect(within(body).getByRole("button", { name: "Menu", hidden: true })).toHaveAttribute("popovertarget", list.id);

    const panels = [...body.querySelectorAll("[data-slot='panel']")];
    expect(panels).toHaveLength(2);
    for (const panel of panels) {
      expect(panel).toHaveAttribute("popover", "auto");
      expect(panel.previousElementSibling).toHaveAttribute("popovertarget", panel.id);
    }
    expect([...body.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(hrefs);
    body.remove();
  });

  it.each([wide, small])("navigation-menu/before-script: keeps what people opened before the script ran", async (screenSize) => {
    screenSize();
    const container = await served();
    const list = container.querySelector<HTMLElement>("[data-slot='list']")!;
    const panel = container.querySelector<HTMLElement>("[data-slot='panel']")!;
    if (screenSize === small) {
      show(list);
    }
    show(panel);

    const hydrated = app();
    hydrated.mount(container);
    await nextTick();
    expect(isShown(panel)).toBe(true);
    expect(section("Products")).toHaveAttribute("aria-expanded", "true");
    if (screenSize === small) {
      expect(menu()).toHaveAttribute("aria-expanded", "true");
    }

    await userEvent.click(section("Products"));
    expect(isShown(panel)).toBe(false);
    expect(section("Products")).toHaveAttribute("aria-expanded", "false");
    hydrated.unmount();
    container.remove();
  });

  describe("on a screen of 400 by 300", () => {
    // A panel of 200 by `height`, opened from a button at `trigger`.
    async function open(trigger: DOMRect, height: number) {
      vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(400);
      vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(300);
      page();
      const panel = panelOf("Products");
      vi.spyOn(section("Products"), "getBoundingClientRect").mockReturnValue(trigger);
      vi.spyOn(panel, "offsetWidth", "get").mockReturnValue(200);
      vi.spyOn(panel, "scrollHeight", "get").mockReturnValue(height);
      await userEvent.click(section("Products"));
      return { side: panel.dataset.side, inset: panel.style.inset, maxHeight: panel.style.maxHeight };
    }

    it.each([
      ["under its button", box(20, 10, 80, 40), 100, { side: "bottom", inset: "50px auto auto 20px", maxHeight: "234px" }],
      ["away from the edge", box(300, 10, 80, 40), 100, { side: "bottom", inset: "50px auto auto 184px", maxHeight: "234px" }],
      ["above, with more room there", box(20, 250, 80, 40), 100, { side: "top", inset: "150px auto auto 20px", maxHeight: "234px" }],
      ["as tall as the room it has", box(20, 10, 80, 40), 900, { side: "bottom", inset: "50px auto auto 20px", maxHeight: "234px" }],
    ])("navigation-menu/panel-fits: keeps a panel on the screen: %s", async (_, trigger, height, expected) => {
      expect(await open(trigger, height)).toEqual(expected);
    });

    it("navigation-menu/mirrors-in-rtl: lines a panel up with its button's right edge in right-to-left", async () => {
      layout.textContent += "button { direction: rtl; }";
      expect(await open(box(280, 10, 80, 40), 100)).toMatchObject({ inset: "50px auto auto 160px" });
    });

    it("navigation-menu/panel-fits: follows its button as the page scrolls, and forgets its place once it closes", async () => {
      await open(box(20, 100, 80, 40), 100);
      const panel = panelOf("Products");
      vi.spyOn(section("Products"), "getBoundingClientRect").mockReturnValue(box(20, 60, 80, 40));
      window.dispatchEvent(new Event("scroll"));
      expect(panel.style.inset).toBe("100px auto auto 20px");

      await userEvent.keyboard("{Escape}");
      expect(panel).not.toHaveAttribute("data-side");
      expect(panel.style).toHaveLength(0);
    });
  });

  it("navigation-menu/dev-warnings: warns when it has no name, or a section has no links", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    page();
    page({ label: "", "aria-labelledby": "shop" });
    expect(warn).not.toHaveBeenCalled();

    page({ label: " " });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.any(HTMLElement));

    page({ items: [{ label: "Shop", items: [{ label: "Sound", items: [] }] }] });
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('"Shop" has no links'), expect.any(HTMLElement));
  });

  it("navigation-menu/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { current: "#headphones" };
    expect(await renderToString(app(props))).toBe(await renderToString(app(props)));
    const container = await served(props);

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const hydrated = app(props);
    hydrated.mount(container);
    await nextTick();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    hydrated.unmount();
    container.remove();
  });

  it("navigation-menu/data-attributes: marks every part with data-slot, in order, and mirrors its look", () => {
    const { container } = page({ size: "lg", color: "dark", variant: "link", collapse: "never" });

    const slots = [...container.querySelectorAll("[data-slot]")].map((el) => (el as HTMLElement).dataset.slot);
    expect(slots).toEqual([
      "toggle",
      "list",
      // Products: links alone, then a group with a heading.
      "item",
      "trigger",
      "panel",
      "group",
      "links",
      "group",
      "group-label",
      "links",
      "description",
      // Support.
      "item",
      "trigger",
      "panel",
      "group",
      "links",
      // Pricing.
      "item",
    ]);
    expect({ ...nav().dataset }).toMatchObject({ size: "lg", color: "dark", variant: "link", collapse: "never" });
  });

  it("navigation-menu/shared-vocabulary: lets a button of yours open the folded list, from the toggle slot", async () => {
    small();
    page({}, { toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls }, "Browse") });

    await userEvent.click(section("Browse"));
    expect(link("Pricing")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    expect(section("Browse")).toHaveFocus();
  });
});
