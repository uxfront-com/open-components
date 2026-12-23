import { render } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Skeleton from "./Skeleton.vue";

// It has no role and no name to find it by, which is the point, so the tests look for its class.
const skeleton = () => document.querySelector<HTMLElement>(".skeleton")!;
const lines = () => skeleton().querySelectorAll('[data-slot="line"]');

describe("Skeleton", () => {
  it.each(["text", "circle", "block"] as const)(
    "skeleton/decorative: hides a %s from assistive technologies, with no role, no name and no text",
    (shape) => {
      render(Skeleton, { props: { shape } });

      expect(skeleton().tagName).toBe("SPAN");
      expect(skeleton()).toHaveAttribute("aria-hidden", "true");
      expect(skeleton()).not.toHaveAttribute("role");
      expect(skeleton()).not.toHaveAttribute("aria-label");
      expect(skeleton().textContent).toBe("");
    },
  );

  it("skeleton/nothing-interactive: has nothing to focus or press", () => {
    render(Skeleton, { props: { lines: 3 } });

    const elements = [skeleton(), ...skeleton().querySelectorAll<HTMLElement>("*")];
    expect(elements.map((element) => element.tagName)).toEqual(["SPAN", "SPAN", "SPAN", "SPAN"]);
    for (const element of elements) {
      expect(element).not.toHaveAttribute("tabindex");
      element.focus();
      expect(element).not.toHaveFocus();
    }
  });

  it.each([
    { given: undefined, drawn: 1 },
    { given: 1, drawn: 1 },
    { given: 3, drawn: 3 },
    { given: 2.7, drawn: 2 },
    { given: 0.5, drawn: 1 },
    { given: 0, drawn: 1 },
    { given: -1, drawn: 1 },
    { given: Number.NaN, drawn: 1 },
    // An array this long would throw, and take the page down with it.
    { given: Number.POSITIVE_INFINITY, drawn: 1 },
  ])("skeleton/lines: draws $drawn when lines is $given", ({ given, drawn }) => {
    render(Skeleton, { props: { lines: given } });

    expect(lines()).toHaveLength(drawn);
  });

  it.each(["circle", "block"] as const)("skeleton/lines: gives a %s none, whatever lines says", (shape) => {
    render(Skeleton, { props: { shape, lines: 3 } });

    expect(skeleton().childElementCount).toBe(0);
  });

  it("skeleton/root-attributes: puts attributes, a class and refs on the root", () => {
    const instance = ref<{ $el: HTMLElement }>();
    render({
      render: () => h(Skeleton, { ref: instance, id: "photo", class: "photo", "data-test": "photo", shape: "circle" }),
    });

    expect(skeleton()).toHaveAttribute("id", "photo");
    expect(skeleton()).toHaveClass("skeleton", "photo");
    expect(skeleton()).toHaveAttribute("data-test", "photo");
    expect(instance.value?.$el).toBe(skeleton());
  });

  it("skeleton/stateless: sets no timer, announces nothing and shows the props it's given last", async () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(Skeleton, { props: { lines: 3 } });
      expect(vi.getTimerCount()).toBe(0);
      expect(document.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();

      await rerender({ lines: 2 });
      expect(lines()).toHaveLength(2);
      await rerender({ shape: "circle" });
      expect(lines()).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("skeleton/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const first = render(Skeleton, { props: { lines: 3 } }).container.innerHTML;
    const second = render(Skeleton, { props: { lines: 3 } }).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("skeleton/data-attributes: marks its shape and each of its lines", async () => {
    const { rerender } = render(Skeleton, { props: { lines: 2 } });

    expect(skeleton()).toHaveAttribute("data-shape", "text");
    expect([...skeleton().children].map((part) => part.getAttribute("data-slot"))).toEqual(["line", "line"]);

    for (const shape of ["circle", "block"] as const) {
      await rerender({ shape });
      expect(skeleton()).toHaveAttribute("data-shape", shape);
    }
  });
});
