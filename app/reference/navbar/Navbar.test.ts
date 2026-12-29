import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import NavigationMenu from "../navigation-menu/NavigationMenu.vue";
import Navbar from "./Navbar.vue";
import type { NavbarProps } from "./Navbar.vue";

// jsdom has no Popover API, so these stand in for the parts the Navbar relies on: showing and
// hiding with `toggle`, one popover open at a time, giving focus back to whatever had it, a
// `popovertarget` button toggling its popover, and Escape. The checklist checks the rest in a
// browser.
const shown = new Map<HTMLElement, Element | null>();
const isShown = (el: Element) => shown.has(el as HTMLElement);

function fire(el: HTMLElement, newState: "open" | "closed") {
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}
function show(el: HTMLElement) {
  for (const other of shown.keys()) {
    other.hidePopover();
  }
  shown.set(el, document.activeElement);
  el.toggleAttribute("data-shown", true);
  fire(el, "open");
}
function hide(el: HTMLElement) {
  const before = shown.get(el);
  shown.delete(el);
  if (el.contains(document.activeElement)) {
    (before as HTMLElement | null)?.focus();
  }
  el.toggleAttribute("data-shown", false);
  fire(el, "closed");
}

// jsdom has no ResizeObserver either. This one reports a height when a test says so.
const observed = new Map<Element, () => void>();
class FakeResizeObserver {
  private readonly report: () => void;
  constructor(report: () => void) {
    this.report = report;
  }
  observe(el: Element) {
    observed.set(el, this.report);
  }
  disconnect() {
    for (const [el, report] of observed) {
      if (report === this.report) {
        observed.delete(el);
      }
    }
  }
}
function resizeTo(height: number) {
  vi.spyOn(bar(), "getBoundingClientRect").mockReturnValue({ height } as DOMRect);
  observed.get(bar())?.();
}
const pageHeight = () => document.documentElement.style.getPropertyValue("--navbar--height");

// The parts of the stylesheet that decide what shows, since jsdom has no layout to fold the
// search by, and doesn't know `:popover-open`.
const layout = document.createElement("style");
const wide = () => (layout.textContent = '[data-slot="search-toggle"] { display: none; } [data-slot="search"] { display: block; }');
const small = () => (layout.textContent = "[popover][data-shown] { display: block; }");

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    show(this);
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (isShown(this)) {
      hide(this);
    }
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
    // The browser closes nothing on an Escape that belongs to a composition.
    if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
      [...shown.keys()].at(-1)?.hidePopover();
    }
  });
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  document.head.append(layout);
});
beforeEach(small);
afterEach(() => {
  shown.clear();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const items = [
  { label: "Products", items: [{ label: "All products", href: "#products" }] },
  { label: "Pricing", href: "#pricing" },
];
const parts = {
  brand: () => h("a", { href: "/", "aria-label": "Acme home" }, "Acme"),
  default: () => h(NavigationMenu, { items }),
  search: () =>
    h("form", { action: "/search" }, [
      h("input", { type: "search", name: "q", "aria-label": "Search the shop" }),
      h("button", { type: "submit" }, "Go"),
    ]),
  actions: () => [h("a", { href: "/cart" }, "Cart"), h("button", { type: "button" }, "Account")],
};
type Attributes = Partial<NavbarProps> & Record<string, unknown>;

// A page with the bar and a button after it.
function page(props: Attributes = {}, slots: Record<string, unknown> = parts) {
  return render({
    render: () => [h(Navbar, props, slots), h("button", { type: "button" }, "After")],
  });
}
const html = (props: Attributes = {}, slots: Record<string, unknown> = parts) =>
  renderToString(createSSRApp({ render: () => h(Navbar, props, slots) }));

const bar = () => screen.getByRole("banner");
const searchButton = (name = "Search") => within(bar()).getByRole("button", { name });
const field = () => within(bar()).getByRole("searchbox", { name: "Search the shop" });
const search = () => bar().querySelector<HTMLElement>('[data-slot="search"]')!;
const isOpen = () => isShown(search());
const slotsOf = (el: Element) => [...el.children].map((child) => (child as HTMLElement).dataset.slot);

describe("Navbar", () => {
  it("navbar/landmarks: is the page's banner, with its search as a landmark", () => {
    wide();
    page();

    expect(bar().tagName).toBe("HEADER");
    expect(within(bar()).getByRole("search")).toContainElement(field());
    expect(within(bar()).getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  });

  it("navbar/order: has the brand, the links, the search and the actions in that order, whatever order you write them in", () => {
    const { actions, search, default: links, brand } = parts;
    page({}, { actions, search, default: links, brand });

    expect(slotsOf(bar())).toEqual(["brand", "navigation", "search-toggle", "search", "actions"]);
    const stops = [...bar().querySelectorAll("a, button, input")].map((el) => el.getAttribute("aria-label") ?? el.textContent.trim());
    expect(stops).toEqual(["Acme home", "Menu", "Products", "All products", "Pricing", "Search", "Search the shop", "Go", "Cart", "Account"]);
  });

  it("navbar/data-attributes: mirrors its position and its color, and marks each part", () => {
    page({ position: "sticky", color: "dark" });

    expect({ ...bar().dataset }).toMatchObject({ position: "sticky", color: "dark" });
    expect(within(bar()).getByText("Acme").parentElement).toHaveAttribute("data-slot", "brand");
  });

  it("navbar/attributes: passes id, class, data attributes and listeners to the header", async () => {
    const onClick = vi.fn();
    page({ id: "top", class: "shop-bar", "data-testid": "bar", onClick });

    expect(bar()).toHaveAttribute("id", "top");
    expect(bar()).toHaveClass("navbar", "shop-bar");
    expect(bar()).toHaveAttribute("data-testid", "bar");
    await userEvent.click(within(bar()).getByRole("button", { name: "Account" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("navbar/plain-parts: takes the Navigation Menu as it is, with its own Menu button and its own model", async () => {
    const open = vi.fn();
    page({}, { ...parts, default: () => h(NavigationMenu, { items, "onUpdate:open": open }) });

    await userEvent.click(within(bar()).getByRole("button", { name: "Menu" }));
    expect(open).toHaveBeenLastCalledWith(true);
    expect(isOpen()).toBe(false);
  });

  describe("navbar/optional-parts", () => {
    it("renders nothing for a part with nothing in it, and no button for a search that isn't there", () => {
      page({}, { brand: parts.brand });

      expect(slotsOf(bar())).toEqual(["brand"]);
      expect(within(bar()).queryByRole("button")).toBeNull();
    });

    it("renders nothing for a slot whose content is all left out, and brings the part back with it", async () => {
      const isSignedIn = ref(false);
      render({
        components: { Navbar },
        setup: () => ({ isSignedIn }),
        template: `<Navbar>
          <template #brand><a href="/">Acme</a></template>
          <template #search><form v-if="isSignedIn"><input type="search" aria-label="Search the shop" /></form></template>
          <template #actions><template v-for="name in isSignedIn ? ['Cart'] : []" :key="name"><a href="/cart">{{ name }}</a></template></template>
        </Navbar>`,
      });
      expect(slotsOf(bar())).toEqual(["brand"]);

      isSignedIn.value = true;
      await nextTick();
      expect(slotsOf(bar())).toEqual(["brand", "search-toggle", "search", "actions"]);
    });
  });

  describe("navbar/before-script", () => {
    it("sends every link, and a search the browser opens from its button", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html({ position: "sticky" });
      document.body.append(container);

      expect([...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/", "#products", "#pricing", "/cart"]);
      expect(search()).toHaveAttribute("popover", "auto");
      expect(searchButton()).toHaveAttribute("popovertarget", search().id);
      expect(searchButton()).toHaveAttribute("aria-controls", search().id);
      expect(search().querySelector("form")).toHaveAttribute("action", "/search");
      expect(search().querySelector("[autofocus]")).toBeNull();
    });

    it("keeps a search that people opened early open once the script runs", async () => {
      const container = document.createElement("div");
      container.innerHTML = await html();
      document.body.append(container);
      await userEvent.click(searchButton());
      await userEvent.type(field(), "speak");

      const app = createSSRApp({ render: () => h(Navbar, {}, parts) });
      app.mount(container);
      expect(isOpen()).toBe(true);
      expect(field()).toHaveValue("speak");
      expect(field()).toHaveFocus();
      app.unmount();
    });
  });

  describe("navbar/search-name", () => {
    it("names its own button Search, open and closed", async () => {
      page();

      const button = searchButton();
      await userEvent.click(button);
      expect(isOpen()).toBe(true);
      expect(button).toHaveAccessibleName("Search");
    });

    it("opens the search from a button of yours, named in your own words", async () => {
      page({}, { ...parts, toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls }, "Suche") });

      expect(within(bar()).queryByRole("button", { name: "Search" })).toBeNull();
      await userEvent.click(searchButton("Suche"));
      expect(field()).toHaveFocus();
      await userEvent.keyboard("{Escape}");
      expect(searchButton("Suche")).toHaveFocus();
    });

    it("warns in development about a button with no name, and one that doesn't open the search", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const button = (props: Record<string, unknown>, children?: unknown) => ({
        ...parts,
        toggle: ({ controls }: { controls: string }) => h("button", { type: "button", popovertarget: controls, ...props }, children as string),
      });

      page({}, button({}));
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("has no name"), expect.any(HTMLElement));
      warn.mockClear();
      page({}, button({ popovertarget: undefined }, "Search"));
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("doesn't open the search"), expect.any(HTMLElement));
      warn.mockClear();

      page();
      page({}, button({ "aria-label": "Suche" }));
      page({}, button({ "aria-labelledby": "elsewhere" }));
      page({}, button({}, [h("img", { src: "/search.svg", alt: "Search" })] as never));
      page({}, { ...parts, toggle: () => h("span") });
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("navbar/search-focus", () => {
    it("puts focus in the field as it opens, and gives it back to the button on Escape", async () => {
      page();

      await userEvent.click(searchButton());
      expect(field()).toHaveFocus();
      await userEvent.keyboard("speakers{Escape}");
      expect(isOpen()).toBe(false);
      expect(searchButton()).toHaveFocus();
      expect(search().querySelector("input")).toHaveValue("speakers");
    });

    it("closes on the first Escape, where the browser would clear the text, and on a wide screen leaves the key alone", async () => {
      page();

      // Chrome and Firefox clear a search field on an Escape that nobody canceled.
      const clears = vi.fn((event: Event) => (event as KeyboardEvent).key === "Escape" && !event.defaultPrevented);
      window.addEventListener("keydown", clears);
      await userEvent.click(searchButton());
      await userEvent.keyboard("speakers{Escape}");
      expect(clears).toHaveLastReturnedWith(false);

      wide();
      field().focus();
      await userEvent.keyboard("{Escape}");
      expect(clears).toHaveLastReturnedWith(true);
      window.removeEventListener("keydown", clears);
    });

    it("leaves Escape to a list of suggestions that takes it first", async () => {
      const onKeydown = (event: Event) => event.preventDefault();
      page({}, { ...parts, search: () => h("form", h("input", { type: "search", "aria-label": "Search the shop", onKeydown })) });

      await userEvent.click(searchButton());
      await userEvent.keyboard("{Escape}");
      expect(isOpen()).toBe(true);
    });

    it("leaves an Escape that cancels a word people are composing, as in Japanese, alone", async () => {
      page();

      await userEvent.click(searchButton());
      // Safari can end a composition with a key whose keyCode is 229 and isComposing false.
      for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
        const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true, ...composing });
        field().dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(isOpen()).toBe(true);
      }
    });

    it("closes on a second press of its button", async () => {
      page();

      await userEvent.click(searchButton());
      expect(isOpen()).toBe(true);
      await userEvent.click(searchButton());
      expect(isOpen()).toBe(false);
      expect(searchButton()).toHaveFocus();
    });

    it("focuses the button before the search opens, in a browser that doesn't focus one on a click", () => {
      page();

      searchButton().click();
      expect(shown.get(search())).toBe(searchButton());
    });

    it("stays open while focus moves inside it, and closes once focus leaves", async () => {
      page();

      await userEvent.click(searchButton());
      await userEvent.tab();
      expect(within(bar()).getByRole("button", { name: "Go" })).toHaveFocus();
      expect(isOpen()).toBe(true);
      await userEvent.tab();
      expect(within(bar()).getByRole("link", { name: "Cart" })).toHaveFocus();
      expect(isOpen()).toBe(false);
    });

    it("closes as the form is sent, for a router that loads no page", async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      page({}, { ...parts, search: () => h("form", { onSubmit }, h("input", { type: "search", "aria-label": "Search the shop" })) });

      await userEvent.click(searchButton());
      await userEvent.keyboard("speakers{Enter}");
      expect(onSubmit).toHaveBeenCalledOnce();
      expect(isOpen()).toBe(false);
    });

    it("closes when the screen gets wide enough for the bar to show it, and not before", async () => {
      page();

      await userEvent.click(searchButton());
      window.dispatchEvent(new Event("resize"));
      expect(isOpen()).toBe(true);
      wide();
      window.dispatchEvent(new Event("resize"));
      expect(isOpen()).toBe(false);
    });

    it("stops listening once it's gone", () => {
      const remove = [vi.spyOn(document, "removeEventListener"), vi.spyOn(window, "removeEventListener")];
      // With no Navigation Menu, which listens to the same two.
      const { unmount } = page({}, { search: parts.search });
      unmount();

      expect(remove[0]).toHaveBeenCalledWith("focusin", expect.any(Function));
      expect(remove[1]).toHaveBeenCalledWith("resize", expect.any(Function));
    });
  });

  describe("navbar/height-token", () => {
    it("tells the page its height while it stays, and takes it away when it goes", () => {
      const { unmount } = page({ position: "sticky" });

      resizeTo(56);
      expect(pageHeight()).toBe("56px");
      resizeTo(104);
      expect(pageHeight()).toBe("104px");
      unmount();
      expect(pageHeight()).toBe("");
      expect(observed.size).toBe(0);
    });

    it("says nothing for a bar that scrolls away, and follows a change of position", async () => {
      const position = ref<NavbarProps["position"]>("static");
      page();
      expect(observed.size).toBe(0);

      document.body.replaceChildren();
      render({ render: () => h(Navbar, { position: position.value }, parts) });
      position.value = "sticky";
      await nextTick();
      resizeTo(56);
      expect(pageHeight()).toBe("56px");
      position.value = "static";
      await nextTick();
      expect(pageHeight()).toBe("");
      expect(observed.size).toBe(0);
    });

    it("leaves a height you set alone while it's static", () => {
      document.documentElement.style.setProperty("--navbar--height", "72px");
      const { unmount } = page();
      unmount();
      expect(pageHeight()).toBe("72px");
      document.documentElement.style.removeProperty("--navbar--height");
    });
  });

  it("navbar/deterministic-dom: renders the same markup from the same props, on the server too", async () => {
    const props = { position: "sticky", color: "light" } as const;
    const server = await html(props);
    expect(await html(props)).toBe(server);

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = server;
    const app = createSSRApp({ render: () => h(Navbar, props, parts) });
    app.mount(container);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    app.unmount();
  });
});
