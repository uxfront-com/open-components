import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Tabs from "./Tabs.vue";
import type { TabItem } from "./Tabs.vue";

const TABS: Array<TabItem> = [
  { value: "profile", label: "Profile" },
  { value: "billing", label: "Billing" },
  { value: "team", label: "Team", disabled: true },
  { value: "security", label: "Security" },
];

// A field in every panel, to type in and to link to.
const panel = ({ tab }: { tab: TabItem }) => [
  h("p", `${tab.label} settings`),
  h("input", { id: `${tab.value}-field`, "aria-label": `${tab.label} field` }),
];

const account = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  h(Tabs, { id: "account", label: "Account", tabs: TABS, ...props }, { panel, ...slots });

const mount = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  render({ render: () => account(props, slots) });

const tab = (name: string) => screen.getByRole("tab", { name });
const openTabs = () => screen.getAllByRole("tab", { selected: true }).map((el) => el.textContent?.trim());
// Whether a key on a tab stops there. One that goes on scrolls the page, or does what the browser does with it.
const staysOnTab = (name: string, key: string, init: KeyboardEventInit = {}) =>
  !tab(name).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
// The wrapper around a panel, which is what hides it.
const item = (value: string) => document.getElementById(`account-${value}`)!.parentElement!;

// Follows a link to a fragment, the way the browser does: the address changes, then hashchange.
async function follow(hash: string) {
  history.replaceState(null, "", hash);
  globalThis.dispatchEvent(new HashChangeEvent("hashchange"));
  await nextTick();
}

// jsdom doesn't skip what's inside an until-found element, the way a browser does. This stands
// in for it. The element itself keeps its box, so one on a panel would still be a tab stop.
const skipped = document.createElement("style");
skipped.textContent = '[hidden="until-found"] > * { display: none }';

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  document.head.append(skipped);
  history.replaceState(null, "", "/");
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  skipped.remove();
  warn.mockRestore();
  document.documentElement.removeAttribute("style");
});

describe("Tabs", () => {
  describe("roles, names and states", () => {
    it("tabs/role-and-name: finds the list, each tab and the open panel by role and name", () => {
      mount();
      const list = screen.getByRole("tablist", { name: "Account" });
      expect(within(list).getAllByRole("tab").map((el) => el.textContent)).toEqual(["Profile", "Billing", "Team", "Security"]);
      expect(screen.getByRole("tabpanel", { name: "Profile" })).toHaveTextContent("Profile settings");
    });

    it("tabs/list-named: takes the list's name from label, or from a heading with aria-labelledby", () => {
      render({
        render: () => [
          h("h2", { id: "heading" }, "Your account"),
          h(Tabs, { id: "one", tabs: TABS, "aria-labelledby": "heading" }),
          h(Tabs, { id: "two", tabs: TABS, label: "Team" }),
        ],
      });
      expect(screen.getByRole("tablist", { name: "Your account" })).toBeInTheDocument();
      expect(screen.getByRole("tablist", { name: "Team" })).toBeInTheDocument();
      expect(document.querySelector(".tabs")).not.toHaveAttribute("aria-labelledby");
    });

    it("tabs/selected-state: gives every tab aria-selected, true on the open one alone", async () => {
      mount();
      const states = () => screen.getAllByRole("tab").map((el) => el.getAttribute("aria-selected"));
      expect(states()).toEqual(["true", "false", "false", "false"]);
      await userEvent.click(tab("Security"));
      expect(states()).toEqual(["false", "false", "false", "true"]);
    });

    it("tabs/panel-named: points each tab at its panel, and names each panel by its tab", () => {
      mount();
      for (const el of screen.getAllByRole("tab")) {
        const controlled = document.getElementById(el.getAttribute("aria-controls")!);
        expect(controlled).toHaveAttribute("role", "tabpanel");
        expect(controlled).toHaveAttribute("aria-labelledby", el.id);
      }
    });

    it("tabs/orientation: says when the list is vertical, and leaves out the default", () => {
      const { unmount } = mount();
      expect(screen.getByRole("tablist")).not.toHaveAttribute("aria-orientation");
      unmount();
      mount({ orientation: "vertical" });
      expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    });

    it("tabs/one-panel-exposed: hides every closed panel, on the wrapper and never on the panel", async () => {
      mount();
      await nextTick();
      expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
      expect(item("profile")).not.toHaveAttribute("hidden");
      expect(item("billing")).toHaveAttribute("hidden", "until-found");
      // A disabled tab's panel can't be found or linked to either.
      expect(item("team")).toHaveAttribute("hidden", "");
      expect(document.querySelector('[role="tabpanel"][hidden]')).toBeNull();
    });

    it("tabs/icon-hidden: hides the leading slot, so the label is the tab's whole name", () => {
      mount({}, { leading: () => h("svg", { role: "img", "aria-label": "A picture" }) });
      const leading = tab("Profile").querySelector('[data-slot="leading"]');
      expect(leading).toHaveAttribute("aria-hidden", "true");
      expect(leading?.querySelector("svg")).toBeInTheDocument();
    });

    it("puts the tab slot in the tab, where a count joins its name", () => {
      mount({}, { tab: ({ tab: { label } }: { tab: TabItem }) => [label, " ", h("span", "3 unread")] });
      expect(tab("Profile 3 unread")).toBeInTheDocument();
    });
  });

  describe("keyboard", () => {
    it("tabs/one-tab-stop: Tab stops on the open tab alone, then goes to the panel", async () => {
      const user = userEvent.setup();
      mount({ modelValue: "billing" });
      await nextTick();
      await user.tab();
      expect(tab("Billing")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("tabpanel", { name: "Billing" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Billing")).toHaveFocus();
      await user.tab({ shift: true });
      expect(document.body).toHaveFocus();
    });

    it("keeps one tab stop when the tab with focus is removed", async () => {
      const tabs = ref([...TABS]);
      render({ render: () => account({ tabs: tabs.value }) });
      await userEvent.click(tab("Security"));
      tabs.value = TABS.slice(0, 2);
      await nextTick();
      expect(openTabs()).toEqual(["Profile"]);
      expect(screen.getAllByRole("tab").map((el) => el.tabIndex)).toEqual([0, -1]);
    });

    it("tabs/panel-focus: gives every panel a place in the tab order once it's open", async () => {
      mount({}, { panel: () => h("p", "Only text") });
      for (const name of ["Profile", "Billing", "Security"]) {
        await userEvent.click(tab(name));
        await userEvent.tab();
        expect(screen.getByRole("tabpanel", { name })).toHaveFocus();
      }
    });

    it("tabs/arrow-keys: Left and Right move between horizontal tabs", async () => {
      const user = userEvent.setup();
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/arrow-keys: Left goes to the next tab where the page reads right to left", async () => {
      const user = userEvent.setup();
      document.documentElement.style.direction = "rtl";
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/vertical-keys: Up and Down move between vertical tabs, and Left and Right don't", async () => {
      const user = userEvent.setup();
      mount({ orientation: "vertical" });
      tab("Profile").focus();
      await user.keyboard("{ArrowDown}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowRight}{ArrowLeft}{ArrowLeft}");
      expect(tab("Billing")).toHaveFocus();
      await user.keyboard("{ArrowUp}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/vertical-keys: leaves Up and Down to the page in a horizontal list", () => {
      mount();
      tab("Profile").focus();
      expect(staysOnTab("Profile", "ArrowDown")).toBe(false);
      expect(staysOnTab("Profile", "ArrowUp")).toBe(false);
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/wraps: goes from the last tab to the first, and back", async () => {
      const user = userEvent.setup();
      mount();
      tab("Profile").focus();
      await user.keyboard("{ArrowLeft}");
      expect(tab("Security")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/home-end: Home and End go to the first and last tab", async () => {
      const user = userEvent.setup();
      mount({ modelValue: "billing" });
      tab("Billing").focus();
      await user.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
      await user.keyboard("{Home}");
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/activation: opens a tab on Space without scrolling the page", async () => {
      mount({ activation: "manual" });
      expect(staysOnTab("Billing", " ")).toBe(true);
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
    });

    it.each([
      ["horizontal", ["ArrowRight", "ArrowLeft", "Home", "End"]],
      ["vertical", ["ArrowDown", "ArrowUp", "Home", "End"]],
    ])("moves between %s tabs without scrolling the page", (orientation, keys) => {
      mount({ orientation });
      expect(keys.filter((key) => !staysOnTab("Profile", key))).toEqual([]);
    });

    it("tabs/modifier-keys: leaves a key pressed with a modifier to the browser", () => {
      mount();
      tab("Profile").focus();
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        for (const key of ["ArrowRight", "End", " "]) {
          expect(staysOnTab("Profile", key, { [modifier]: true })).toBe(false);
        }
      }
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/modifier-keys: leaves a press with a modifier to the browser, like opening a new one", () => {
      const seen = vi.fn((event: MouseEvent) => {
        const { defaultPrevented } = event;
        // jsdom would follow the link.
        event.preventDefault();
        return defaultPrevented;
      });
      mount();
      // Not through Vue, which drops an event sent in the millisecond its listener was added.
      document.addEventListener("click", seen);
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        tab("Billing").dispatchEvent(new MouseEvent("click", { [modifier]: true, bubbles: true, cancelable: true }));
      }
      document.removeEventListener("click", seen);
      expect(seen).toHaveBeenCalledTimes(4);
      expect(seen).not.toHaveReturnedWith(true);
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("leaves the keys pressed inside a panel alone", async () => {
      mount();
      const field = screen.getByRole("textbox", { name: "Profile field" });
      await userEvent.type(field, "a b{Home}{ArrowRight}");
      expect(field).toHaveFocus();
      expect(field).toHaveValue("a b");
      expect(openTabs()).toEqual(["Profile"]);
    });
  });

  describe("activation", () => {
    it("tabs/activation: opens a tab as the arrows reach it, by default", async () => {
      mount();
      tab("Profile").focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(openTabs()).toEqual(["Billing"]);
    });

    it("tabs/activation: waits for Enter, Space or a press when it's manual", async () => {
      const user = userEvent.setup();
      mount({ activation: "manual" });
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      expect(openTabs()).toEqual(["Profile"]);
      await user.keyboard("{Enter}");
      expect(openTabs()).toEqual(["Billing"]);
      await user.keyboard("{End} ");
      expect(openTabs()).toEqual(["Security"]);
      await user.click(tab("Profile"));
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("tabs/one-tab-stop: in manual, Tab goes from a closed tab to the open panel, and back to the open tab", async () => {
      const user = userEvent.setup();
      mount({ activation: "manual" });
      await user.tab();
      await user.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("tabpanel", { name: "Profile" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(tab("Profile")).toHaveFocus();
    });

    it("tabs/one-tab-stop: in manual, Shift+Tab from a closed tab leaves the list", async () => {
      const user = userEvent.setup();
      render({ render: () => [h("button", "Before"), account({ activation: "manual" })] });
      tab("Profile").focus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Billing")).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
    });

    it("tabs/keeps-focus: leaves focus on the tab that opened", async () => {
      mount();
      await userEvent.click(tab("Billing"));
      expect(tab("Billing")).toHaveFocus();
      await userEvent.keyboard("{End}");
      expect(tab("Security")).toHaveFocus();
    });

    it("tabs/disabled-reachable: the arrows reach a disabled tab", async () => {
      mount({ modelValue: "billing" });
      tab("Billing").focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(tab("Team")).toHaveFocus();
      expect(tab("Team")).toHaveAttribute("aria-disabled", "true");
      expect(openTabs()).toEqual(["Billing"]);
    });

    it("tabs/disabled-inert: a disabled tab has no href, and only value opens it", async () => {
      const user = userEvent.setup();
      const value = ref("billing");
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": (next: string) => (value.value = next) }) });
      expect(tab("Team")).not.toHaveAttribute("href");
      await user.click(tab("Team"));
      await user.keyboard("{Enter} ");
      await follow("#account-team");
      await follow("#team-field");
      item("team").dispatchEvent(new Event("beforematch", { bubbles: true }));
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);

      value.value = "team";
      await nextTick();
      expect(openTabs()).toEqual(["Team"]);
      expect(screen.getByRole("tabpanel", { name: "Team" })).toBeInTheDocument();
    });
  });

  describe("panels and links", () => {
    it("tabs/keeps-state: keeps what people typed in a panel that closes", async () => {
      mount();
      const field = screen.getByRole("textbox", { name: "Profile field" });
      await userEvent.type(field, "Ada");
      await userEvent.click(tab("Billing"));
      expect(field).not.toBeVisible();
      await userEvent.click(tab("Profile"));
      expect(screen.getByRole("textbox", { name: "Profile field" })).toBe(field);
      expect(field).toHaveValue("Ada");
    });

    // jsdom has no find in page, so the test sends the event the browser sends on a match.
    it("tabs/find-in-page: opens the panel the browser finds a match in", async () => {
      mount();
      await nextTick();
      item("security").dispatchEvent(new Event("beforematch", { bubbles: true }));
      await nextTick();
      expect(openTabs()).toEqual(["Security"]);
      expect(item("security")).not.toHaveAttribute("hidden");
    });

    it("tabs/linkable: opens the panel the address points at, as it mounts and after", async () => {
      history.replaceState(null, "", "#account-billing");
      const value = ref("profile");
      const changed = vi.fn((next: string) => (value.value = next));
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": changed }) });
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      expect(changed.mock.calls).toEqual([["billing"]]);
      await follow("#account-security");
      expect(openTabs()).toEqual(["Security"]);
    });

    // Nuxt's router empties the address while a page starts, and puts it back with no hashchange.
    // jsdom takes :target from the address, so the test says what a browser would.
    it("tabs/linkable: opens the panel the page was loaded at, when a router has cleared the address", async () => {
      const query = document.querySelector.bind(document);
      const target = vi.spyOn(document, "querySelector").mockImplementation((selector: string) => query(selector === ":target" ? "#account-billing" : selector));
      mount();
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      target.mockRestore();
    });

    it.each(["#50%", "#", "#nowhere", "#%E0%A4%A"])("tabs/linkable: opens nothing for %s, and doesn't throw", async (hash) => {
      const failed = vi.spyOn(console, "error").mockImplementation(() => {});
      history.replaceState(null, "", hash);
      expect(() => mount()).not.toThrow();
      await follow(hash);
      expect(openTabs()).toEqual(["Profile"]);
      expect(failed).not.toHaveBeenCalled();
      failed.mockRestore();
    });

    it("tabs/linkable: finds a panel whose id the address has to encode", async () => {
      mount({ tabs: [...TABS, { value: "größe", label: "Größe" }, { value: "50%25", label: "Half" }] });
      await follow(`#${encodeURIComponent("account-größe")}`);
      expect(openTabs()).toEqual(["Größe"]);
      await follow("#account-50%25");
      expect(openTabs()).toEqual(["Half"]);
    });

    it("tabs/link-inside-panel: opens the panel around whatever the address points at", async () => {
      history.replaceState(null, "", "#billing-field");
      mount();
      await nextTick();
      expect(openTabs()).toEqual(["Billing"]);
      await follow("#security-field");
      expect(openTabs()).toEqual(["Security"]);
    });

    it("tabs/link-inside-panel: opens every panel around it when tabs are nested", async () => {
      const inner = () =>
        h(Tabs, { id: "plan", label: "Plan", tabs: [{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }] }, {
          panel: ({ tab: { label } }: { tab: TabItem }) => h("p", { id: `${label}-price` }, label),
        });
      mount({}, { panel: ({ tab: { value } }: { tab: TabItem }) => (value === "billing" ? inner() : value) });
      await follow("#Yearly-price");
      expect(openTabs()).toEqual(["Billing", "Yearly"]);

      // The inner tabs' keys and presses stay theirs.
      await userEvent.click(tab("Monthly"));
      await userEvent.keyboard("{ArrowRight}{Home}");
      expect(openTabs()).toEqual(["Billing", "Monthly"]);
    });

    it("tabs/press-keeps-url: changes neither the address nor the history on a plain press", async () => {
      mount();
      const { length } = history;
      await userEvent.click(tab("Billing"));
      await userEvent.keyboard("{ArrowLeft}{Enter}{End} ");
      expect(location.hash).toBe("");
      expect(history).toHaveLength(length);
      expect(tab("Billing")).toHaveAttribute("href", "#account-billing");
    });

    it("stops listening to the address once it's gone", () => {
      const added = vi.spyOn(window, "addEventListener");
      const removed = vi.spyOn(window, "removeEventListener");
      const { unmount } = mount();
      const listener = added.mock.calls.find((call) => String(call[0]) === "hashchange")?.[1];
      expect(listener).toBeTypeOf("function");
      unmount();
      expect(removed).toHaveBeenCalledWith("hashchange", listener);
      added.mockRestore();
      removed.mockRestore();
    });

    it("tabs/before-script: the server leaves every enabled tab a link people can reach, and hides nothing", async () => {
      const host = document.createElement("div");
      host.innerHTML = await renderToString(createSSRApp({ render: () => account() }));
      const tabs = [...host.querySelectorAll('[role="tab"]')];
      expect(tabs.map((el) => el.getAttribute("tabindex"))).toEqual(["0", "0", "-1", "0"]);
      expect(tabs.map((el) => el.getAttribute("href"))).toEqual(["#account-profile", "#account-billing", null, "#account-security"]);
      expect(host.querySelectorAll("[hidden]")).toHaveLength(0);
      const items = [...host.querySelectorAll('[data-slot="item"]')];
      expect(items.map((el) => el.getAttribute("data-state"))).toEqual(["open", "closed", "closed", "closed"]);
      expect(host).toHaveTextContent("Security settings");
    });
  });

  describe("API and markup", () => {
    it("tabs/controllable: works unbound, and reports each change once", async () => {
      const changed = vi.fn();
      mount({ "onUpdate:modelValue": changed });
      expect(openTabs()).toEqual(["Profile"]);
      await userEvent.click(tab("Profile"));
      expect(changed).not.toHaveBeenCalled();
      await userEvent.click(tab("Billing"));
      await userEvent.click(tab("Billing"));
      await userEvent.keyboard("{End}");
      expect(changed.mock.calls).toEqual([["billing"], ["security"]]);
    });

    it("tabs/controllable: follows value, and says nothing when your code changes it", async () => {
      const value = ref("billing");
      const changed = vi.fn();
      render({ render: () => account({ modelValue: value.value, "onUpdate:modelValue": changed }) });
      expect(openTabs()).toEqual(["Billing"]);
      value.value = "security";
      await nextTick();
      expect(openTabs()).toEqual(["Security"]);
      expect(changed).not.toHaveBeenCalled();
    });

    it("opens the first enabled tab when value names none, and the first one when all are disabled", () => {
      const { unmount } = mount({ modelValue: "nope", tabs: [{ value: "a", label: "A", disabled: true }, { value: "b", label: "B" }] });
      expect(openTabs()).toEqual(["B"]);
      unmount();
      mount({ tabs: [{ value: "a", label: "A", disabled: true }] });
      expect(openTabs()).toEqual(["A"]);
    });

    it("renders with no tabs, and picks one up when they arrive", async () => {
      const tabs = ref<Array<TabItem>>([]);
      render({ render: () => account({ tabs: tabs.value }) });
      expect(screen.queryAllByRole("tab")).toHaveLength(0);
      tabs.value = TABS;
      await nextTick();
      expect(openTabs()).toEqual(["Profile"]);
    });

    it("tabs/root-attributes: puts attributes, classes and listeners on the root", () => {
      const clicked = vi.fn();
      mount({ class: "settings", "data-testid": "root", onClick: clicked });
      const root = screen.getByTestId("root");
      expect(root).toHaveClass("tabs", "settings");
      root.click();
      expect(clicked).toHaveBeenCalledTimes(1);
    });

    it("tabs/root-attributes: puts what names or describes the list on the list", () => {
      mount({ "aria-label": "Settings", "aria-describedby": "hint", "data-testid": "settings" });
      const list = screen.getByRole("tablist", { name: "Settings" });
      const root = document.querySelector(".tabs");
      expect(list).toHaveAttribute("aria-describedby", "hint");
      expect(list).not.toHaveAttribute("data-testid");
      expect(root).toHaveAttribute("data-testid", "settings");
      expect(root).not.toHaveAttribute("aria-label");
      expect(root).not.toHaveAttribute("aria-describedby");
    });

    it("tabs/dev-warnings: warns about a list with no name, a repeated value, a bad id and a value no tab has", () => {
      const said = () => warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Tabs]"));
      const { unmount } = mount({ modelValue: "billing" });
      expect(warn).not.toHaveBeenCalled();
      unmount();

      mount({ label: undefined });
      expect(said()).toEqual([expect.stringContaining("no name")]);
      warn.mockClear();
      mount({ label: undefined, "aria-label": "Settings" });
      mount({ label: undefined, "aria-labelledby": "heading" });
      expect(said()).toEqual([]);
      mount({ tabs: [TABS[0], TABS[0]] });
      expect(said()).toEqual([expect.stringContaining('"profile"')]);
      warn.mockClear();
      mount({ tabs: [{ value: "two words", label: "Two" }, { value: "", label: "None" }] });
      expect(said()).toEqual([expect.stringContaining('"two words"'), expect.stringContaining('""')]);
      warn.mockClear();
      mount({ id: "my account" });
      expect(said()).toEqual([expect.stringContaining('"my account"')]);
      warn.mockClear();
      mount({ modelValue: "nope" });
      expect(said()).toEqual([expect.stringContaining('"nope"')]);
    });

    it("tabs/deterministic-dom: renders the same markup twice, and opening a tab changes no element", async () => {
      const html = () => renderToString(createSSRApp({ render: () => account() }));
      expect(await html()).toBe(await html());

      const { container } = mount();
      const elements = () => [...container.querySelectorAll("*")];
      const before = elements();
      const ids = before.map((el) => el.id);
      await userEvent.click(tab("Security"));
      expect(elements()).toEqual(before);
      expect(elements().every((el, index) => el === before[index])).toBe(true);
      expect(elements().map((el) => el.id)).toEqual(ids);
    });

    it("tabs/deterministic-dom: takes over the server's markup without changing an element", async () => {
      const failed = vi.spyOn(console, "error").mockImplementation(() => {});
      const host = document.createElement("div");
      document.body.append(host);
      host.innerHTML = await renderToString(createSSRApp({ render: () => account() }));
      const before = [...host.querySelectorAll("*")];
      const app = createSSRApp({ render: () => account() });
      app.mount(host);
      await nextTick();
      expect([...host.querySelectorAll("*")].every((el, index) => el === before[index])).toBe(true);
      expect(screen.getAllByRole("tab").map((el) => el.tabIndex)).toEqual([0, -1, -1, -1]);
      expect(warn).not.toHaveBeenCalled();
      expect(failed).not.toHaveBeenCalled();
      app.unmount();
      host.remove();
      failed.mockRestore();
    });

    it("puts its defaults in data attributes too: horizontal, automatic and md", () => {
      mount();
      const root = document.querySelector<HTMLElement>(".tabs")!;
      expect({ ...root.dataset }).toEqual({ orientation: "horizontal", activation: "automatic", size: "md" });
    });

    it("tabs/data-attributes: names its parts with data-slot, and puts its state in data attributes", async () => {
      mount({ orientation: "vertical", activation: "manual", size: "lg" }, { leading: () => "•" });
      const root = document.querySelector<HTMLElement>(".tabs")!;
      expect({ ...root.dataset }).toEqual({ orientation: "vertical", activation: "manual", size: "lg" });
      const slots = new Set([...root.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => el.dataset.slot));
      expect([...slots]).toEqual(["list", "tab", "leading", "panels", "item", "panel"]);
      expect(item("profile")).toHaveAttribute("data-state", "open");
      expect(item("billing")).toHaveAttribute("data-state", "closed");
    });
  });
});
