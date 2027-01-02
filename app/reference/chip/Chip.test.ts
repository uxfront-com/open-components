import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Chip from "./Chip.vue";

const bell = () => h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, [h("path", { d: "M6 8h12" })]);
const button = (name: string) => () => h("button", { type: "button", "aria-label": name }, [bell()]);
const indicator = (container: Element) => container.querySelector("[data-slot='indicator']");

// jsdom has no layout, so what only shows in a browser is read from the stylesheet.
const styles = readFileSync("app/reference/chip/Chip.vue", "utf8")
  .split("<style scoped>")[1]!
  .replaceAll(/\/\*[\s\S]*?\*\//g, "");

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
});

describe("chip/nothing-to-show", () => {
  it("shows its label, a dot without one, and no indicator with neither", async () => {
    const { container, rerender } = render(Chip, {
      props: { label: "5", dot: true },
      slots: { default: button("Notifications, 5 unread") },
    });
    expect(indicator(container)).toHaveTextContent(/^5$/);
    expect(indicator(container)).not.toHaveAttribute("data-dot");

    await rerender({ label: "", dot: true });
    expect(indicator(container)).toBeEmptyDOMElement();
    expect(indicator(container)).toHaveAttribute("data-dot", "");

    await rerender({ label: "", dot: false });
    expect(indicator(container)).not.toBeInTheDocument();
    await rerender({ label: undefined, dot: false });
    expect(indicator(container)).not.toBeInTheDocument();
  });
});

describe("chip/keeps-what-it-marks", () => {
  it("keeps the same button, with its focus, as the count clears and comes back", async () => {
    const { container, rerender } = render(Chip, {
      props: { label: "5" },
      slots: { default: button("Notifications, 5 unread") },
    });
    const marked = screen.getByRole("button");
    marked.focus();

    await rerender({ label: "" });
    expect(indicator(container)).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toBe(marked);
    expect(marked).toHaveFocus();

    await rerender({ label: "99+" });
    expect(indicator(container)).toHaveTextContent(/^99\+$/);
    expect(screen.getByRole("button")).toBe(marked);
    expect(marked).toHaveFocus();
  });
});

describe("chip/press-through", () => {
  it("takes no presses, so they go to what's under it", () => {
    expect(styles).toMatch(/\[data-slot="indicator"\] \{[^}]*pointer-events: none;/);
  });
});

describe("chip/not-focusable", () => {
  it("adds no stop of its own to the tab order", async () => {
    const user = userEvent.setup();
    const { container } = render(Chip, { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } });

    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(container.querySelector("[tabindex]")).not.toBeInTheDocument();
  });
});

describe("chip/mirrors-in-rtl", () => {
  it("is placed by its start and end alone, with no left, right or translate", () => {
    expect(styles).not.toMatch(/\b(left|right|translate)\b/);
    for (const [block, inline] of [["start", "start"], ["start", "end"], ["end", "start"], ["end", "end"]]) {
      const position = `${block === "start" ? "top" : "bottom"}-${inline}`;
      const rules = [...styles.matchAll(new RegExp(`\\[data-position="${position}"\\] \\{([^}]*)\\}`, "g"))];
      expect(rules).toHaveLength(2);
      for (const [, body] of rules) {
        expect(body!.match(/inset-[a-z-]+/g)).toEqual([`inset-block-${block}`, `inset-inline-${inline}`]);
      }
    }
  });
});

describe("chip/on-the-edge", () => {
  const CORNERS = ["top-start", "top-end", "bottom-start", "bottom-end"];
  // How far in from its box a rounded corner's curve is on the diagonal, as a part of the radius.
  const CURVE = 1 - Math.SQRT1_2;
  const insets = (selector: string) => {
    const rule = styles.split(`${selector} {`)[1]!.split("}")[0]!;
    return [...rule.matchAll(/inset-\S+: (.+);/g)].map((match) => match[1]!);
  };

  it("has its middle past the curve of the roundest Button", () => {
    const button = readFileSync("app/reference/button/Button.vue", "utf8");
    const radii = [...button.matchAll(/--button--radius: ([\d.]+)rem;/g)].map((match) => Number(match[1]));
    expect(radii.length).toBeGreaterThan(1);

    for (const corner of CORNERS) {
      const points = insets(`.chip > [data-position="${corner}"]`);
      expect(points).toHaveLength(2);
      for (const point of points) {
        expect(point).toMatch(/^[\d.]+rem$/);
        expect(Number.parseFloat(point)).toBeGreaterThan(Math.max(...radii) * CURVE);
      }
    }
  });

  it("has its middle inside a circle's edge, and not on it", () => {
    for (const corner of CORNERS) {
      const points = insets(`.chip > [data-shape="circle"][data-position="${corner}"]`);
      expect(points).toHaveLength(2);
      for (const point of points) {
        const [, edge, inside] = /^calc\(([\d.]+)% \+ ([\d.]+)rem\)$/.exec(point) ?? [];
        expect(Number(edge)).toBeCloseTo((CURVE / 2) * 100, 1);
        expect(Number(inside)).toBeGreaterThan(0);
      }
    }
  });
});

describe("chip/resizable", () => {
  it("has a minimum height in rem at every size, and never a fixed one", () => {
    expect(styles.match(/min-height: [\d.]+rem;/g)).toHaveLength(10);
    expect(styles).not.toMatch(/[\s;{](width|height|max-width|max-height|overflow):/);
  });
});

describe("chip/forced-colors", () => {
  it("keeps its edge, and fills a dot, in a system color", () => {
    const forced = styles.split("@media (forced-colors: active)")[1]!;
    expect(forced).toMatch(/\[data-slot="indicator"\]\[data-variant\] \{\s*border-color: CanvasText;/);
    expect(forced).toMatch(/\[data-dot\]\[data-variant\]\[data-color\] \{\s*background-color: CanvasText;/);
  });
});

describe("chip/root-element", () => {
  it("renders the wrapper itself, so classes, attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onPointerenter = vi.fn();
    const chip = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () =>
        h(Chip, { ref: chip, id: "bell", class: "toolbar-chip", dir: "rtl", dot: true, onPointerenter }, { default: button("Notifications, new") }),
    });

    const root = container.firstElementChild!;
    expect(container.children).toHaveLength(1);
    expect(root).toHaveAttribute("id", "bell");
    expect(root).toHaveClass("chip", "toolbar-chip");
    expect(root).toHaveAttribute("dir", "rtl");
    await user.hover(root);
    expect(onPointerenter).toHaveBeenCalled();
    expect(chip.value?.$el).toBe(root);
  });
});

describe("chip/phrasing-element", () => {
  it("renders only spans, so it's valid around an icon inside a button", () => {
    render({
      render: () => h("button", { type: "button", "aria-label": "Notifications, 5 unread" }, [h(Chip, { label: "5" }, { default: bell })]),
    });

    const own = [...screen.getByRole("button").querySelectorAll(".chip, .chip > [data-slot]")];
    expect(own.map((element) => element.tagName)).toEqual(["SPAN", "SPAN"]);
  });
});

describe("chip/hidden-indicator", () => {
  it("leaves the count to the name of what it marks, and is never a live region", () => {
    const { container } = render({
      render: () => [
        h(Chip, { label: "5" }, { default: () => h("button", { type: "button" }, "Inbox, 5 unread") }),
        h("button", { type: "button" }, [h(Chip, { label: "3" }, { default: bell }), "Chat, 3 unread"]),
        h(Chip, { dot: true }, { default: button("Notifications, new") }),
      ],
    });

    expect(screen.getByRole("button", { name: "Inbox, 5 unread" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chat, 3 unread" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notifications, new" })).toBeInTheDocument();
    const indicators = [...container.querySelectorAll("[data-slot='indicator']")];
    expect(indicators.map((element) => element.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    expect(container.querySelector("[role], [aria-live]")).not.toBeInTheDocument();
  });
});

describe("chip/data-attributes", () => {
  it("marks the indicator with its slot, its corner and its look", () => {
    const { container } = render(Chip, {
      props: { dot: true, position: "bottom-start", color: "error", variant: "soft", size: "lg", shape: "circle", inset: true },
      slots: { default: button("Notifications, new") },
    });

    const expected = {
      "data-slot": "indicator",
      "data-position": "bottom-start",
      "data-dot": "",
      "data-color": "error",
      "data-variant": "soft",
      "data-size": "lg",
      "data-shape": "circle",
      "data-inset": "",
    };
    for (const [name, value] of Object.entries(expected)) {
      expect(indicator(container)).toHaveAttribute(name, value);
    }
  });

  it("is a solid primary md on a square's top end corner by default", () => {
    const { container } = render(Chip, { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } });

    const own = Object.fromEntries(
      indicator(container)!
        .getAttributeNames()
        .filter((name) => name.startsWith("data-") && !name.startsWith("data-v-"))
        .map((name) => [name, indicator(container)!.getAttribute(name)]),
    );
    expect(own).toEqual({
      "data-slot": "indicator",
      "data-position": "top-end",
      "data-color": "primary",
      "data-variant": "solid",
      "data-size": "md",
      "data-shape": "square",
    });
  });
});

describe("chip/deterministic-dom", () => {
  it("renders the same markup every time, and on the server, with no generated ids", async () => {
    const options = { props: { label: "5" }, slots: { default: button("Notifications, 5 unread") } };
    const first = render(Chip, options).container.innerHTML;
    const second = render(Chip, options).container.innerHTML;
    expect(second).toBe(first);
    expect(first).not.toMatch(/\sid=/);

    const plain = (html: string) => {
      const box = document.createElement("div");
      box.innerHTML = html.replaceAll(/<!--[\s\S]*?-->/g, "");
      return box;
    };
    const server = await renderToString(createSSRApp({ render: () => h(Chip, options.props, options.slots) }));
    expect(plain(server).isEqualNode(plain(first))).toBe(true);
  });
});

describe("chip/warns-in-development", () => {
  const marked = (label: string, content: () => unknown) => render({ render: () => h(Chip, { label }, { default: content }) });

  it.each([
    ["an aria-label", "5", button("Notifications, 5 unread")],
    ["its text", "99+", () => h("button", "Notifications, 99+ unread")],
    ["an image's alt", "3", () => h("img", { alt: "Ada Lovelace, 3 unread" })],
    ["a title", "3", () => h("button", { title: "Chat, 3 unread" }, [bell()])],
    ["text with no spaces", "5", button("通知、5件の未読")],
    ["another case", "New", button("Notifications, new")],
    ["a name from elsewhere on the page", "5", () => h("button", { "aria-labelledby": "elsewhere" }, [bell()])],
  ])("stays quiet when %s says it", (_, label, content) => {
    marked(label, content);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ["the name leaves it out", "5", button("Notifications")],
    ["it's only part of another number", "5", button("Notifications, 15 unread")],
    ["it's only part of a decimal", "5", button("Version 1.5")],
    ["it's only the start of a decimal", "5", button("Rated 5.5")],
    ["the name drops its plus", "99+", button("Notifications, 99 unread")],
    ["the name adds a plus", "99", button("Notifications, 99+ unread")],
    ["an aria-label replaces the text that says it", "5", () => h("button", { "aria-label": "Notifications" }, "5 unread")],
    ["only hidden text says it", "5", () => h("button", ["Inbox", h("span", { "aria-hidden": "true" }, "5 unread")])],
  ])("warns when %s", (_, label, content) => {
    marked(label, content);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`[Chip] shows "${label}"`), expect.any(HTMLElement));
  });

  it("reads the name of the button around it, and not its neighbor's", () => {
    render({
      render: () => h("button", { type: "button", "aria-label": "Inbox, 5 unread" }, [h(Chip, { label: "5" }, { default: bell })]),
    });
    render({
      render: () => h("button", { type: "button", "aria-labelledby": "elsewhere" }, [h(Chip, { label: "5" }, { default: bell })]),
    });
    expect(warn).not.toHaveBeenCalled();

    render({
      render: () =>
        h("div", { role: "toolbar" }, [
          h("button", { type: "button" }, "Top 5"),
          h(Chip, { label: "5" }, { default: button("Notifications") }),
        ]),
    });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("checks a count that arrives later, against the name it arrives with", async () => {
    const { rerender } = render(
      { props: ["label", "name"], render: (page: { label?: string; name: string }) => h(Chip, { label: page.label }, { default: button(page.name) }) },
      { props: { name: "Notifications" } },
    );
    expect(warn).not.toHaveBeenCalled();

    await rerender({ label: "5", name: "Notifications, 5 unread" });
    expect(warn).not.toHaveBeenCalled();

    await rerender({ label: "6", name: "Notifications, 5 unread" });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("has nothing to check on a dot", () => {
    render(Chip, { props: { dot: true }, slots: { default: button("Notifications") } });
    expect(warn).not.toHaveBeenCalled();
  });
});
