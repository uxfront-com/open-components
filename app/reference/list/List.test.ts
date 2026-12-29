import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import List from "./List.vue";
import type { ListItem } from "./List.vue";

const PEOPLE = [
  { id: "ada", label: "Ada Lovelace", description: "Mathematician", meta: "Owner", href: "#ada", initials: "AL" },
  { id: "alan", label: "Alan Turing", description: "Logician", meta: "Member", href: "#alan", initials: "AT" },
  { id: "grace", label: "Grace Hopper", description: "Rear admiral", meta: "Member", href: "#grace", initials: "GH" },
];
const LABELS = PEOPLE.map(({ id, label }) => ({ id, label }));

// Every part, with two buttons in each row.
const FULL = {
  props: { items: PEOPLE, label: "Members", current: "alan" },
  slots: {
    media: ({ item }: { item: ListItem }) => h("img", { alt: "", src: `/${item.id}.jpg` }),
    actions: ({ item }: { item: ListItem }) => [
      h("button", { type: "button" }, `Message ${item.label}`),
      h("button", { type: "button" }, `Remove ${item.label}`),
    ],
  },
};

// Rows whose label is a button of the page's own, which says when it's the current one.
const withButtons = (current?: string, onPress: (id: string) => void = () => {}) => ({
  props: { items: LABELS, label: "Members", current },
  slots: {
    labelContent: ({ item }: { item: ListItem }) =>
      h(
        "button",
        { type: "button", "aria-current": item.id === current ? "true" : undefined, onClick: () => onPress(item.id) },
        item.label,
      ),
  },
});

// A page that loads its files three at a time, and moves focus to the first new row.
const FILES = ["Budget.xlsx", "Contract.pdf", "Drawings.zip", "Engine.svg", "Invoice.pdf", "Minutes.docx", "Notes.md", "Offer.pdf"];
const FilesPage = defineComponent(() => {
  const section = ref<HTMLElement>();
  const count = ref(3);
  async function loadMore() {
    const first = count.value;
    count.value = Math.min(first + 3, FILES.length);
    // The new rows have to be in the page before one of them can take focus.
    await nextTick();
    section.value?.querySelectorAll<HTMLElement>('[data-slot="link"]')[first]?.focus();
  }
  return () =>
    h("section", { ref: section }, [
      h(List, { items: FILES.slice(0, count.value).map((name) => ({ id: name, label: name, href: `#${name}` })), label: "Files" }),
      h("p", { role: "status" }, `${count.value} of ${FILES.length} files`),
      count.value < FILES.length ? h("button", { type: "button", onClick: loadMore }, "Load more") : null,
    ]);
});

// A page whose rows can be removed, with a heading in the list's place once they're gone.
const ReviewersPage = defineComponent(() => {
  const section = ref<HTMLElement>();
  const people = ref(LABELS);
  async function remove(id: string) {
    const index = people.value.findIndex((person) => person.id === id);
    people.value = people.value.filter((person) => person.id !== id);
    await nextTick();
    const buttons = section.value!.querySelectorAll<HTMLElement>('[data-slot="actions"] button');
    // The next row's button, the last one's, or the heading.
    const next = buttons[Math.min(index, buttons.length - 1)];
    (next ?? section.value!.querySelector("h2"))?.focus();
  }
  const actions = ({ item }: { item: ListItem }) =>
    h("button", { type: "button", onClick: () => remove(item.id) }, `Remove ${item.label}`);
  return () =>
    h("section", { ref: section }, [
      people.value.length
        ? h(List, { items: people.value, label: "Reviewers" }, { actions })
        : h("h2", { tabindex: -1 }, "No reviewers yet"),
    ]);
});

const parts = (element: Element) =>
  [...element.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));

describe("List", () => {
  describe("list/list-role", () => {
    it("is a <ul> with an explicit list role, since Safari drops it from a list without bullets", () => {
      render(List, { props: { items: LABELS, label: "Members" } });
      const list = screen.getByRole("list", { name: "Members" });
      expect(list.tagName).toBe("UL");
      expect(list).toHaveAttribute("role", "list");
    });

    it("is an <ol> with the same role when the order means something", () => {
      render(List, { props: { items: LABELS, label: "Members", element: "ol" } });
      const list = screen.getByRole("list", { name: "Members" });
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
    });
  });

  describe("list/items", () => {
    it("has an <li> for each row, in order, and nothing else", () => {
      render(List, FULL);
      const list = screen.getByRole("list");
      expect([...list.children].map((row) => row.tagName)).toEqual(["LI", "LI", "LI"]);
      const rows = within(list).getAllByRole("listitem");
      expect(rows.map((row) => within(row).getByRole("link").textContent)).toEqual(PEOPLE.map(({ label }) => label));
    });
  });

  describe("list/dividers", () => {
    it("draws lines with an attribute on the list, and adds no element", async () => {
      const { rerender } = render(List, { props: { items: LABELS, label: "Members" } });
      const list = screen.getByRole("list");
      expect(list).not.toHaveAttribute("data-divided");
      const rows = list.innerHTML;
      await rerender({ divided: true });
      expect(list).toHaveAttribute("data-divided");
      expect(list.innerHTML).toBe(rows);
    });
  });

  describe("list/named", () => {
    it("takes its name from its label", () => {
      render(List, { props: { items: LABELS, label: "Members" } });
      expect(screen.getByRole("list")).toHaveAccessibleName("Members");
    });

    it("takes its name from a heading, in place of its label", () => {
      render({
        render: () => [
          h("h2", { id: "today" }, "Today"),
          h(List, { items: LABELS, "aria-labelledby": "today", label: "Members" }),
        ],
      });
      const list = screen.getByRole("list", { name: "Today" });
      expect(list).not.toHaveAttribute("aria-label");
    });
  });

  describe("list/row-press", () => {
    it("presses the row's button or the action, never both", async () => {
      const user = userEvent.setup();
      const open = vi.fn();
      const remove = vi.fn();
      const { props, slots } = withButtons(undefined, open);
      render(List, {
        props,
        slots: {
          ...slots,
          actions: ({ item }: { item: ListItem }) =>
            h("button", { type: "button", onClick: () => remove(item.id) }, `Remove ${item.label}`),
        },
      });

      await user.click(screen.getByRole("button", { name: "Alan Turing" }));
      expect(open).toHaveBeenCalledExactlyOnceWith("alan");
      expect(remove).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: "Remove Grace Hopper" }));
      expect(remove).toHaveBeenCalledExactlyOnceWith("grace");
      expect(open).toHaveBeenCalledTimes(1);
    });

    it("follows the row's link, and not from an action", async () => {
      const user = userEvent.setup();
      const followed = vi.fn((event: MouseEvent) => event.preventDefault());
      render(List, FULL);
      screen.getAllByRole("link").forEach((link) => link.addEventListener("click", followed));

      await user.click(screen.getByRole("button", { name: "Message Ada Lovelace" }));
      expect(followed).not.toHaveBeenCalled();
      await user.click(screen.getByRole("link", { name: "Ada Lovelace" }));
      expect(followed).toHaveBeenCalledTimes(1);
    });
  });

  describe("list/keyboard", () => {
    it("reaches each row's link, then its actions, with Tab and no other key", async () => {
      const user = userEvent.setup();
      render(List, FULL);
      const reached: Array<string | null> = [];
      for (let presses = 0; presses < 4; presses++) {
        await user.tab();
        reached.push(document.activeElement?.textContent ?? null);
      }
      expect(reached).toEqual(["Ada Lovelace", "Message Ada Lovelace", "Remove Ada Lovelace", "Alan Turing"]);

      await user.keyboard("{ArrowDown}{ArrowUp}{Home}{End}");
      expect(screen.getByRole("link", { name: "Alan Turing" })).toHaveFocus();
      expect(document.querySelector("[tabindex]")).toBeNull();
    });
  });

  describe("list/no-nesting", () => {
    it.each([
      ["a link", FULL],
      ["a button", { ...withButtons(), slots: { ...FULL.slots, ...withButtons().slots } }],
    ])("keeps the actions out of a row that's %s", (_, options) => {
      const { container } = render(List, options);
      expect(screen.getAllByRole("button", { name: /^Remove/ })).toHaveLength(3);
      expect(container.querySelector(":is(a, button) :is(a, button, input, select, textarea)")).toBeNull();
    });
  });

  describe("list/slots", () => {
    it("gives every slot its row, with the app's own fields", () => {
      const slot = (name: string) => vi.fn(({ item }) => `${name} ${item.initials}`);
      const slots = {
        media: slot("media"),
        labelContent: slot("label"),
        description: slot("description"),
        meta: slot("meta"),
        actions: slot("actions"),
      };
      render(List, { props: { items: PEOPLE, label: "Members" }, slots });
      const [first] = screen.getAllByRole("listitem");
      for (const name of ["media", "label", "description", "meta", "actions"]) {
        expect(first!.querySelector(`[data-slot="${name}"]`)).toHaveTextContent(`${name} AL`);
      }
      Object.values(slots).forEach((fill) => {
        expect(fill.mock.calls.map(([props]) => props.item)).toEqual(PEOPLE);
      });
    });
  });

  describe("list/router-links", () => {
    it("puts a router's link or a button where its own link goes, and adds no link around it", () => {
      render(List, {
        props: { items: LABELS, label: "Members" },
        slots: { labelContent: ({ item }: { item: ListItem }) => h("a", { href: `/people/${item.id}` }, item.label) },
      });
      const link = screen.getByRole("link", { name: "Ada Lovelace" });
      expect(link.parentElement).toHaveAttribute("data-slot", "label");
      expect(link).toHaveAttribute("href", "/people/ada");
      expect(screen.getAllByRole("link")).toHaveLength(3);
    });
  });

  describe("list/root-element", () => {
    it("puts classes, attributes and listeners on the list", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(List, {
        props: { items: LABELS, label: "Members" },
        attrs: { class: "team", id: "members", dir: "rtl", onClick },
      });
      const list = screen.getByRole("list");
      expect(list).toHaveClass("list", "team");
      expect(list).toHaveAttribute("id", "members");
      expect(list).toHaveAttribute("dir", "rtl");
      await user.click(screen.getByText("Ada Lovelace"));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("list/stable-rows", () => {
    it("keeps every row, and the focus in it, as rows come and the current one changes", async () => {
      const { rerender } = render(List, { ...FULL, props: { ...FULL.props, items: PEOPLE.slice(1) } });
      const row = screen.getAllByRole("listitem")[0]!;
      const button = screen.getByRole("button", { name: "Remove Alan Turing" });
      button.focus();

      // The same people as new objects, as after a refetch, with one before them.
      await rerender({ items: PEOPLE.map((person) => ({ ...person })), current: "grace" });
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
      expect(screen.getAllByRole("listitem")[1]).toBe(row);
      expect(button).toHaveFocus();
    });
  });

  describe("list/current-attribute", () => {
    it("marks the current row's link as the page people are on, and no <li>", () => {
      render(List, FULL);
      expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Alan Turing");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
      expect(document.querySelector("li[aria-current]")).toBeNull();
    });

    it("leaves the attribute to the page on a button in the label", () => {
      render(List, withButtons("grace"));
      expect(screen.getByRole("button", { current: true })).toHaveTextContent("Grace Hopper");
      expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
      expect(document.querySelector("[data-current]")).toHaveTextContent("Grace Hopper");
    });
  });

  describe("list/optional-parts", () => {
    const ALL = ["item", "media", "content", "label", "description", "meta", "actions"];

    it("needs nothing but a label", () => {
      render(List, { props: { items: LABELS.slice(0, 1), label: "Members" } });
      expect(parts(screen.getByRole("list"))).toEqual(["item", "content", "label"]);
    });

    it.each(["media", "description", "meta", "actions"])("leaves no element for the %s when it isn't given", (missing) => {
      const { href: _href, ...ada } = PEOPLE[0]!;
      const slots = Object.fromEntries(Object.entries(FULL.slots).filter(([name]) => name !== missing));
      render(List, { props: { items: [{ ...ada, [missing]: undefined }], label: "Members" }, slots });
      expect(parts(screen.getByRole("list"))).toEqual(ALL.filter((name) => name !== missing));
    });
  });

  describe("list/reading-order", () => {
    it("has a row's parts in the order they show", () => {
      render(List, FULL);
      const [first] = screen.getAllByRole("listitem");
      expect(parts(first!)).toEqual(["media", "content", "label", "link", "description", "meta", "actions"]);
      expect(first).toHaveTextContent("Ada LovelaceMathematicianOwnerMessage Ada LovelaceRemove Ada Lovelace");
    });
  });

  describe("list/deterministic-dom", () => {
    it("renders the same markup each time, on the server too", async () => {
      const markup = () => renderToString(createSSRApp({ render: () => h(List, FULL.props, FULL.slots) }));
      const server = await markup();
      expect(await markup()).toBe(server);
      const { container } = render(List, FULL);
      // Vue's own comments aren't part of the list's markup, and neither is the order of its attributes.
      const tree = (html: string) => {
        const root = document.createElement("div");
        root.innerHTML = html.replaceAll(/<!--.*?-->/gs, "");
        return root;
      };
      expect(tree(server).isEqualNode(tree(container.innerHTML))).toBe(true);
      expect(server).not.toMatch(/\sid=/);
    });
  });

  describe("list/data-attributes", () => {
    it("has its size on the list, and marks the current row alone", async () => {
      const { rerender } = render(List, FULL);
      const list = screen.getByRole("list");
      expect(list).toHaveAttribute("data-size", "md");
      expect([...list.children].map((row) => row.hasAttribute("data-current"))).toEqual([false, true, false]);
      await rerender({ size: "lg", current: undefined });
      expect(list).toHaveAttribute("data-size", "lg");
      expect(list.querySelector("[data-current]")).toBeNull();
    });
  });

  // Moving focus and saying the count are the page's part, so these press the buttons of the two pages above.
  describe("the page around it", () => {
    it("list/load-more-focus: moves focus to the first new row's link, with the button there or gone", async () => {
      const user = userEvent.setup();
      render(FilesPage);
      await user.tab();
      while (document.activeElement?.tagName !== "BUTTON") {
        await user.tab();
      }
      await user.keyboard("{Enter}");
      expect(screen.getByRole("link", { name: "Engine.svg" })).toHaveFocus();

      screen.getByRole("button", { name: "Load more" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("link", { name: "Notes.md" })).toHaveFocus();
      expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
    });

    it("list/load-more-announced: says how many rows there are, once for each load", async () => {
      const user = userEvent.setup();
      render(FilesPage);
      const status = screen.getByText("3 of 8 files");
      expect(status).toHaveAttribute("role", "status");
      const said: Array<string | null> = [];
      const observer = new MutationObserver(() => said.push(status.textContent));
      observer.observe(status, { childList: true, characterData: true, subtree: true });

      await user.click(screen.getByRole("button", { name: "Load more" }));
      await user.click(screen.getByRole("button", { name: "Load more" }));
      await nextTick();
      observer.disconnect();
      expect(said).toEqual(["6 of 8 files", "8 of 8 files"]);
    });

    it("list/focus-after-removal: moves focus to the next row, the previous one, then the heading in the list's place", async () => {
      const user = userEvent.setup();
      render(ReviewersPage);
      screen.getByRole("button", { name: "Remove Alan Turing" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("button", { name: "Remove Grace Hopper" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("button", { name: "Remove Ada Lovelace" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("list")).toBeNull();
      expect(screen.getByRole("heading", { name: "No reviewers yet" })).toHaveFocus();
    });
  });
});
