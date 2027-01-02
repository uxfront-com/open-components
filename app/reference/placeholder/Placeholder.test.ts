import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Placeholder from "./Placeholder.vue";

// It has no role and no name to find it by, so the tests look for its class.
const placeholder = () => document.querySelector<HTMLElement>(".placeholder")!;
const label = () => placeholder().querySelector<HTMLElement>('[data-slot="label"]')!;

describe("Placeholder", () => {
  it("placeholder/quiet: announces nothing, warns about nothing and takes no focus", async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { container, rerender } = render(Placeholder);
      await rerender({ label: "Hero image" });

      expect(container.querySelector("[role], [aria-live], [tabindex]")).toBeNull();
      await user.tab();
      expect(document.body).toHaveFocus();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  it("placeholder/label-slot: shows its label, and the new one when it changes", async () => {
    const { rerender } = render(Placeholder, { props: { label: "Hero image" } });
    expect(label()).toHaveTextContent(/^Hero image$/);

    await rerender({ label: "Map" });
    expect(label()).toHaveTextContent(/^Map$/);
  });

  it("placeholder/label-slot: shows what its slot holds in place of the label", () => {
    render(Placeholder, { props: { label: "Hero image" }, slots: { default: () => h("strong", "Map") } });

    expect(label().querySelector("strong")).toHaveTextContent("Map");
    expect(placeholder()).not.toHaveTextContent("Hero image");
  });

  it("placeholder/root-element: puts attributes, a class, listeners and refs on the root", async () => {
    const user = userEvent.setup();
    const instance = ref<{ $el: HTMLElement }>();
    const onClick = vi.fn();
    render({
      render: () =>
        h(Placeholder, { ref: instance, id: "hero", class: "hero", "aria-hidden": "true", label: "Hero image", onClick }),
    });

    expect(placeholder()).toHaveAttribute("id", "hero");
    expect(placeholder()).toHaveClass("placeholder", "hero");
    expect(placeholder()).toHaveAttribute("aria-hidden", "true");
    expect(instance.value?.$el).toBe(placeholder());
    await user.click(label());
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("placeholder/label-is-text: has its label as text in the page, with no role and no aria-label", () => {
    render(Placeholder, { props: { label: "Hero image" } });

    expect(screen.getByText("Hero image")).toBe(label());
    expect(placeholder().tagName).toBe("DIV");
    for (const element of [placeholder(), label()]) {
      expect(element).not.toHaveAttribute("role");
      expect(element).not.toHaveAttribute("aria-label");
      expect(element).not.toHaveAttribute("aria-hidden");
    }
  });

  it("placeholder/pattern-is-css: has no element, text or inline style for the pattern and the edge", () => {
    render(Placeholder);

    expect([...placeholder().querySelectorAll("*")]).toEqual([label()]);
    expect(placeholder().textContent).toBe("");
    expect(placeholder()).not.toHaveAttribute("style");
  });

  it("placeholder/deterministic-dom: renders the same markup every time, on the server too", async () => {
    // A server writes attributes in another order, and comments of its own, so this compares elements.
    const element = (html: string) => {
      const page = document.createElement("div");
      page.innerHTML = html.replaceAll(/<!--.*?-->/gs, "");
      return page.querySelector(".placeholder")!;
    };
    const first = render(Placeholder, { props: { label: "Hero image" } }).container.innerHTML;
    const second = render(Placeholder, { props: { label: "Hero image" } }).container.innerHTML;
    const server = await renderToString(createSSRApp(Placeholder, { label: "Hero image" }));

    expect(second).toBe(first);
    expect(element(server).isEqualNode(element(first))).toBe(true);
    expect(first).not.toMatch(/\bid=/);
  });

  it.each([{ label: "Hero image" }, { label: "" }, {}])(
    "placeholder/data-attributes: marks its one part, the label, with %o",
    (props) => {
      render(Placeholder, { props });

      expect([...placeholder().children].map((part) => part.getAttribute("data-slot"))).toEqual(["label"]);
    },
  );
});
