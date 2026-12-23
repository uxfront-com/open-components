import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Link from "../link/Link.vue";
import Breadcrumb from "./Breadcrumb.vue";
import type { BreadcrumbItem } from "./Breadcrumb.vue";

const items: Array<BreadcrumbItem> = [
  { label: "Home", href: "/" },
  { label: "Electronics", href: "/electronics" },
  { label: "Audio", href: "/audio" },
  { label: "Headphones", href: "/headphones" },
  { label: "Studio One", href: "/studio-one" },
];
const labels = items.map((item) => item.label);

const textOf = (elements: Iterable<Element>) => [...elements].map((element) => element.textContent);
const collapsedIn = (root: Element) => textOf(root.querySelectorAll("details a"));
const visibleIn = (root: Element) =>
  textOf([...root.querySelectorAll("a")].filter((link) => !link.closest("details")));

describe("Breadcrumb", () => {
  it("breadcrumb/named-landmark: is a navigation named Breadcrumb, or in your own words", () => {
    render({
      render: () => [
        h(Breadcrumb, { items }),
        h(Breadcrumb, { items, label: "Brotkrumen" }),
        h("h2", { id: "place" }, "Where you are"),
        h(Breadcrumb, { items, "aria-labelledby": "place" }),
      ],
    });

    const [first, second, third] = screen.getAllByRole("navigation");
    expect(first!.tagName).toBe("NAV");
    expect(first).toHaveAccessibleName("Breadcrumb");
    expect(second).toHaveAccessibleName("Brotkrumen");
    expect(third).toHaveAccessibleName("Where you are");
  });

  it("breadcrumb/ordered-list: puts the steps in an ordered list that Safari keeps as one, collapsed or not", () => {
    const { container } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const lists = [...container.querySelectorAll("[data-slot='list']")];
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
      expect([...list.children].every((child) => child.tagName === "LI")).toBe(true);
    }
  });

  it.each([undefined, 3])("breadcrumb/steps-are-links: makes every step a Link with its href, with maxItems at %s", (maxItems) => {
    const { container } = render(Breadcrumb, { props: { items, maxItems } });

    const links = [...container.querySelectorAll("a")];
    expect(textOf(links)).toEqual(labels);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(items.map((item) => item.href));
    expect(links.every((link) => link.matches("a.link[data-variant='standalone']"))).toBe(true);
  });

  it("breadcrumb/current-page: marks the last step alone, which keeps its href", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const current = () => [...container.querySelectorAll("[aria-current]")];
    expect(textOf(current())).toEqual(["Studio One"]);
    expect(current()[0]).toHaveAttribute("aria-current", "page");
    expect(current()[0]).toHaveAttribute("href", "/studio-one");

    // A router that keeps the trail on the page only changes its steps.
    await rerender({ items: items.slice(0, 4), maxItems: 3 });
    expect(textOf(current())).toEqual(["Headphones"]);
    await rerender({ items: items.slice(0, 1) });
    expect(textOf(current())).toEqual(["Home"]);
  });

  it("breadcrumb/silent-separators: hides a separator before every step but the first", () => {
    const { container } = render(Breadcrumb, {
      props: { items, maxItems: 3 },
      slots: { separator: () => "/" },
    });

    const separators = [...container.querySelectorAll("[data-slot='separator']")];
    // One before each of the four steps after the first, and one before the button.
    expect(textOf(separators)).toEqual(["/", "/", "/", "/", "/"]);
    expect(separators.every((separator) => separator.getAttribute("aria-hidden") === "true")).toBe(true);
    const [first, ...others] = container.querySelectorAll("li");
    expect(first!.firstElementChild!.tagName).toBe("A");
    expect(others.every((step) => step.firstElementChild!.matches("[data-slot='separator']"))).toBe(true);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAccessibleName("Home");
  });

  it("breadcrumb/collapsed-steps: puts them behind a native button with a name, closed at first", () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    const trigger = details.firstElementChild!;
    expect(trigger.tagName).toBe("SUMMARY");
    expect(trigger).toHaveAttribute("aria-label", "More pages");
    // The steps come right after their button, so that's where focus goes next.
    expect(textOf(trigger.nextElementSibling!.querySelectorAll("a"))).toEqual(["Electronics", "Audio"]);

    return rerender({ items, maxItems: 3, moreLabel: "Weitere Seiten" }).then(() => {
      expect(trigger).toHaveAttribute("aria-label", "Weitere Seiten");
    });
  });

  it("breadcrumb/collapsed-steps: has every step in the server's HTML, before any script runs", async () => {
    const html = await renderToString(createSSRApp(Breadcrumb, { items, maxItems: 3 }));

    const page = document.createElement("div");
    page.innerHTML = html;
    expect(textOf(page.querySelectorAll("a"))).toEqual(labels);
    expect(collapsedIn(page)).toEqual(["Electronics", "Audio"]);
  });

  it("breadcrumb/collapsed-ends: keeps the first step, the parent and the current page", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 3 } });

    expect(visibleIn(container)).toEqual(["Home", "Headphones", "Studio One"]);
    await rerender({ items, maxItems: 4 });
    expect(visibleIn(container)).toEqual(["Home", "Audio", "Headphones", "Studio One"]);
    expect(collapsedIn(container)).toEqual(["Electronics"]);
  });

  it.each([-1, 0, 1, 2])("breadcrumb/collapsed-ends: shows two steps at the least, with maxItems at %i", (maxItems) => {
    const { container } = render(Breadcrumb, { props: { items, maxItems } });

    expect(visibleIn(container)).toEqual(["Home", "Studio One"]);
    expect(collapsedIn(container)).toEqual(["Electronics", "Audio", "Headphones"]);
  });

  it.each([undefined, 5, 6, Number.POSITIVE_INFINITY, Number.NaN])(
    "breadcrumb/collapsed-ends: collapses nothing when the trail isn't longer, with maxItems at %s",
    (maxItems) => {
      const { container } = render(Breadcrumb, { props: { items, maxItems } });

      expect(container.querySelector("details")).toBeNull();
      expect(visibleIn(container)).toEqual(labels);
    },
  );

  it("breadcrumb/root-element: renders the nav itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onFocusin = vi.fn();
    const trail = ref<{ $el: HTMLElement }>();
    render({
      render: () => h(Breadcrumb, { ref: trail, id: "trail", class: "page-trail", lang: "en", items, onFocusin }),
    });

    const root = screen.getByRole("navigation");
    expect(root).toHaveClass("breadcrumb", "page-trail");
    expect(root).toHaveAttribute("id", "trail");
    expect(root).toHaveAttribute("lang", "en");
    expect(trail.value?.$el).toBe(root);
    await user.tab();
    expect(onFocusin).toHaveBeenCalledTimes(1);
  });

  it("breadcrumb/router-links: hands each step to the item slot, and the click to your router", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn((event: MouseEvent) => event.preventDefault());
    const seen: Array<[string, boolean]> = [];
    const { container } = render(Breadcrumb, {
      props: { items, maxItems: 3 },
      slots: {
        item: ({ item, current }: { item: BreadcrumbItem; current: boolean }) => {
          seen.push([item.label, current]);
          return h(Link, {
            variant: "standalone",
            label: item.label,
            href: item.href,
            "aria-current": current ? "page" : undefined,
            onClick: navigate,
          });
        },
      },
    });

    expect(seen).toEqual(labels.map((label) => [label, label === "Studio One"]));
    expect(textOf(container.querySelectorAll("a"))).toEqual(labels);
    expect(textOf(container.querySelectorAll("[aria-current='page']"))).toEqual(["Studio One"]);
    await user.click(screen.getByRole("link", { name: "Headphones" }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0]![0]).toBeInstanceOf(MouseEvent);
  });

  it("breadcrumb/role-and-name: is found by its role and name, and so are its links", () => {
    render({
      render: () => [
        h("nav", { "aria-label": "Main" }, h("a", { href: "/audio" }, "Audio")),
        h(Breadcrumb, { items }),
      ],
    });

    const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
    for (const { label, href } of items) {
      expect(within(trail).getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });

  it("breadcrumb/deterministic-dom: renders the same markup every time, and parts only when needed", () => {
    const html = (props: { items: Array<BreadcrumbItem>; maxItems?: number }) =>
      render(Breadcrumb, { props }).container.innerHTML;

    const collapsed = html({ items, maxItems: 3 });
    expect(html({ items, maxItems: 3 })).toBe(collapsed);
    expect(collapsed).not.toMatch(/\bid=/);
    expect(html({ items })).not.toContain("details");
    expect(html({ items: items.slice(0, 1) })).not.toContain("separator");
  });

  it("breadcrumb/data-attributes: marks its parts with data-slot, and mirrors its size and color", async () => {
    const { container, rerender } = render(Breadcrumb, { props: { items, maxItems: 4 } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).toHaveAttribute("data-color", "primary");
    const slots = new Set([...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot")));
    // `label` is the Link's own.
    expect([...slots]).toEqual(["list", "item", "label", "separator", "more", "trigger"]);

    await rerender({ items, size: "sm", color: "neutral" });
    expect(root).toHaveAttribute("data-size", "sm");
    expect(root).toHaveAttribute("data-color", "neutral");
    expect([...root.querySelectorAll("a")].every((link) => link.dataset.color === "neutral")).toBe(true);
  });
});
