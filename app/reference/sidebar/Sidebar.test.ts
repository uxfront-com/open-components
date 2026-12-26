import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Sidebar from "./Sidebar.vue";
import type { SidebarItem, SidebarLink, SidebarProps } from "./Sidebar.vue";

// jsdom has no layout and no stylesheet here, so these tests say what shows: the bar with the
// "Menu" button on a small screen, the fold button on a wide one, and what's in a closed group, a
// closed Drawer or on the rail never. Contrast, sizes, both directions and the screen's real width are checked in a browser.
let small = false;
const resized = new Set<() => void>();

function isShown(element: Element) {
  const inBar = element.closest('[data-slot="bar"]');
  const inPage = !element.closest("dialog");
  const root = element.closest(".sidebar");
  const group = element.closest("details");
  return !(
    (inBar && !small) ||
    (small && element.closest('[data-slot="toggle"]')) ||
    (small && inPage && root?.hasAttribute("data-drawer") && element.closest('[data-slot="panel"]')) ||
    (element.closest("dialog") && !element.closest("dialog")?.open) ||
    (group && !group.open && !element.closest("summary")) ||
    (root?.hasAttribute("data-collapsed") && element.closest('[data-slot="action"]'))
  );
}

// jsdom has <dialog> and its `open`, but not showModal() or close(), so these stand in for them.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (this.open) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    }
  });
  Element.prototype.checkVisibility = function (this: Element) {
    return isShown(this);
  };
  globalThis.ResizeObserver = class {
    private readonly run: () => void;
    constructor(callback: ResizeObserverCallback) {
      this.run = () => callback([], this);
    }
    observe() {
      resized.add(this.run);
    }
    unobserve() {}
    disconnect() {
      resized.delete(this.run);
    }
  };
});

beforeEach(() => {
  small = false;
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

async function resize(to: "small" | "wide") {
  small = to === "small";
  resized.forEach((run) => run());
  await settle();
}

// <details> fires `toggle` in a task of its own.
const settle = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
  await nextTick();
};

const items: Array<SidebarItem> = [
  { id: "home", label: "Home", href: "/home" },
  { id: "inbox", label: "Inbox", href: "/inbox", badge: "3", badgeLabel: "3 unread" },
  {
    heading: "Workspace",
    items: [
      {
        id: "reports",
        label: "Reports",
        children: [
          { id: "sales", label: "Sales", href: "/sales" },
          { id: "traffic", label: "Traffic", href: "/traffic" },
        ],
      },
      { id: "settings", label: "Settings", children: [{ id: "members", label: "Members", href: "/members" }] },
    ],
  },
];

const slots = {
  icon: ({ item }: { item: { id: string } }) => h("svg", { "data-icon": item.id }),
  action: ({ item }: { item: SidebarLink }) => h("button", { type: "button" }, `More for ${item.label}`),
};

type State = { current: string; collapsed: boolean; expanded: Array<string>; open: boolean };

// An app that stores what the sidebar tells it, the way you'd use it.
function app(props: Partial<SidebarProps> = {}, start: Partial<State> = {}, extra: Record<string, unknown> = {}) {
  const state = ref<State>({ current: "/sales", collapsed: false, expanded: [], open: false, ...start });
  const component = {
    render: () =>
      h(
        Sidebar,
        {
          id: "app",
          label: "Workspace",
          items,
          ...props,
          ...extra,
          ...state.value,
          "onUpdate:collapsed": (value: boolean) => (state.value.collapsed = value),
          "onUpdate:expanded": (value: Array<string>) => (state.value.expanded = value),
          "onUpdate:open": (value: boolean) => (state.value.open = value),
        },
        slots,
      ),
  };
  return { state, component };
}

async function mount(...args: Parameters<typeof app>) {
  const { state, component } = app(...args);
  const result = render(component);
  await settle();
  return { ...result, state, user: userEvent.setup() };
}

const part = (id: string) => document.getElementById(`app-${id}`)!;
const group = (id: string) => part(id).parentElement as HTMLDetailsElement;
const toggle = () => screen.getByRole("button", { name: "Sidebar" });
const menu = () => screen.getByRole("button", { name: "Menu" });
// What a browser makes of an item's text: its name, without what's hidden from screen readers. The
// name jsdom's helper computes drops the space at the start of a part, and Chrome's keeps it.
const nameOf = (id: string) => {
  const copy = part(id).cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
  return copy.textContent?.trim();
};
const dialog = () => document.querySelector("dialog")!;
const tips = () => [...document.querySelectorAll('.tooltip[data-state="open"]')].map((tip) => tip.textContent);
// jsdom counts a link in a closed group as focusable, so this asks what's shown.
const reachable = () => [...document.querySelectorAll<HTMLElement>("#app a[href]")].flatMap((link) => (isShown(link) ? [link.id.slice(4)] : []));

describe("Sidebar", () => {
  describe("in the page", () => {
    it("sidebar/landmark: is a navigation with lists of links in it, and no menu roles", async () => {
      await mount();
      const nav = screen.getByRole("navigation", { name: "Workspace" });
      expect(nav.tagName).toBe("NAV");
      expect(within(nav).getByRole("list", { name: "Workspace" })).toContainElement(part("reports"));
      expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/home");
      expect(nav.querySelector('[role^="menu"], [role^="tree"]')).toBeNull();
      // Safari drops the role from a list without markers, unless it's written out.
      expect(nav.querySelectorAll("ul")).toHaveLength(4);
      expect(nav.querySelectorAll('ul:not([role="list"])')).toHaveLength(0);
    });

    it("sidebar/unique-name: takes its name from the app, and starts every ID with its own", async () => {
      const second = app({ id: "docs", label: "Docs" });
      await mount();
      render(second.component);
      expect(screen.getAllByRole("navigation").map((nav) => nav.getAttribute("aria-label"))).toEqual(["Workspace", "Docs"]);
      const ids = [...document.querySelectorAll("nav [id], nav")].map((element) => element.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("sidebar/badge-in-words: reads a badge's meaning in the link's name", async () => {
      await mount({ items: [...items, { id: "beta", label: "Beta", href: "/beta", badge: "New" }] });
      expect(nameOf("inbox")).toBe("Inbox 3 unread");
      expect(nameOf("beta")).toBe("Beta New");
    });

    it("sidebar/actions-beside-links: puts an action after its link, and never inside it", async () => {
      await mount();
      const action = screen.getByRole("button", { name: "More for Inbox" });
      expect(action.closest("a")).toBeNull();
      expect(action.closest("li")).toBe(part("inbox").closest("li"));
      expect(part("inbox").compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("sidebar/not-covered: keeps the header and the footer outside the part that scrolls", async () => {
      render(Sidebar, { props: { id: "app", label: "Workspace", items }, slots: { header: "Acme", footer: "Account" } });
      const panel = document.querySelector('[data-slot="panel"]')!;
      expect([...panel.children].map((child) => child.getAttribute("data-slot"))).toEqual(["header", "content", "footer"]);
    });

    it("sidebar/data-attributes: marks its parts, its size and its fold", async () => {
      const { state } = await mount({ collapsible: true, size: "lg" });
      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("data-size", "lg");
      expect(nav).not.toHaveAttribute("data-collapsed");
      state.value.collapsed = true;
      await settle();
      expect(nav).toHaveAttribute("data-collapsed", "");
      for (const slot of ["bar", "open", "panel", "header", "toggle", "content", "section", "heading", "list", "item", "link", "group", "trigger", "sublist", "icon", "label", "badge", "badge-label", "action"]) {
        expect(nav.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
      }
    });
  });

  describe("groups and the current page", () => {
    it("sidebar/group-button: opens a group from a summary with nothing but a button in it, and its links right after", async () => {
      const { user, state } = await mount();
      const summary = part("settings");
      expect(summary.tagName).toBe("SUMMARY");
      expect(summary.querySelector("a, button, [role]")).toBeNull();
      expect(summary.nextElementSibling).toHaveAttribute("data-slot", "sublist");
      await user.click(summary);
      await settle();
      expect(group("settings").open).toBe(true);
      expect(state.value.expanded).toEqual(["settings"]);
      await user.click(summary);
      await settle();
      expect(state.value.expanded).toEqual([]);
    });

    it("sidebar/closed-is-hidden: keeps a closed group's links, and a closed Drawer's, out of reach", async () => {
      const { user } = await mount();
      expect(reachable()).toEqual(["home", "inbox", "sales", "traffic"]);
      await user.click(part("settings"));
      await settle();
      expect(reachable()).toContain("members");
      await resize("small");
      expect(reachable()).toEqual([]);
    });

    it("sidebar/current-page: marks one link, which keeps its href, even when two go there", async () => {
      await mount({ items: [...items, { id: "again", label: "Sales again", href: "/sales" }] });
      const marked = document.querySelectorAll('[aria-current="page"]');
      expect([...marked].map((link) => link.id)).toEqual(["app-sales"]);
      expect(marked[0]).toHaveAttribute("href", "/sales");
    });

    it("sidebar/current-page: marks the first of two links in groups that go to one page, and only its group", async () => {
      const again = { id: "again", label: "Again", children: [{ id: "sales-again", label: "Sales again", href: "/sales" }] };
      await mount({ items: [...items, again] });
      expect([...document.querySelectorAll("[aria-current]")].map((element) => element.id)).toEqual(["app-reports", "app-sales"]);
      expect(group("again").open).toBe(false);
    });

    it("sidebar/current-page: marks nothing when no link goes to the page", async () => {
      await mount({}, { current: "/nowhere" });
      expect(document.querySelector("[aria-current]")).toBeNull();
    });

    it("sidebar/current-group: marks the button of the current page's group, which starts open", async () => {
      const { user, state } = await mount();
      expect(part("reports")).toHaveAttribute("aria-current", "true");
      expect(group("reports").open).toBe(true);
      expect(state.value.expanded).toEqual([]);
      // Closed by people, it stays closed, and keeps its mark.
      await user.click(part("reports"));
      await settle();
      expect(group("reports").open).toBe(false);
      expect(part("reports")).toHaveAttribute("aria-current", "true");
      expect(part("settings")).not.toHaveAttribute("aria-current");
    });

    it("sidebar/app-says-where: marks what the app says, whatever the address is", async () => {
      history.replaceState(null, "", "/home");
      const { state } = await mount();
      expect(part("home")).not.toHaveAttribute("aria-current");
      state.value.current = "/home";
      await settle();
      expect(part("home")).toHaveAttribute("aria-current", "page");
      history.replaceState(null, "", "/");
    });

    it("sidebar/router-links: hears every link on the root, and a route keeps the groups, the links and the scroll", async () => {
      const followed: Array<string | null> = [];
      const { user, state } = await mount({}, {}, {
        onClick: (event: MouseEvent) => {
          const link = (event.target as Element).closest("a");
          if (link) {
            event.preventDefault();
            followed.push(link.getAttribute("href"));
            state.value.current = link.getAttribute("href")!;
          }
        },
      });
      await user.click(part("settings"));
      await settle();
      const list = document.querySelector('[data-slot="content"]')!;
      list.scrollTop = 40;
      const before = part("members");
      await user.click(before);
      await settle();
      expect(followed).toEqual(["/members"]);
      expect(part("members")).toBe(before);
      expect(before).toHaveFocus();
      expect(before).toHaveAttribute("aria-current", "page");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(2);
      // The group they came from is still open, and the app knows.
      expect(group("reports").open).toBe(true);
      expect(state.value.expanded).toEqual(["settings", "reports"]);
      expect(state.value.collapsed).toBe(false);
      expect(list.scrollTop).toBe(40);
    });

    it("sidebar/router-links: opens the closed group a route goes to, and leaves the one people closed", async () => {
      const { user, state } = await mount();
      await user.click(part("reports"));
      await settle();
      state.value.current = "/members";
      await settle();
      expect(group("settings").open).toBe(true);
      expect(group("reports").open).toBe(false);
      // Back on its page, the group opens again, since that's where people are.
      state.value.current = "/sales";
      await settle();
      expect(group("reports").open).toBe(true);
    });

    it("sidebar/current-in-view: scrolls the list to the current page as it loads, and never the page", async () => {
      const into = vi.fn();
      Element.prototype.scrollIntoView = into;
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        return this.id === "app-sales" ? new DOMRect(0, 900, 200, 40) : new DOMRect(0, 100, 200, 300);
      });
      await mount();
      // The link's middle is at the middle of the list.
      expect(document.querySelector('[data-slot="content"]')!.scrollTop).toBe(900 - 100 - (300 - 40) / 2);
      expect(into).not.toHaveBeenCalled();
    });
  });

  describe("folded to a rail", () => {
    it("sidebar/toggle-button: folds from a button in the panel whose name stays the same", async () => {
      const { user, state } = await mount({ collapsible: true });
      const button = toggle();
      expect(button.tagName).toBe("BUTTON");
      expect(button.closest('[data-slot="panel"]')).not.toBeNull();
      expect(button).toHaveAttribute("aria-expanded", "true");
      await user.click(button);
      await settle();
      expect(state.value.collapsed).toBe(true);
      expect(toggle()).toBe(button);
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveFocus();
    });

    it("sidebar/keep-focus: moves focus to the button when a fold hides what has it", async () => {
      const { state } = await mount({ collapsible: true });
      for (const hidden of [part("sales"), screen.getByRole("button", { name: "More for Home" })]) {
        hidden.focus();
        state.value.collapsed = true;
        await settle();
        expect(toggle()).toHaveFocus();
        state.value.collapsed = false;
        await settle();
      }
    });

    it("sidebar/keep-focus: leaves focus on a link that's still there", async () => {
      const { state } = await mount({ collapsible: true });
      const link = part("home");
      link.focus();
      state.value.collapsed = true;
      await settle();
      expect(part("home")).toBe(link);
      expect(link).toHaveFocus();
    });

    it("sidebar/rail-names: keeps every item's name on the rail", async () => {
      const { state } = await mount({ collapsible: true });
      const names = () => ["home", "inbox", "reports", "settings"].map(nameOf);
      expect(names()).toEqual(["Home", "Inbox 3 unread", "Reports", "Settings"]);
      state.value.collapsed = true;
      await settle();
      expect(names()).toEqual(["Home", "Inbox 3 unread", "Reports", "Settings"]);
    });

    it("sidebar/rail-tooltips: shows a name on focus and on hover, only on the rail, and Escape hides it", async () => {
      const { user, state } = await mount({ collapsible: true });
      part("inbox").focus();
      expect(tips()).toEqual([]);
      state.value.collapsed = true;
      await settle();
      part("home").focus();
      await nextTick();
      expect(tips()).toEqual(["Home"]);
      await user.keyboard("{Escape}");
      expect(tips()).toEqual([]);
      await user.hover(part("inbox"));
      await vi.waitFor(() => expect(tips()).toEqual(["Inbox, 3 unread"]));
    });

    it("sidebar/rail-tooltips: shows none on a small screen, where a saved fold draws no rail", async () => {
      small = true;
      const { user } = await mount({ collapsible: true, drawer: false }, { collapsed: true });
      part("inbox").focus();
      await nextTick();
      expect(tips()).toEqual([]);
      await user.hover(part("home"));
      // Longer than the Tooltip waits for the pointer.
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
      expect(tips()).toEqual([]);
      // The same page on a wide screen has the rail, and the names with it.
      await resize("wide");
      part("home").focus();
      await nextTick();
      expect(tips()).toEqual(["Home"]);
    });

    it("sidebar/rail-groups: opens the sidebar with the group open, and keeps focus on it", async () => {
      const { user, state } = await mount({ collapsible: true }, { collapsed: true });
      expect(group("reports").open).toBe(false);
      await user.click(part("settings"));
      await settle();
      expect(state.value).toMatchObject({ collapsed: false, expanded: ["settings"] });
      expect(group("settings").open).toBe(true);
      expect(group("reports").open).toBe(true);
      expect(part("settings")).toHaveFocus();
    });

    it("sidebar/rail-groups: opens the sidebar when the browser opens a group, as find in page does", async () => {
      const { state } = await mount({ collapsible: true }, { collapsed: true });
      group("reports").open = true;
      await settle();
      expect(state.value.collapsed).toBe(false);
      expect(group("reports").open).toBe(true);
    });

    it("closes a group again when the app keeps the sidebar folded", async () => {
      render(Sidebar, { props: { id: "app", label: "Workspace", items, collapsible: true, collapsed: true, "onUpdate:collapsed": () => {} } });
      group("settings").open = true;
      await settle();
      expect(group("settings").open).toBe(false);
    });

    it("sidebar/no-single-key: folds for no key on its own", async () => {
      const { user, state } = await mount({ collapsible: true });
      part("home").focus();
      await user.keyboard("abcdefghijklmnopqrstuvwxyz0123456789.,/-");
      expect(state.value.collapsed).toBe(false);
    });
  });

  describe("on a small screen", () => {
    it("sidebar/small-screen: opens every link from the Menu button, in one set", async () => {
      small = true;
      const { user, state } = await mount({ collapsible: true }, { collapsed: true });
      expect(menu()).toHaveAttribute("aria-expanded", "false");
      await user.click(menu());
      await settle();
      expect(dialog().open).toBe(true);
      expect(menu()).toHaveAttribute("aria-expanded", "true");
      expect(dialog()).toContainElement(document.activeElement as HTMLElement);
      await user.click(part("settings"));
      await settle();
      // It's never a rail in there, and the fold the app stored is still what it was.
      expect(reachable()).toEqual(["home", "inbox", "sales", "traffic", "members"]);
      expect(state.value.collapsed).toBe(true);
      expect(document.querySelectorAll('[data-slot="panel"]')).toHaveLength(1);
      expect(screen.queryByRole("button", { name: "Sidebar" })).toBeNull();
    });

    it("sidebar/drawer: closes when people follow a link, and stays open for one in a new tab", async () => {
      small = true;
      const { user, state } = await mount({}, {}, { onClick: (event: Event) => event.preventDefault() });
      await user.click(menu());
      await settle();
      await fireEvent.click(part("home"), { ctrlKey: true });
      await fireEvent.click(part("reports"));
      expect(state.value.open).toBe(true);
      await user.click(part("home"));
      await settle();
      expect(state.value.open).toBe(false);
      expect(dialog().open).toBe(false);
      expect(menu()).toHaveFocus();
    });

    it("sidebar/drawer: closes on Escape and from its button, and opens again", async () => {
      small = true;
      const { user, state } = await mount();
      for (const close of [() => user.keyboard("{Escape}"), () => user.click(screen.getByRole("button", { name: "Close" }))]) {
        await user.click(menu());
        await settle();
        expect(dialog().open).toBe(true);
        await close();
        await settle();
        expect(state.value.open).toBe(false);
      }
    });

    it("goes back into the page when the screen gets wide, with focus on the current page", async () => {
      small = true;
      const { user, state } = await mount();
      await user.click(menu());
      await settle();
      const panel = document.querySelector('[data-slot="panel"]');
      await resize("wide");
      expect(state.value.open).toBe(false);
      expect(document.querySelector('nav > [data-slot="panel"]')).toBe(panel);
      expect(part("sales")).toHaveFocus();
    });

    it("leaves focus alone when the screen gets wide after the Drawer has closed", async () => {
      small = true;
      const { user } = await mount();
      await user.click(menu());
      await settle();
      await user.keyboard("{Escape}");
      await settle();
      (document.activeElement as HTMLElement).blur();
      await resize("wide");
      expect(document.body).toHaveFocus();
      expect(reachable()).toContain("sales");
    });

    it("opens nothing on a wide screen, and opens from the start on a small one", async () => {
      const wide = await mount({}, { open: true });
      expect(wide.state.value.open).toBe(false);
      wide.unmount();
      small = true;
      await mount({}, { open: true });
      expect(dialog().open).toBe(true);
    });

    it("stays in the page with no Drawer", async () => {
      small = true;
      await mount({ drawer: false });
      expect(document.querySelector("dialog, [data-slot='bar']")).toBeNull();
      expect(reachable()).toContain("sales");
    });

    it("keeps its links when the app takes the Drawer away and brings it back", async () => {
      small = true;
      const props = reactive({ drawer: true });
      const { user, state } = await mount(props, { open: true });
      props.drawer = false;
      await settle();
      expect(state.value.open).toBe(false);
      expect(reachable()).toContain("sales");

      props.drawer = true;
      await settle();
      await user.click(menu());
      expect(dialog()).toContainElement(part("sales"));
    });
  });

  describe("on the server", () => {
    const serverPage = async (...args: Parameters<typeof app>) => {
      const first = app(...args);
      document.body.innerHTML = `<div id="page">${await renderToString(createSSRApp(first.component))}</div>`;
      return first;
    };

    it("sidebar/first-paint: draws the saved fold on the server, and changes nothing as the script loads", async () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      for (const collapsed of [true, false]) {
        const { component } = await serverPage({ collapsible: true }, { collapsed });
        const nav = screen.getByRole("navigation");
        const shape = () => [nav.hasAttribute("data-collapsed"), ...[...nav.querySelectorAll("details")].map((details) => details.open)];
        const before = shape();
        expect(before).toEqual(collapsed ? [true, false, false] : [false, true, false]);
        const page = createSSRApp(component);
        page.mount("#page");
        await settle();
        expect(screen.getByRole("navigation")).toBe(nav);
        expect(shape()).toEqual(before);
        page.unmount();
      }
      expect(error).not.toHaveBeenCalled();
      // Vue's hydration warnings go here.
      expect(console.warn).not.toHaveBeenCalled();
    });

    it("sidebar/before-script: has every link in the server's markup, in groups the browser opens", async () => {
      await serverPage({ collapsible: true }, { collapsed: true });
      const panel = document.querySelector<HTMLElement>('nav > [data-slot="panel"]')!;
      expect([...panel.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual(["/home", "/inbox", "/sales", "/traffic", "/members"]);
      part("settings").click();
      expect(group("settings").open).toBe(true);
      expect(panel.closest("[hidden], [inert]")).toBeNull();
    });

    it("sidebar/before-script: keeps what people opened and closed before the script ran", async () => {
      const open = await serverPage({ collapsible: true });
      group("settings").open = true;
      group("reports").open = false;
      // The browser says so before the script is there to hear it.
      await settle();
      const page = createSSRApp(open.component);
      page.mount("#page");
      await settle();
      expect([group("reports").open, group("settings").open]).toEqual([false, true]);
      expect(open.state.value.expanded).toEqual(["settings"]);
      page.unmount();

      const folded = await serverPage({ collapsible: true }, { collapsed: true });
      group("settings").open = true;
      await settle();
      const rail = createSSRApp(folded.component);
      rail.mount("#page");
      await settle();
      expect(folded.state.value.collapsed).toBe(false);
      expect(group("settings").open).toBe(true);
      rail.unmount();
    });

    it("sidebar/deterministic-dom: renders the same markup for the same props", async () => {
      const markup = () => renderToString(createSSRApp(app({ collapsible: true }).component));
      expect(await markup()).toBe(await markup());
    });
  });

  describe("for developers", () => {
    it("sidebar/app-stores: keeps nothing itself", async () => {
      const set = vi.spyOn(Storage.prototype, "setItem");
      const cookie = vi.spyOn(document, "cookie", "set");
      const { user, state } = await mount({ collapsible: true });
      await user.click(part("settings"));
      await user.click(toggle());
      await settle();
      expect(state.value).toMatchObject({ collapsed: true, expanded: ["settings"] });
      expect(set).not.toHaveBeenCalled();
      expect(cookie).not.toHaveBeenCalled();
    });

    it("sidebar/dev-warnings: warns about no name, an ID used twice and an item with no icon on the rail", async () => {
      // The Drawer warns about its title too, which is the same missing name.
      const warnings = () => vi.mocked(console.warn).mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Sidebar]"));
      await mount({ collapsible: true });
      expect(warnings()).toEqual([]);
      render(Sidebar, { props: { id: "a", label: " ", items } });
      expect(warnings().at(-1)).toContain("has no name");
      render(Sidebar, { props: { id: "b", label: "B", items: [...items, { id: "sales", label: "Twice", href: "/twice" }] } });
      expect(warnings().at(-1)).toContain('"sales"');
      render(Sidebar, { props: { id: "c", label: "C", items, collapsible: true } });
      expect(warnings().at(-1)).toContain('"Home" has none');
      expect(warnings()).toHaveLength(3);
    });
  });
});
