import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Link from "./Link.vue";

const icon = () => h("svg", { viewBox: "0 0 24 24" }, [h("circle", { cx: 12, cy: 12, r: 4 })]);
const slotsOf = (root: Element) =>
  [...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));

// The window hears a click last, so what's still uncancelled here is what the browser follows.
// jsdom can't navigate, so the click is cancelled once that's noted.
const followed = vi.fn<(href: string | null) => void>();
const browser = (event: MouseEvent) => {
  if (!event.defaultPrevented) {
    followed((event.target as Element).closest("a")!.getAttribute("href"));
  }
  event.preventDefault();
};

describe("Link", () => {
  beforeEach(() => window.addEventListener("click", browser));
  afterEach(() => {
    window.removeEventListener("click", browser);
    followed.mockClear();
  });

  it("link/native-element: is a native link with an href, and adds no role or tabindex", () => {
    const { container } = render(Link, { props: { label: "Invoices", href: "/invoices" } });

    const link = container.firstElementChild!;
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/invoices");
    expect(link).not.toHaveAttribute("role");
    expect(link).not.toHaveAttribute("tabindex");
  });

  it("link/native-element: isn't a link without an href, and takes no focus", async () => {
    const user = userEvent.setup();
    const { container } = render(Link, { props: { label: "Invoices", target: "_blank" } });

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute("href");
    expect(container).toHaveTextContent(/^Invoices$/);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("link/keyboard: Tab reaches it once, and Enter follows it", async () => {
    const user = userEvent.setup();
    render(Link, { props: { label: "Invoices", href: "/invoices" } });

    await user.tab();
    expect(screen.getByRole("link", { name: "Invoices" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(followed.mock.calls).toEqual([["/invoices"]]);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("link/role-and-name: is found by its role and its text", () => {
    render({
      render: () => [
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(Link, { href: "/receipts" }, { default: () => h("strong", "Receipts") }),
      ],
    });

    expect(screen.getByRole("link", { name: "Invoices" })).toHaveAttribute("href", "/invoices");
    expect(screen.getByRole("link", { name: "Receipts" })).toHaveAttribute("href", "/receipts");
  });

  it("link/decorative-icons: hides its icons, so the text alone names it", () => {
    const { container } = render(Link, {
      props: { label: "Invoices", href: "/invoices" },
      slots: { leading: () => h("span", "start"), trailing: () => h("span", "end") },
    });

    expect(container.querySelector("[data-slot='leading']")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-slot='trailing']")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link")).toHaveAccessibleName("Invoices");
  });

  it("link/new-tab-words: says it opens in a new tab, in visible words that are part of its name", () => {
    const { container } = render(Link, {
      props: { label: "Tax rates", href: "/tax-rates", target: "_blank" },
    });

    // Testing Library trims each part of a name, so it drops the space that browsers keep.
    const link = screen.getByRole("link", { name: /^Tax rates ?\(opens in new tab\)$/ });
    expect(link).toHaveAttribute("target", "_blank");
    // The space is part of the words, so reformatting the markup can't lose it.
    const words = container.querySelector("[data-slot='new-tab']")!;
    expect(words.textContent).toBe(" (opens in new tab)");
    expect(words).not.toHaveAttribute("aria-hidden");
  });

  it("link/new-tab-words: takes the words in another language, and says nothing in the same tab", () => {
    render({
      render: () => [
        h(Link, { label: "Steuersätze", href: "/de", target: "_blank", newTabLabel: "(öffnet in neuem Tab)" }),
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(Link, { label: "Receipts", href: "/receipts", target: "_self" }),
      ],
    });

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Steuersätze (öffnet in neuem Tab)",
      "Invoices",
      "Receipts",
    ]);
  });

  it("link/new-tab-words: says so with an empty href too, which HTML reads as a link to this page", () => {
    render(Link, { props: { label: "This page", href: "", target: "_blank" } });

    expect(screen.getByRole("link")).toHaveTextContent("This page (opens in new tab)");
  });

  it("link/root-element: renders the link itself, so attributes, listeners and refs land on it", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const link = ref<{ $el: HTMLElement }>();
    render({
      render: () =>
        h(Link, {
          ref: link,
          id: "report",
          class: "report-link",
          label: "Annual report (PDF, 2 MB)",
          href: "/report.pdf",
          download: "report.pdf",
          rel: "noreferrer",
          hreflang: "en",
          "aria-current": "page",
          onFocus,
        }),
    });

    const root = screen.getByRole("link", { name: "Annual report (PDF, 2 MB)" });
    expect(root).toHaveClass("link", "report-link");
    for (const [name, value] of Object.entries({
      id: "report",
      download: "report.pdf",
      rel: "noreferrer",
      hreflang: "en",
      "aria-current": "page",
    })) {
      expect(root).toHaveAttribute(name, value);
    }
    expect(link.value?.$el).toBe(root);
    await user.tab();
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("link/safe-rel: adds no rel of its own, since browsers already apply noopener", () => {
    render(Link, { props: { label: "Tax rates", href: "/tax-rates", target: "_blank" } });

    expect(screen.getByRole("link")).not.toHaveAttribute("rel");
  });

  it("link/router-links: hands a router the native event, which it can cancel, and keeps its href", async () => {
    const user = userEvent.setup();
    // A router leaves a click with a modifier key to the browser, and cancels the rest.
    const navigate = vi.fn((event: MouseEvent) => {
      if (!event.ctrlKey) {
        event.preventDefault();
      }
    });
    render(Link, { props: { label: "Settings", href: "/settings" }, attrs: { onClick: navigate } });

    const link = screen.getByRole("link", { name: "Settings" });
    await user.keyboard("{Control>}");
    await user.click(link);
    await user.keyboard("{/Control}");
    expect(navigate.mock.calls[0]![0]).toBeInstanceOf(MouseEvent);
    expect(followed.mock.calls).toEqual([["/settings"]]);

    await user.click(link);
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(followed).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute("href", "/settings");
  });

  it("link/data-attributes: mirrors its variant and color, and marks its parts with data-slot", () => {
    const { container } = render({
      render: () => [
        h(Link, { label: "Invoices", href: "/invoices" }),
        h(
          Link,
          { label: "Tax rates", href: "/tax-rates", variant: "standalone", color: "neutral", target: "_blank" },
          { leading: icon, trailing: icon },
        ),
      ],
    });

    const [plain, full] = container.querySelectorAll("a");
    expect(plain).toHaveAttribute("data-variant", "inline");
    expect(plain).toHaveAttribute("data-color", "primary");
    expect(full).toHaveAttribute("data-variant", "standalone");
    expect(full).toHaveAttribute("data-color", "neutral");
    expect(slotsOf(full!)).toEqual(["leading", "label", "trailing", "new-tab"]);
  });

  it("link/deterministic-dom: renders the same markup every time, and parts only when given", async () => {
    const options = {
      props: { label: "Tax rates", href: "/tax-rates", target: "_blank" as const },
      slots: { leading: icon },
    };
    const first = render(Link, options).container.innerHTML;
    const { container, rerender } = render(Link, options);
    expect(container.innerHTML).toBe(first);
    expect(container.innerHTML).not.toMatch(/\bid=/);

    // A look changes attributes, never elements.
    const link = container.querySelector("a");
    await rerender({ ...options.props, variant: "standalone", color: "neutral" });
    expect(container.querySelector("a")).toBe(link);
    expect(slotsOf(container)).toEqual(["leading", "label", "new-tab"]);

    const plain = render(Link, { props: { label: "Invoices", href: "/invoices" } }).container;
    expect(slotsOf(plain)).toEqual(["label"]);
  });
});
