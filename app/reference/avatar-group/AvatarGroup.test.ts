import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Avatar from "../avatar/Avatar.vue";
import AvatarGroup from "./AvatarGroup.vue";
import type { AvatarGroupPerson, AvatarGroupProps } from "./AvatarGroup.vue";

// jsdom has no Popover API, so these stand in for the parts the group relies on: a
// `popovertarget` button that opens and closes its panel, `beforetoggle` and `toggle`, and
// Escape. The Popover's own tests cover the rest of it.
const open = new Set<HTMLElement>();

function toggle(el: HTMLElement, newState: "open" | "closed", source: Element | null = null) {
  el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState, source }));
  if (newState === "open") {
    open.add(el);
  } else {
    open.delete(el);
  }
  // jsdom hides every popover and can't match :popover-open, which shows an open one.
  el.style.display = newState === "open" ? "flex" : "";
  el.dispatchEvent(Object.assign(new Event("toggle"), { newState, source }));
}

beforeAll(() => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    if (!open.has(this)) {
      toggle(this, "open");
    }
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    if (open.has(this)) {
      toggle(this, "closed");
    }
  };
  document.addEventListener("click", (event) => {
    const invoker = (event.target as Element).closest<HTMLElement>("[popovertarget]");
    const target = invoker && document.getElementById(invoker.getAttribute("popovertarget")!);
    if (target) {
      toggle(target, open.has(target) ? "closed" : "open", invoker);
    }
  });
});

afterEach(() => open.clear());

const NAMES = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Katherine Johnson",
  "Edsger Dijkstra",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Tim Berners-Lee",
];
const slug = (name: string) => name.split(" ")[0]!.toLowerCase();
const PEOPLE: Array<AvatarGroupPerson> = NAMES.map((name) => ({ value: slug(name), name }));
const LINKED: Array<AvatarGroupPerson> = PEOPLE.map((person) => ({ ...person, href: `/people/${person.value}` }));

const root = (container: Element) => container.querySelector<HTMLElement>(".avatar-group")!;
const all = (container: Element, slot: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)];
const faces = (container: Element) => all(container, "item").map((item) => item.querySelector(".avatar")!.getAttribute("aria-label"));

// A page whose people change, with a button after the group.
function page(props: Partial<AvatarGroupProps> = {}) {
  const people = ref(props.people ?? LINKED);
  const result = render({
    render: () => [
      h(AvatarGroup, { label: "Team", ...props, people: people.value }),
      h("button", { type: "button" }, "Invite"),
    ],
  });
  const change = async (next: Array<AvatarGroupPerson>) => {
    people.value = next;
    await nextTick();
  };
  const leave = (...names: Array<string>) => change(people.value.filter((person) => !names.includes(person.value)));
  return { ...result, people, change, leave };
}

const link = (name: string) => screen.getByRole("link", { name });

describe("AvatarGroup", () => {
  it("avatar-group/list: is a named list with one item for each face shown", () => {
    render(AvatarGroup, { props: { people: PEOPLE, label: "Team" } });

    const list = screen.getByRole("list", { name: "Team" });
    expect(list.tagName).toBe("UL");
    // Safari drops the role of a list without bullets, unless it's set.
    expect(list).toHaveAttribute("role", "list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    // The count comes after the list, so the list counts the faces alone.
    expect(within(list).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+3 more people" }).previousElementSibling).toBe(list);
  });

  it("avatar-group/face-name: names each face by the person, with their status's word", () => {
    render(AvatarGroup, {
      props: {
        label: "Team",
        people: [
          { value: "ada", name: "Ada Lovelace", initials: "AL", status: "away" },
          { value: "grace", name: "Grace Hopper", status: "online", statusLabel: "En ligne", href: "/people/grace" },
          { value: "alan", name: "Alan Turing" },
        ],
      },
    });

    expect(screen.getByRole("img", { name: "Ada Lovelace, Away" })).toBeInTheDocument();
    expect(link("Grace Hopper, En ligne")).toHaveAttribute("href", "/people/grace");
    expect(screen.getByRole("img", { name: "Alan Turing" })).toBeInTheDocument();
  });

  it("avatar-group/face-name: shows each person's photo, over their initials", () => {
    const ada = { value: "ada", name: "Ada Lovelace", src: "/ada.png", srcset: "/ada@2x.png 2x", initials: "AL" };
    render(AvatarGroup, { props: { label: "Team", people: [ada] } });

    const face = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(face.querySelector("img")).toHaveAttribute("src", "/ada.png");
    expect(face.querySelector("img")).toHaveAttribute("srcset", "/ada@2x.png 2x");
    expect(face).toHaveTextContent("AL");
  });

  describe("avatar-group/count-name", () => {
    it.each([
      ["a button", {}, "button"],
      ["a link", { countHref: "/team" }, "link"],
      ["plain text", { plain: true }, "img"],
    ] as const)("shows +3 and says 3 more people, as %s", (_, props, role) => {
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", ...props } });
      expect(screen.getByRole(role, { name: "+3 more people" })).toHaveTextContent(/^\+3$/);
    });

    it("says one person in the singular, and takes other languages' words", async () => {
      const { rerender } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", max: 7 } });
      expect(screen.getByRole("button", { name: "+1 more person" })).toHaveTextContent("+1");

      await rerender({ max: 6, peopleLabel: "+{count} weitere Personen ({count})" });
      expect(screen.getByRole("button", { name: "+2 weitere Personen (2)" })).toBeInTheDocument();
    });
  });

  describe("avatar-group/count-true", () => {
    it.each([
      ["8 people", { people: PEOPLE }, 5, "+3"],
      ["max 2", { people: PEOPLE, max: 2 }, 2, "+6"],
      ["a total past the people given", { people: PEOPLE, total: 248 }, 5, "+243"],
      ["a total under the people given", { people: PEOPLE, total: 3 }, 5, "+3"],
      ["nobody loaded but the faces", { people: PEOPLE.slice(0, 3), total: 10 }, 3, "+7"],
      ["max 0, which still shows one", { people: PEOPLE, max: 0 }, 1, "+7"],
      ["max -4", { people: PEOPLE, max: -4 }, 1, "+7"],
      ["max 2.9", { people: PEOPLE, max: 2.9 }, 2, "+6"],
    ])("adds up to everyone with %s", (_, props, shown, text) => {
      const { container } = render(AvatarGroup, { props: { label: "Team", ...props } });
      expect(all(container, "item")).toHaveLength(shown);
      expect(all(container, "count").map((count) => count.textContent)).toEqual([text]);
    });

    it.each([
      ["5 people", { people: PEOPLE.slice(0, 5) }],
      ["one person", { people: PEOPLE.slice(0, 1) }],
      ["nobody", { people: [] }],
      ["no limit", { people: PEOPLE, max: Number.POSITIVE_INFINITY }],
    ])("has no count and no panel with %s", (_, props) => {
      const { container } = render(AvatarGroup, { props: { label: "Team", ...props } });
      expect(all(container, "item")).toHaveLength(props.people.length);
      expect(all(container, "count")).toEqual([]);
      expect(container.querySelector("[popover]")).toBeNull();
    });
  });

  describe("avatar-group/hidden-names", () => {
    it("opens a list of the hidden names with the keyboard, and Tab reaches each one", async () => {
      const user = userEvent.setup();
      page();
      screen.getByRole("button", { name: "+3 more people" }).focus();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      await user.keyboard("{Enter}");
      const panel = screen.getByRole("dialog", { name: "+3 more people" });
      expect(within(panel).getAllByRole("listitem").map((row) => row.textContent)).toEqual(NAMES.slice(5));
      // The Popover moves focus to the first name. Its own tests cover that.
      for (const name of NAMES.slice(5)) {
        expect(within(panel).getByRole("link", { name })).toHaveFocus();
        expect(link(name)).toHaveAttribute("href", `/people/${slug(name)}`);
        await user.tab();
      }
    });

    it("opens on a press, never on hover, and lists names without links as text", async () => {
      const user = userEvent.setup();
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", closeLabel: "Schließen" } });
      const count = screen.getByRole("button", { name: "+3 more people" });

      await user.hover(count);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await user.click(count);
      const panel = screen.getByRole("dialog");
      expect(within(panel).getAllByRole("listitem").map((row) => row.textContent)).toEqual(NAMES.slice(5));
      expect(within(panel).queryByRole("link")).not.toBeInTheDocument();
      expect(within(panel).getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    });

    it("says how many people it has no names for, in words of their own", async () => {
      const user = userEvent.setup();
      const { container, rerender } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", total: 248 } });
      await user.click(screen.getByRole("button", { name: "+243 more people" }));
      expect(all(container, "row")).toHaveLength(3);
      expect(all(container, "rest").map((line) => line.textContent)).toEqual(["and 240 more"]);
      expect(all(container, "rows")[0]!.lastElementChild).toBe(all(container, "rest")[0]);

      await rerender({ restLabel: "und {count} weitere" });
      expect(all(container, "rest").map((line) => line.textContent)).toEqual(["und 240 weitere"]);
    });

    it("says it opens a dialog, and never submits a form it's in", () => {
      const { container } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team" } });
      const count = screen.getByRole("button", { name: "+3 more people" });
      expect(count).toHaveAttribute("aria-haspopup", "dialog");
      expect(count).toHaveAttribute("type", "button");
      // Safari drops the role of a list without bullets here too.
      expect(all(container, "rows")[0]).toHaveAttribute("role", "list");
    });

    it("goes to the page with everyone when the count is a link, even with plain", () => {
      render(AvatarGroup, { props: { people: PEOPLE, label: "Team", countHref: "/team", plain: true } });
      expect(link("+3 more people")).toHaveAttribute("href", "/team");
    });

    it("has no panel when the count is a link or plain text", () => {
      for (const props of [{ countHref: "/team" }, { plain: true }]) {
        const { container, unmount } = render(AvatarGroup, { props: { people: PEOPLE, label: "Team", ...props } });
        expect(container.querySelector("[popover], button")).toBeNull();
        unmount();
      }
    });
  });

  it("avatar-group/order: keeps the people's order in the markup and in Tab, with the first face on top", async () => {
    const user = userEvent.setup();
    const { container } = page();
    expect(faces(container)).toEqual(NAMES.slice(0, 5));
    expect(all(container, "item").map((item) => item.style.getPropertyValue("--avatar-group--level"))).toEqual(["5", "4", "3", "2", "1"]);

    for (const name of NAMES.slice(0, 5)) {
      await user.tab();
      expect(link(name)).toHaveFocus();
    }
    await user.tab();
    expect(screen.getByRole("button", { name: "+3 more people" })).toHaveFocus();
    // The closed panel holds no stops.
    await user.tab();
    expect(screen.getByRole("button", { name: "Invite" })).toHaveFocus();
  });

  it("avatar-group/one-look: gives every face the group's size, shape, variant and color, and lets a person keep a color", () => {
    const { container } = render(AvatarGroup, {
      props: {
        label: "Team",
        people: [PEOPLE[0]!, { ...PEOPLE[1]!, color: "dark" }, LINKED[2]!],
        size: "lg",
        shape: "square",
        variant: "solid",
        color: "primary",
      },
    });
    const looks = [...container.querySelectorAll<HTMLElement>(".avatar")].map(({ dataset }) => [dataset.size, dataset.shape, dataset.variant, dataset.color]);
    expect(looks).toEqual([
      ["lg", "square", "solid", "primary"],
      ["lg", "square", "solid", "dark"],
      ["lg", "square", "solid", "primary"],
    ]);
  });

  describe("avatar-group/focus-kept", () => {
    it("moves from a face that's gone to the one now in its place", async () => {
      const { leave } = page();
      link("Grace Hopper").focus();
      await leave("grace");
      expect(link("Alan Turing")).toHaveFocus();
    });

    it("moves to the count when no face is left after it, then to the face before", async () => {
      const { leave } = page({ people: LINKED.slice(0, 3), total: 10 });
      link("Alan Turing").focus();
      await leave("alan");
      expect(screen.getByRole("button", { name: "+8 more people" })).toHaveFocus();
    });

    it("moves to the face before when there's no count either", async () => {
      const { leave } = page({ people: LINKED.slice(0, 3) });
      link("Alan Turing").focus();
      await leave("alan");
      expect(link("Grace Hopper")).toHaveFocus();
    });

    it("moves from a name in the panel to the next, then the one before, then the count", async () => {
      const user = userEvent.setup();
      const { container, leave } = page({ total: 20 });
      await user.click(screen.getByRole("button", { name: "+15 more people" }));
      const rows = () => all(container, "row").map((row) => row.querySelector("a")!);
      rows()[1]!.focus();

      await leave("margaret");
      expect(rows().map((row) => row.textContent)).toEqual(["Linus Torvalds", "Tim Berners-Lee"]);
      expect(rows()[1]).toHaveFocus();
      await leave("tim");
      expect(rows()[0]).toHaveFocus();
      await leave("linus");
      expect(screen.getByRole("button", { name: "+15 more people" })).toHaveFocus();
    });

    it("moves to the last face when the count goes, with focus on it or in its panel", async () => {
      const user = userEvent.setup();
      const { leave, change } = page();
      screen.getByRole("button", { name: "+3 more people" }).focus();
      await leave("linus", "margaret", "tim");
      expect(link("Edsger Dijkstra")).toHaveFocus();

      await change(LINKED);
      await user.click(screen.getByRole("button", { name: "+3 more people" }));
      screen.getByRole("button", { name: "Close" }).focus();
      await leave("linus", "margaret", "tim");
      expect(link("Edsger Dijkstra")).toHaveFocus();
    });

    it("moves to the list when nothing left can take focus, until it leaves", async () => {
      const user = userEvent.setup();
      const { change } = page({ people: LINKED.slice(0, 1) });
      link("Ada Lovelace").focus();
      await change([]);
      const list = screen.getByRole("list", { name: "Team" });
      expect(list).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Invite" })).toHaveFocus();
      expect(list).not.toHaveAttribute("tabindex");
    });

    it("stays on a face that only changed places, and when someone else comes or goes", async () => {
      const { change, leave } = page();
      const ada = link("Ada Lovelace");
      ada.focus();
      await leave("grace");
      expect(ada).toHaveFocus();
      await change([LINKED[2]!, LINKED[3]!, LINKED[0]!]);
      expect(link("Ada Lovelace")).toBe(ada);
      expect(ada).toHaveFocus();
    });

    it("leaves focus where your app puts it in the same change", async () => {
      const people = ref(LINKED);
      render({
        render: () => [
          h("button", { type: "button", onVnodeUpdated: ({ el }) => (el as HTMLElement).focus() }, "Undo"),
          h(AvatarGroup, { label: "Team", people: people.value }),
        ],
      });
      screen.getByRole("link", { name: "Ada Lovelace" }).focus();
      people.value = LINKED.slice(1);
      await nextTick();
      expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
    });

    it("never takes focus that was elsewhere, or nowhere", async () => {
      const { leave } = page();
      const invite = screen.getByRole("button", { name: "Invite" });
      invite.focus();
      await leave("ada");
      expect(invite).toHaveFocus();

      // Someone was on a face, then pressed an empty part of the page.
      const grace = link("Grace Hopper");
      grace.focus();
      grace.blur();
      await leave("grace");
      expect(document.body).toHaveFocus();
    });
  });

  it("avatar-group/quiet-changes: announces nobody who comes or goes", async () => {
    const { container, leave, change } = page();
    await leave("ada");
    await change(LINKED);
    const live = '[aria-live], [role="status"], [role="alert"], [role="log"]';
    expect(container.querySelector(live)).toBeNull();
    // The panel's close Button prepares the page's shared live region, and nothing speaks through it.
    expect([...document.querySelectorAll(live)].map((region) => region.textContent).join("")).toBe("");
  });

  it("avatar-group/root-element: puts attributes and listeners on the root, and the name on the list", () => {
    const onClick = vi.fn();
    const { container } = render({
      render: () => [
        h("h2", { id: "team-heading" }, "Team"),
        h(AvatarGroup, { people: PEOPLE, id: "team", class: "mine", "aria-labelledby": "team-heading", "aria-describedby": "team-note", onClick }),
      ],
    });
    expect(root(container)).toHaveAttribute("id", "team");
    expect(root(container)).toHaveClass("avatar-group", "mine");
    expect(root(container)).not.toHaveAttribute("aria-labelledby");
    expect(screen.getByRole("list", { name: "Team" })).toHaveAttribute("aria-labelledby", "team-heading");
    expect(root(container)).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("list", { name: "Team" })).toHaveAttribute("aria-describedby", "team-note");
    screen.getByRole("img", { name: "Ada Lovelace" }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("avatar-group/own-face: draws a face with the person slot, in its place and at its level", () => {
    const { container } = render(AvatarGroup, {
      props: { people: PEOPLE, label: "Team", max: 2 },
      slots: {
        person: ({ person }: { person: AvatarGroupPerson }) =>
          h("a", { href: `#${person.value}`, class: "router-link" }, h(Avatar, { alt: person.name })),
      },
    });
    const items = all(container, "item");
    expect(items.map((item) => item.firstElementChild!.className)).toEqual(["router-link", "router-link"]);
    expect(items.map((item) => item.style.getPropertyValue("--avatar-group--level"))).toEqual(["2", "1"]);
    expect(link("Ada Lovelace")).toHaveAttribute("href", "#ada");
  });

  it("avatar-group/dev-warnings: warns when the list has no name, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render({
      render: () => [
        h(AvatarGroup, { people: PEOPLE, label: "Team" }),
        h(AvatarGroup, { people: PEOPLE, "aria-labelledby": "heading" }),
        h(AvatarGroup, { people: PEOPLE, "aria-label": "Team" }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();
    render(AvatarGroup, { props: { people: PEOPLE } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.anything());
    warn.mockRestore();
  });

  describe("avatar-group/deterministic-dom", () => {
    it("renders the same markup each time on the server, with a panel only when people are hidden", async () => {
      const html = (props: AvatarGroupProps) => renderToString(createSSRApp(AvatarGroup, props as never));
      const props: AvatarGroupProps = { people: LINKED, label: "Team" };
      expect(await html(props)).toBe(await html(props));
      expect(await html({ ...props, max: 8 })).not.toMatch(/popover|data-slot="count"/);
    });

    it("gives two groups on one page panels of their own", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () => [
          h(AvatarGroup, { people: PEOPLE, label: "Team" }),
          h(AvatarGroup, { people: PEOPLE, label: "Reviewers", max: 6 }),
        ],
      });
      const ids = [...container.querySelectorAll("[popover]")].map(({ id }) => id);
      expect(new Set(ids).size).toBe(2);
      await user.click(screen.getByRole("button", { name: "+2 more people" }));
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(screen.getByRole("dialog", { name: "+2 more people" })).toBeInTheDocument();
    });
  });

  it("avatar-group/data-attributes: marks each part with data-slot, and the size and shape on the root", () => {
    const { container } = render(AvatarGroup, { props: { people: LINKED, label: "Team", total: 9, size: "sm", shape: "square" } });
    expect(root(container)).toHaveAttribute("data-size", "sm");
    expect(root(container)).toHaveAttribute("data-shape", "square");
    // The parts of an Avatar and of a Popover are their own business.
    const own = [...root(container).querySelectorAll('[data-slot]:not(.avatar *, .popover > *, .popover > [data-slot="header"] *)')];
    expect([...new Set(own.map((part) => part.getAttribute("data-slot")))]).toEqual(["list", "item", "link", "count", "rows", "row", "rest"]);
  });
});
