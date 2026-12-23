import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Badge from "./Badge.vue";

const icon = () => h("svg", { viewBox: "0 0 24 24" }, [h("circle", { cx: 12, cy: 12, r: 4 })]);
const unread = { label: "3", accessibleLabel: "3 unread messages" };

const part = (container: Element, name: string) => container.querySelector(`[data-slot='${name}']`);
const parts = (container: Element) =>
  [...container.querySelectorAll("[data-slot]")].map((element) => element.getAttribute("data-slot"));

describe("badge/plain-text", () => {
  it("is plain text, with no role and no place in the tab order", async () => {
    const user = userEvent.setup();
    const { container } = render(Badge, { props: { label: "New" } });

    const badge = container.firstElementChild!;
    expect(badge).toHaveTextContent(/^New$/);
    expect(badge).not.toHaveAttribute("role");
    expect(badge).not.toHaveAttribute("tabindex");
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("shows what its default slot holds in place of the label", () => {
    const { container } = render(Badge, { props: { label: "New" }, slots: { default: () => h("em", "Beta") } });

    expect(part(container, "label")!.querySelector("em")).toHaveTextContent("Beta");
    expect(container).not.toHaveTextContent("New");
  });
});

describe("badge/phrasing-element", () => {
  it("is a span with only span parts, so it's valid in a button, a heading and a paragraph", () => {
    const { container } = render(Badge, { props: unread, slots: { leading: icon } });

    expect(container.firstElementChild!.tagName).toBe("SPAN");
    expect([...container.querySelectorAll("[data-slot]")].map((element) => element.tagName)).toEqual(["SPAN", "SPAN", "SPAN"]);
  });
});

describe("badge/hidden-text", () => {
  it("reads its accessible label in place of the visible text, from the page and not from aria-label", () => {
    const { container } = render(Badge, { props: unread });

    expect(part(container, "label")).toHaveTextContent(/^3$/);
    expect(part(container, "label")).toHaveAttribute("aria-hidden", "true");
    expect(part(container, "accessible-label")).toHaveTextContent(/^3 unread messages$/);
    expect(part(container, "accessible-label")).not.toHaveAttribute("aria-hidden");
    expect(container.querySelector("[aria-label]")).not.toBeInTheDocument();
  });

  it("reads its visible text when there's no accessible label, or an empty one", () => {
    const { container } = render({ render: () => [h(Badge, { label: "New" }), h(Badge, { label: "New", accessibleLabel: "" })] });

    expect(container.querySelector("[aria-hidden]")).not.toBeInTheDocument();
    expect(part(container, "accessible-label")).not.toBeInTheDocument();
  });
});

describe("badge/found-by-text", () => {
  it("joins the name of the button, the tab and the heading that hold it", () => {
    render({
      render: () => [
        h("button", { type: "button" }, ["Inbox ", h(Badge, unread)]),
        h("div", { role: "tablist" }, [
          h("button", { type: "button", role: "tab" }, ["Open ", h(Badge, { label: "12", accessibleLabel: "12 issues" })]),
        ]),
        h("h2", ["Reports ", h(Badge, { label: "New" })]),
      ],
    });

    expect(screen.getByRole("button", { name: "Inbox 3 unread messages" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Open 12 issues" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Reports New" })).toBeInTheDocument();
  });
});

describe("badge/not-live", () => {
  it("is never a live region, and still updates its count", async () => {
    const { container, rerender } = render(Badge, { props: unread });
    const label = part(container, "label");

    await rerender({ label: "4", accessibleLabel: "4 unread messages" });
    expect(part(container, "label")).toBe(label);
    expect(label).toHaveTextContent(/^4$/);
    expect(part(container, "accessible-label")).toHaveTextContent(/^4 unread messages$/);
    expect(container.querySelector("[aria-live], [role]")).not.toBeInTheDocument();
  });
});

describe("badge/decorative-icon", () => {
  it("hides its icon from assistive technologies, so the text alone names it", () => {
    render({ render: () => h("button", { type: "button" }, h(Badge, { label: "Paid" }, { leading: () => [icon(), "✓"] })) });

    expect(screen.getByRole("button")).toHaveAccessibleName("Paid");
  });
});

describe("badge/icon-only", () => {
  it("keeps its label in the page, so it's still read", () => {
    const { container } = render({
      render: () => h("button", { type: "button" }, h(Badge, { label: "Verified", iconOnly: true }, { leading: icon })),
    });

    expect(container.querySelector(".badge")).toHaveAttribute("data-icon-only", "");
    expect(part(container, "label")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button", { name: "Verified" })).toBeInTheDocument();
  });

  it("reads its accessible label instead, when it has both", () => {
    render({
      render: () =>
        h("button", { type: "button" }, h(Badge, { label: "Verified", accessibleLabel: "Verified account", iconOnly: true }, { leading: icon })),
    });

    expect(screen.getByRole("button")).toHaveAccessibleName("Verified account");
  });
});

describe("badge/sizes", () => {
  it("takes the Input's five sizes, md by default", () => {
    const { container } = render({
      render: () => (["xs", "sm", undefined, "lg", "xl"] as const).map((size) => h(Badge, { label: "New", size })),
    });

    const sizes = [...container.querySelectorAll(".badge")].map((badge) => badge.getAttribute("data-size"));
    expect(sizes).toEqual(["xs", "sm", "md", "lg", "xl"]);
  });
});

describe("badge/data-attributes", () => {
  it("mirrors its props as data attributes, and marks its parts with data-slot", () => {
    const { container } = render(Badge, {
      props: { ...unread, color: "error", variant: "soft", size: "lg", iconOnly: true },
      slots: { leading: icon },
    });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-color", "error");
    expect(root).toHaveAttribute("data-variant", "soft");
    expect(root).toHaveAttribute("data-size", "lg");
    expect(root).toHaveAttribute("data-icon-only", "");
    expect(parts(container)).toEqual(["leading", "label", "accessible-label"]);
  });

  it("is neutral and solid by default, with only its label", () => {
    const { container } = render(Badge, { props: { label: "New" } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-color", "neutral");
    expect(root).toHaveAttribute("data-variant", "solid");
    expect(root).not.toHaveAttribute("data-icon-only");
    expect(parts(container)).toEqual(["label"]);
  });
});

describe("badge/deterministic-dom", () => {
  it("renders the same markup every time, with no generated ids", () => {
    const options = { props: unread, slots: { leading: icon } };
    const first = render(Badge, options).container.innerHTML;
    const second = render(Badge, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\sid=/);
  });
});

describe("badge/root-element", () => {
  it("renders the badge itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onPointerenter = vi.fn();
    const badge = ref<{ $el: HTMLElement }>();
    const { container } = render({
      render: () => h(Badge, { ref: badge, id: "status", class: "launch", lang: "de", label: "Neu", onPointerenter }),
    });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("id", "status");
    expect(root).toHaveClass("badge", "launch");
    expect(root).toHaveAttribute("lang", "de");
    await user.hover(root);
    expect(onPointerenter).toHaveBeenCalled();
    expect(badge.value?.$el).toBe(root);
  });
});

describe("badge/dev-warnings", () => {
  it("warns in development with no text, and with iconOnly and no icon, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render({
      render: () => [
        h(Badge, { label: "New" }),
        h(Badge, null, { default: () => "New" }),
        h(Badge, { label: "Verified", iconOnly: true }, { leading: icon }),
        h(Badge, { accessibleLabel: "Verified", iconOnly: true }, { leading: icon }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();

    render(Badge, { slots: { leading: icon } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("has no text"), expect.anything());

    render(Badge, { props: { label: "Verified", iconOnly: true } });
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("iconOnly without an icon"), expect.anything());
    warn.mockRestore();
  });
});
