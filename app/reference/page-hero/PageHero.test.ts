import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { createMemoryHistory, createRouter, RouterLink } from "vue-router";
import Button from "../button/Button.vue";
import PageHero from "./PageHero.vue";
import type { PageHeroProps } from "./PageHero.vue";
import source from "./PageHero.vue?raw";

const HEADING = "Programs for the Analytical Engine";
const FULL = {
  props: { heading: HEADING, orientation: "horizontal" } satisfies PageHeroProps,
  slots: {
    default: () => h("p", ["Write a program on cards. ", h("a", { href: "/cards" }, "See a card")]),
    eyebrow: () => "New",
    actions: () => [
      h(Button, { href: "/start" }, () => "Write a program"),
      h(Button, { href: "/tour", variant: "outline" }, () => "Take the tour"),
    ],
    media: () => h("img", { src: "/engine.png", alt: "", width: 960, height: 600 }),
  },
};

const hero = (container: Element) => container.querySelector<HTMLElement>(".page-hero")!;
const part = (container: Element, name: string) => hero(container).querySelector(`[data-slot="${name}"]`);
const parts = (container: Element) =>
  // The parts inside a Button are its own business.
  [...hero(container).querySelectorAll("[data-slot]:not(.button *)")].map((element) => element.getAttribute("data-slot"));

describe("PageHero", () => {
  it("page-hero/heading: has a real heading, named by its text alone", () => {
    render(PageHero, FULL);
    expect(screen.getByRole("heading", { name: HEADING })).toHaveTextContent(HEADING);
  });

  it("page-hero/heading-level: is an h1 by default, and the level it's given", async () => {
    const { rerender } = render(PageHero, { props: { heading: HEADING } });
    expect(screen.getByRole("heading", { level: 1 }).tagName).toBe("H1");

    for (const headingLevel of [1, 2, 3, 4, 5, 6] as const) {
      await rerender({ headingLevel });
      expect(screen.getByRole("heading", { level: headingLevel })).toHaveTextContent(HEADING);
    }
  });

  it("page-hero/eyebrow-not-heading: has the line above the heading as a paragraph, outside the heading", () => {
    const { container } = render(PageHero, FULL);
    expect(part(container, "eyebrow")!.tagName).toBe("P");
    expect(part(container, "eyebrow")).toHaveTextContent("New");
    expect(part(container, "eyebrow")!.nextElementSibling).toBe(screen.getByRole("heading"));
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  describe("page-hero/source-order", () => {
    it.each(["vertical", "horizontal"] as const)("has the text, the actions and then the media, when %s", (orientation) => {
      const { container } = render(PageHero, { ...FULL, props: { heading: HEADING, orientation } });
      expect(parts(container)).toEqual(["content", "headline", "eyebrow", "heading", "body", "actions", "media"]);
    });

    it("reaches the link in the text, then the actions from first to last", async () => {
      const user = userEvent.setup();
      render(PageHero, FULL);
      for (const name of ["See a card", "Write a program", "Take the tour"]) {
        await user.tab();
        expect(screen.getByRole("link", { name })).toHaveFocus();
      }
    });

    // jsdom has no layout, so this reads the stylesheet for the ways CSS has to move a part.
    it("has no style that moves a part", () => {
      const styles = source.slice(source.indexOf("<style"));
      expect(styles).toContain("flex-flow: row wrap");
      expect(styles).not.toMatch(/\border:|-reverse|\bposition:|\bfloat:|grid-(?:area|row|column|template)|\b(?:translate|transform):/);
    });
  });

  it("page-hero/no-landmark: has no landmark role until the app names it", () => {
    const { container } = render({
      render: () => [h(PageHero, FULL.props, FULL.slots), h(PageHero, { heading: "Second", "aria-label": "Introduction" })],
    });
    expect(hero(container).tagName).toBe("SECTION");
    for (const attribute of ["role", "aria-label", "aria-labelledby", "title"]) {
      expect(hero(container)).not.toHaveAttribute(attribute);
    }
    expect(screen.getAllByRole("region")).toEqual([screen.getByRole("region", { name: "Introduction" })]);
  });

  describe("page-hero/attributes", () => {
    it("says how it's laid out, where its text is and its size", async () => {
      const { container, rerender } = render(PageHero, { props: { heading: HEADING } });
      expect({ ...hero(container).dataset }).toMatchObject({ orientation: "vertical", alignment: "center", size: "md" });

      await rerender({ alignment: "end", size: "lg" });
      expect({ ...hero(container).dataset }).toMatchObject({ orientation: "vertical", alignment: "end", size: "lg" });
    });

    it("has no alignment when horizontal, where it has no effect", () => {
      const { container } = render(PageHero, { props: { heading: HEADING, orientation: "horizontal", alignment: "end" } });
      expect(hero(container)).toHaveAttribute("data-orientation", "horizontal");
      expect(hero(container)).not.toHaveAttribute("data-alignment");
    });
  });

  it.each([
    ["eyebrow", ["content", "headline", "eyebrow", "heading"]],
    ["default", ["content", "headline", "heading", "body"]],
    ["actions", ["content", "headline", "heading", "actions"]],
    ["media", ["content", "headline", "heading", "media"]],
    [undefined, ["content", "headline", "heading"]],
  ])("page-hero/empty-parts: only renders the parts it's given, with %s filled", (slot, expected) => {
    const { container } = render(PageHero, { props: { heading: HEADING }, slots: slot ? { [slot]: () => "Text" } : {} });
    expect(parts(container)).toEqual(expected);
  });

  it("page-hero/no-script: is whole as the server sends it, with the markup it has in the browser", async () => {
    // Plain links, since this compares the hero's own markup, and not a Button's.
    const slots = { ...FULL.slots, actions: () => h("a", { href: "/start" }, "Write a program") };
    const server = document.createElement("div");
    server.innerHTML = await renderToString(createSSRApp({ render: () => h(PageHero, FULL.props, slots) }));
    const { container } = render(PageHero, { props: FULL.props, slots });

    // Leaves out what Vue adds for itself: its comments and its scoping attributes.
    const own = (html: string) => {
      const page = document.createElement("div");
      page.innerHTML = html.replaceAll(/<!--.*?-->| data-v-[\w-]+=""/g, "");
      return page;
    };
    expect(own(server.innerHTML).isEqualNode(own(container.innerHTML))).toBe(true);
    expect(parts(server)).toEqual(["content", "headline", "eyebrow", "heading", "body", "actions", "media"]);
    expect(server.querySelector("[style], [hidden], script")).toBeNull();
    expect(server.innerHTML).not.toMatch(/\bid=/);
  });

  // jsdom has no layout. In CSS, a percentage in the hero's own padding, margin or width is a part of its
  // container, which is wider than the hero in a flex row. In one of its children, it's a part of the hero.
  it("keeps its content in the middle by the hero's own width, and not its container's", () => {
    const styles = source.slice(source.indexOf("<style"));
    const own = [...styles.matchAll(/\n {2}\.page-hero(?:\[[^\]]+\])? \{([^}]*)\}/g)].map(([, rules]) => rules!);
    expect(own.join("")).toContain("padding-inline: var(--page-hero--padding-inline);");
    expect(own.join("").replaceAll(/\/\*.*?\*\//gs, "")).not.toMatch(/\b(?:padding|margin|width)[\w-]*:[^;]*%/);
    expect(styles).toMatch(/\.page-hero > \* \{[^}]*margin-inline: max\(0px, \(100% - var\(--page-hero--width\)\) \/ 2\);/);
    expect(styles).toMatch(/"horizontal"\] > \[data-slot="content"\] \{\s*margin-inline-end: 0;/);
    expect(styles).toMatch(/"horizontal"\] > \[data-slot="media"\] \{\s*margin-inline-start: auto;/);
  });

  it("gives the links in the text its own color, a router's too, and leaves a Button's alone", async () => {
    const component = { render: () => null };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component },
        { path: "/cards", component, children: [{ path: "new", component }] },
      ],
    });
    await router.push("/cards/new");
    const links = {
      plain: () => h("a", { href: "/" }, "plain"),
      router: () => h(RouterLink, { to: "/" }, () => "router"),
      parent: () => h(RouterLink, { to: "/cards" }, () => "parent"),
      current: () => h(RouterLink, { to: "/cards/new" }, () => "current"),
    };
    render(PageHero, {
      props: { heading: HEADING },
      slots: {
        default: () => [
          ...Object.values(links).map((link) => link()),
          h(Button, { href: "/" }, () => "button"),
          h(RouterLink, { to: "/cards/new", class: "button" }, () => "router button"),
        ],
      },
      global: { plugins: [router] },
    });
    const selector = source.match(/\[data-slot="body"\]\s+:deep\((a.*)\) \{\s*color: var\(--page-hero--color\);/)![1]!;
    const colored = screen.getAllByRole("link").filter((link) => link.matches(selector));
    expect(colored.map((link) => link.textContent)).toEqual(Object.keys(links));
  });

  it("puts classes, attributes, listeners and refs on its root", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const instance = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () => h(PageHero, { ref: instance, id: "top", class: "home", lang: "de", heading: "Programme", onClick }),
    });
    expect(hero(container)).toHaveAttribute("id", "top");
    expect(hero(container)).toHaveAttribute("lang", "de");
    expect(hero(container)).toHaveClass("page-hero", "home");
    expect(instance.value?.$el).toBe(hero(container));
    await user.click(screen.getByRole("heading"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("warns in development about an empty heading, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(PageHero, FULL);
      expect(warn).not.toHaveBeenCalled();

      render(PageHero, { props: { heading: " " } });
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("[PageHero] has no heading"), expect.any(HTMLElement));
    } finally {
      warn.mockRestore();
    }
  });
});
