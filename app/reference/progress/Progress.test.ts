import { render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, ref } from "vue";
import Progress from "./Progress.vue";

const bar = () => screen.getByRole("progressbar");
const fill = () => bar().querySelector<HTMLElement>('[data-slot="indicator"]')!;

// Every test but the ones on warnings names its bar and gives it a good max, so none of them logs one.
const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
beforeEach(() => warn.mockClear());
afterEach((context) => {
  if (!context.task.name.startsWith("progress/dev-warnings")) {
    expect(warn).not.toHaveBeenCalled();
  }
});

describe("Progress", () => {
  it("progress/role: is a progressbar, with no orientation and no place in the tab order", () => {
    render(Progress, { props: { label: "Uploading files", value: 30 } });

    expect(bar().tagName).toBe("DIV");
    expect(bar()).not.toHaveAttribute("aria-orientation");
    expect(bar()).not.toHaveAttribute("tabindex");
  });

  it("progress/accessible-name: takes its name from its label, or from visible text", () => {
    render({
      render: () => [
        h(Progress, { label: "Uploading files", value: 30 }),
        h("span", { id: "export" }, "Preparing your export"),
        h(Progress, { "aria-labelledby": "export" }),
      ],
    });

    expect(screen.getByRole("progressbar", { name: "Uploading files" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Preparing your export" })).toBeInTheDocument();
  });

  it.each([
    { value: 0, max: 100, percentage: 0 },
    { value: 3, max: 10, percentage: 30 },
    { value: 1, max: 3, percentage: 33 },
    { value: 2, max: 3, percentage: 66 },
    // Without the rounding, 0.29 of 1 comes out as 28, and so does 29 of 100 when it divides first.
    { value: 29, max: 100, percentage: 29 },
    { value: 0.29, max: 1, percentage: 29 },
    // Rounding to fewer decimals would call this one 29.
    { value: 28.96, max: 100, percentage: 28 },
    // Less than nothing is nothing.
    { value: -5, max: 100, percentage: 0 },
  ])("progress/value: $value of $max is $percentage, a whole percentage, rounded down", ({ value, max, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max } });

    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
    expect(bar()).toHaveAttribute("aria-valuemin", "0");
    expect(bar()).toHaveAttribute("aria-valuemax", "100");
    expect(bar().style.getPropertyValue("--progress--value")).toBe(`${percentage}%`);
  });

  it.each([
    { value: 99.9, max: 100, percentage: 99 },
    { value: 99.9999999, max: 100, percentage: 99 },
    { value: 999, max: 1000, percentage: 99 },
    { value: 100, max: 100, percentage: 100 },
    { value: 1, max: 1, percentage: 100 },
    { value: 12, max: 10, percentage: 100 },
  ])("progress/done-is-100: $value of $max is $percentage", ({ value, max, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max } });

    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
  });

  it.each([
    { value: 0, valueText: "0 of 10 files", percentage: 0 },
    { value: 3, valueText: "3 of 10 files", percentage: 30 },
  ])("progress/value-text: says $valueText in words, next to the percentage", ({ value, valueText, percentage }) => {
    render(Progress, { props: { label: "Uploading files", value, max: 10, valueText } });

    expect(bar()).toHaveAttribute("aria-valuetext", valueText);
    expect(bar()).toHaveAttribute("aria-valuenow", String(percentage));
  });

  it.each([
    ["left out", undefined],
    ["null", null],
    ["not a number", Number.NaN],
    ["infinite", Number.POSITIVE_INFINITY],
  ])("progress/unknown: exposes no value, in numbers or in words, when it's %s", (_, value) => {
    render(Progress, { props: { label: "Preparing your export", value, valueText: "3 of 10 files" } });

    expect(bar()).not.toHaveAttribute("aria-valuenow");
    expect(bar()).not.toHaveAttribute("aria-valuetext");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
    expect(bar().style.getPropertyValue("--progress--value")).toBe("");
  });

  it("progress/becomes-known: shows a value on the same element once it arrives, and can lose it again", async () => {
    const { rerender } = render(Progress, { props: { label: "Preparing your export", value: null, max: 40 } });
    const [root, indicator] = [bar(), fill()];

    await rerender({ value: 12 });
    expect(bar()).toBe(root);
    expect(fill()).toBe(indicator);
    expect(root).toHaveAttribute("aria-valuenow", "30");
    expect(root).not.toHaveAttribute("data-indeterminate");

    await rerender({ value: null });
    expect(bar()).toBe(root);
    expect(root).not.toHaveAttribute("aria-valuenow");
    expect(root).toHaveAttribute("data-indeterminate", "");
  });

  it("progress/decorative-fill: hides the fill from assistive technologies, and puts no text in the bar", () => {
    render(Progress, { props: { label: "Uploading files", value: 3, max: 10, valueText: "3 of 10 files" } });

    expect(fill()).toHaveAttribute("aria-hidden", "true");
    expect(bar()).toHaveTextContent("");
  });

  it("progress/default-max: counts to 100 when max is left out", () => {
    render(Progress, { props: { label: "Uploading files", value: 45 } });

    expect(bar()).toHaveAttribute("aria-valuenow", "45");
  });

  it("progress/dev-warnings: warns when it has no name, and only then", () => {
    render({
      render: () => [
        h("span", { id: "export" }, "Preparing your export"),
        h(Progress, { label: "Uploading files" }),
        h(Progress, { "aria-label": "Uploading files" }),
        h(Progress, { "aria-labelledby": "export" }),
      ],
    });
    expect(warn).not.toHaveBeenCalled();

    render(Progress);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no name"), expect.anything());
  });

  const BAD_MAXES = [0, -1, Number.NaN, Number.POSITIVE_INFINITY];

  // An empty list is a max of 0 from the first render.
  it.each(BAD_MAXES)("progress/dev-warnings: warns about a max of %d on the first render, and shows no value", (max) => {
    render(Progress, { props: { label: "Uploading files", value: 3, max } });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`has a max of ${max}`), expect.anything());
    expect(bar()).not.toHaveAttribute("aria-valuenow");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
  });

  it("progress/dev-warnings: warns about a max it can't count to, whenever it gets one, and shows no value", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 3, max: 10 } });
    expect(warn).not.toHaveBeenCalled();

    for (const [index, max] of BAD_MAXES.entries()) {
      await rerender({ max });
      expect(warn).toHaveBeenCalledTimes(index + 1);
      expect(warn).toHaveBeenLastCalledWith(expect.stringContaining(`has a max of ${max}`), expect.anything());
      expect(bar()).not.toHaveAttribute("aria-valuenow");
      expect(bar()).toHaveAttribute("data-indeterminate", "");
    }
  });

  it("progress/dev-warnings: says nothing in production", () => {
    vi.stubEnv("DEV", false);
    try {
      render(Progress, { props: { max: 0 } });
      expect(warn).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("progress/stateless: shows the value it's given, and announces nothing", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 80 } });

    // Whether a lower value makes sense is up to the page, so the bar doesn't hold on to the higher one.
    await rerender({ value: 20 });
    expect(bar()).toHaveAttribute("aria-valuenow", "20");
    expect(document.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
  });

  it("progress/root-attributes: puts attributes, a class, a style and refs on the root", () => {
    const progress = ref<{ $el: HTMLElement }>();
    render({
      render: () => [
        h("p", { id: "hint" }, "This can take a few minutes."),
        h(Progress, { ref: progress, id: "upload", class: "brand", style: "margin-top: 1px", "aria-describedby": "hint", label: "Uploading files", value: 30 }),
      ],
    });

    expect(bar()).toHaveAttribute("id", "upload");
    expect(bar()).toHaveClass("progress", "brand");
    expect(bar()).toHaveAccessibleDescription("This can take a few minutes.");
    // A style of yours joins the one that holds the value.
    expect(bar().style.marginTop).toBe("1px");
    expect(bar().style.getPropertyValue("--progress--value")).toBe("30%");
    expect(progress.value?.$el).toBe(bar());
  });

  it("progress/deterministic-dom: renders the same markup every time, with no IDs", () => {
    const options = { props: { label: "Uploading files", value: 3, max: 10, valueText: "3 of 10 files" } };
    const first = render(Progress, options).container.innerHTML;
    const second = render(Progress, options).container.innerHTML;

    expect(second).toBe(first);
    expect(first).not.toMatch(/\bid=/);
  });

  it("progress/data-attributes: marks the fill and an unknown length, and mirrors its color and size", async () => {
    const { rerender } = render(Progress, { props: { label: "Uploading files", value: 30 } });

    expect([...bar().children].map((part) => part.getAttribute("data-slot"))).toEqual(["indicator"]);
    expect(bar()).toHaveAttribute("data-color", "primary");
    expect(bar()).toHaveAttribute("data-size", "md");
    expect(bar()).not.toHaveAttribute("data-indeterminate");

    await rerender({ color: "success", size: "lg", value: null });
    expect(bar()).toHaveAttribute("data-color", "success");
    expect(bar()).toHaveAttribute("data-size", "lg");
    expect(bar()).toHaveAttribute("data-indeterminate", "");
  });
});
