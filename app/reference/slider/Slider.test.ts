import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref, shallowRef } from "vue";
import type { AriaAttributes, ComponentPublicInstance } from "vue";
import Field from "../field/Field.vue";
import Slider from "./Slider.vue";

// jsdom has no layout, and doesn't move a range input when a key is pressed. So these tests set
// the input's value and fire the events a browser would, and the checklist checks the pointer
// and the browser's own keys in a browser instead.
const slider = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name });
const values = () => screen.getAllByRole<HTMLInputElement>("slider").map((input) => input.valueAsNumber);
const root = () => document.querySelector<HTMLElement>(".slider")!;
const sent = (form: HTMLFormElement) => new URLSearchParams([...new FormData(form)] as Array<[string, string]>).toString();

// One step of a drag, before it ends.
async function drag(input: HTMLInputElement, value: number) {
  input.value = String(value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await nextTick();
}
// The end of a drag, or of a key press.
const release = (input: HTMLInputElement) => input.dispatchEvent(new Event("change", { bubbles: true }));

// What waits for the browser to finish an event runs in the next task.
const nextTask = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve);
  });

// Waits until the clock has moved on, however long the timers take.
const laterThan = (time: number) => vi.waitUntil(() => Date.now() > time, { interval: 1 });

// Shows a Slider on its own, and passes it new props, as a page would.
type SliderAttributes = InstanceType<typeof Slider>["$props"] & Pick<AriaAttributes, "aria-label" | "aria-invalid">;
function show(initial: SliderAttributes) {
  const props = shallowRef(initial);
  const { container, unmount } = render({ render: () => h(Slider, props.value) });
  const rerender = (next: SliderAttributes) => {
    props.value = { ...props.value, ...next };
    return nextTick();
  };
  return { container, unmount, rerender };
}

const price = {
  range: true,
  start: 20,
  end: 80,
  "aria-label": "Price",
  labels: { start: "Lowest price", end: "Highest price" },
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Slider", () => {
  describe("slider/native-element", () => {
    it("is a native range input for one value, and two for a range", () => {
      const { unmount } = show({ value: 50, "aria-label": "Volume" });
      expect(slider("Volume").tagName).toBe("INPUT");
      expect(slider("Volume")).toHaveAttribute("type", "range");
      unmount();

      show(price);
      expect(values()).toEqual([20, 80]);
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("type", "range");
      }
    });
  });

  describe("slider/first-render", () => {
    it("shows 150 between 100 and 200, with no input from anyone", () => {
      show({ value: 150, min: 100, max: 200, "aria-label": "Volume" });
      expect(slider("Volume").value).toBe("150");
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.5");
    });

    it("starts one value at min, and a range over the whole scale, when they aren't given", () => {
      const { unmount } = show({ min: 10, max: 50, "aria-label": "Volume" });
      expect(values()).toEqual([10]);
      unmount();
      show({ min: 10, max: 50, range: true, "aria-label": "Price" });
      expect(values()).toEqual([10, 50]);
    });
  });

  describe("slider/settles", () => {
    it.each([
      ["below min", { value: -20 }, 0],
      ["above max", { value: 500 }, 100],
      ["between two steps", { value: 47, step: 10 }, 50],
      ["at a max that's off the steps", { value: 10, max: 10, step: 4 }, 8],
      ["on a step counted from min", { value: 6, min: 1, max: 10, step: 3 }, 7],
      ["in decimals", { value: 0.3, max: 1, step: 0.1 }, 0.3],
      ["not a number", { value: Number.NaN, min: 5 }, 5],
    ])("moves a value %s to the nearest allowed one", (_, props, expected) => {
      show({ ...props, "aria-label": "Volume" });
      expect(values()).toEqual([expected]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", String(expected));
    });

    it.each([0, -5])("takes a step of %s as 1", (step) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      show({ value: 33.4, step, "aria-label": "Volume" });
      expect(values()).toEqual([33]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "33");
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.33");
    });
  });

  describe("slider/thumbs-stay-in-order", () => {
    it.each([
      ["moves the end up to keep the gap", { start: 50, end: 55, minGap: 10 }, [50, 60], 10],
      ["moves the start down near the top", { start: 97, end: 99, minGap: 10 }, [90, 100], 10],
      ["moves an end that comes before its start", { start: 60, end: 20 }, [60, 60], 0],
      ["rounds a gap between two steps up", { start: 0, end: 0, minGap: 15, step: 10 }, [0, 20], 20],
      ["puts the thumbs at the ends when the gap is wider than the scale", { start: 40, end: 50, minGap: 500 }, [0, 100], 100],
    ])("%s", (_, props, expected, gap) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      show({ ...price, ...props });
      expect(values()).toEqual(expected);
      expect(root()).toHaveAttribute("data-min-gap", String(gap));
    });

    it("stops a thumb at the other one, less the gap", async () => {
      show({ range: true, labels: price.labels, minGap: 10, "aria-label": "Price" });
      await drag(slider("Highest price"), 80);
      await drag(slider("Lowest price"), 95);
      expect(values()).toEqual([70, 80]);
      await drag(slider("Highest price"), 5);
      expect(values()).toEqual([70, 80]);
    });

    it.each([
      ["lowest", "Lowest price", 95, "price=80&price=80"],
      ["highest", "Highest price", 5, "price=20&price=20"],
    ])("never lets the page or its form see the %s thumb cross the other", async (_, name, value, expected) => {
      const seen: Array<string> = [];
      const { container } = render({
        render: () => h("form", { onInput: () => seen.push(sent(container.querySelector("form")!)) }, [h(Slider, { ...price, name: "price" })]),
      });
      // Vue drops an event that bubbles to a listener added in the same millisecond.
      await laterThan(Date.now());
      await drag(slider(name), value);
      expect(seen).toEqual([expected]);
    });

    it("writes both values on the first move, when the page's own broke the gap", async () => {
      const onStart = vi.fn();
      const onEnd = vi.fn();
      show({ ...price, start: 50, end: 55, minGap: 10, "onUpdate:start": onStart, "onUpdate:end": onEnd });
      expect(onEnd).not.toHaveBeenCalled();

      await drag(slider("Lowest price"), 40);
      expect(onStart).toHaveBeenLastCalledWith(40);
      expect(onEnd).toHaveBeenLastCalledWith(60);
    });
  });

  describe("slider/keyboard", () => {
    // Presses a key, and says whether the browser still gets to act on it.
    const press = (input: HTMLInputElement, key: string, init: KeyboardEventInit = {}) =>
      input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));

    it("mirrors Left and Right in right-to-left, and commits each press", async () => {
      const onCommit = vi.fn();
      render({
        render: () => h("div", { dir: "rtl" }, [h(Slider, { "aria-label": "Volume", onCommit })]),
      });
      // jsdom doesn't inherit `direction`, as browsers do.
      root().style.direction = "rtl";
      await drag(slider("Volume"), 50);

      // Canceled, so the browser doesn't move it as well.
      expect(press(slider("Volume"), "ArrowLeft")).toBe(false);
      await nextTick();
      expect(values()).toEqual([51]);
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([50]);
      expect(onCommit.mock.calls.map(([change]) => change.value)).toEqual([51, 50]);
    });

    it("raises a vertical slider with Right, in either direction", async () => {
      show({ orientation: "vertical", "aria-label": "Volume" });
      await drag(slider("Volume"), 50);
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([51]);

      root().style.direction = "rtl";
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(values()).toEqual([52]);
      press(slider("Volume"), "ArrowLeft");
      await nextTick();
      expect(values()).toEqual([51]);
    });

    it("leaves every other key, and shortcuts, to the browser", () => {
      const onCommit = vi.fn();
      show({ value: 50, "aria-label": "Volume", onCommit });
      expect(press(slider("Volume"), "ArrowRight")).toBe(true);
      root().style.direction = "rtl";
      for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]) {
        expect(press(slider("Volume"), key)).toBe(true);
      }
      expect(press(slider("Volume"), "ArrowLeft", { altKey: true })).toBe(true);
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("commits nothing at the end of the scale, where a press changes nothing", async () => {
      const onCommit = vi.fn();
      show({ value: 100, orientation: "vertical", "aria-label": "Volume", onCommit });
      press(slider("Volume"), "ArrowRight");
      await nextTick();
      expect(onCommit).not.toHaveBeenCalled();
    });
  });

  describe("slider/commit", () => {
    it("updates the value all along a drag, and commits once at its end", async () => {
      const onUpdate = vi.fn();
      const onCommit = vi.fn();
      show({ "aria-label": "Volume", "onUpdate:value": onUpdate, onCommit });

      for (const value of [51, 52, 53]) {
        await drag(slider("Volume"), value);
      }
      expect(onUpdate.mock.calls).toEqual([[51], [52], [53]]);
      expect(onCommit).not.toHaveBeenCalled();

      release(slider("Volume"));
      expect(onCommit.mock.calls).toEqual([[{ value: 53, start: 53, end: 53 }]]);
    });

    // WebKit fires no `change` when a script held the thumb back during the drag.
    it("commits once when people let go, whether or not the browser fires a change", async () => {
      const onCommit = vi.fn();
      show({ "aria-label": "Volume", onCommit });
      const letGo = async () => {
        await fireEvent.pointerUp(document.body);
        await nextTask();
      };

      await drag(slider("Volume"), 60);
      await letGo();
      expect(onCommit.mock.calls).toEqual([[{ value: 60, start: 60, end: 60 }]]);

      await drag(slider("Volume"), 70);
      release(slider("Volume"));
      await letGo();
      await letGo();
      expect(onCommit).toHaveBeenCalledTimes(2);
    });

    it("commits nothing when a change ends where it started, like a key press at the other thumb", async () => {
      const onCommit = vi.fn();
      show({ range: true, labels: price.labels, "aria-label": "Price", onCommit });
      await drag(slider("Highest price"), 50);
      await drag(slider("Lowest price"), 50);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 51);
      release(slider("Lowest price"));
      expect(values()).toEqual([50, 50]);
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 40);
      await drag(slider("Lowest price"), 50);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenCalledTimes(1);

      await drag(slider("Lowest price"), 49);
      release(slider("Lowest price"));
      expect(onCommit).toHaveBeenLastCalledWith({ value: 50, start: 49, end: 50 });
    });

    it("leaves no listener on the document once it's gone", () => {
      const added = vi.spyOn(document, "addEventListener");
      const removed = vi.spyOn(document, "removeEventListener");
      const { unmount } = show({ "aria-label": "Volume" });
      const listeners = added.mock.calls.map(([type, listener]) => [type, listener]);
      expect(listeners.map(([type]) => type)).toEqual(expect.arrayContaining(["pointerup", "touchend", "keyup", "reset"]));
      unmount();
      expect(removed.mock.calls.map(([type, listener]) => [type, listener])).toEqual(expect.arrayContaining(listeners));
    });

    it("reports both ends of a range", async () => {
      const onCommit = vi.fn();
      show({ range: true, labels: price.labels, "aria-label": "Price", onCommit });
      await drag(slider("Lowest price"), 20);
      await drag(slider("Highest price"), 60);
      release(slider("Highest price"));
      expect(onCommit.mock.calls).toEqual([[{ value: 60, start: 20, end: 60 }]]);
    });
  });

  describe("slider/accessible-name", () => {
    it("takes its name from a label, aria-label or aria-labelledby, on the input", () => {
      render({
        render: () => [
          h("label", { for: "volume" }, "Volume"),
          h(Slider, { id: "volume" }),
          h(Slider, { "aria-label": "Balance" }),
          h("span", { id: "bass" }, "Bass"),
          h(Slider, { "aria-labelledby": "bass" }),
        ],
      });
      for (const name of ["Volume", "Balance", "Bass"]) {
        expect(slider(name).tagName).toBe("INPUT");
      }
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });
  });

  describe("slider/thumb-names", () => {
    it("names the pair as a group, and each thumb on its own", () => {
      show(price);
      const group = within(screen.getByRole("group", { name: "Price" }));
      expect(group.getByRole("slider", { name: "Lowest price" })).toHaveValue("20");
      expect(group.getByRole("slider", { name: "Highest price" })).toHaveValue("80");
    });
  });

  describe("slider/translatable", () => {
    it("takes both thumbs' names from labels, which start as Minimum and Maximum", () => {
      const { unmount } = show({ range: true, "aria-label": "Price" });
      expect(slider("Minimum")).toBeInTheDocument();
      expect(slider("Maximum")).toBeInTheDocument();
      unmount();

      show({ range: true, "aria-label": "السعر", labels: { start: "أدنى سعر", end: "أعلى سعر" } });
      expect(slider("أدنى سعر")).toBeInTheDocument();
      expect(slider("أعلى سعر")).toBeInTheDocument();
    });
  });

  describe("slider/value-text", () => {
    it("always has the value in words, or else the number", async () => {
      const { rerender } = show({ value: 50, "aria-label": "Volume" });
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "50");
      await rerender({ valueText: "50 decibels" });
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "50 decibels");
    });

    it("gives each end of a range its own", () => {
      show({ ...price, valueText: { start: "$20", end: "$80" } });
      expect(slider("Lowest price")).toHaveAttribute("aria-valuetext", "$20");
      expect(slider("Highest price")).toHaveAttribute("aria-valuetext", "$80");
    });
  });

  describe("slider/native-bounds", () => {
    it("sets min, max and step, and no ARIA bounds, on both thumbs", () => {
      show({ ...price, min: 10, max: 90, step: 5 });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("min", "10");
        expect(input).toHaveAttribute("max", "90");
        expect(input).toHaveAttribute("step", "5");
        expect(input).not.toHaveAttribute("aria-valuemin");
        expect(input).not.toHaveAttribute("aria-valuemax");
        expect(input).not.toHaveAttribute("aria-valuenow");
      }
    });
  });

  describe("slider/vertical", () => {
    it("says which way it runs", async () => {
      const { rerender } = show({ "aria-label": "Volume" });
      expect(slider("Volume")).toHaveAttribute("aria-orientation", "horizontal");
      await rerender({ orientation: "vertical" });
      expect(slider("Volume")).toHaveAttribute("aria-orientation", "vertical");
      expect(root()).toHaveAttribute("data-orientation", "vertical");
    });
  });

  describe("slider/decorative-parts", () => {
    it("hides everything it draws from assistive technologies", () => {
      show({ ...price, marks: [{ value: 0, label: "$0" }, { value: 50 }, { value: 100, label: "$100" }] });
      const drawn = [...root().children].filter((child) => child.tagName !== "INPUT");
      expect(drawn.map((part) => part.getAttribute("data-slot"))).toEqual(["track", "thumb", "thumb", "marks"]);
      for (const part of drawn) {
        expect(part).toHaveAttribute("aria-hidden", "true");
      }
      const marks = [...root().querySelectorAll<HTMLElement>('[data-slot="mark"]')];
      expect(marks.map((mark) => [mark.textContent, mark.style.getPropertyValue("--slider--mark")])).toEqual([
        ["$0", "0"],
        ["", "0.5"],
        ["$100", "1"],
      ]);
    });
  });

  describe("slider/described", () => {
    it("is described by its hint and error, on every thumb", () => {
      render({
        render: () => [
          h(Slider, { ...price, "aria-describedby": "price-hint" }),
          h("p", { id: "price-hint" }, "Before shipping"),
        ],
      });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAccessibleDescription("Before shipping");
      }
      expect(root()).not.toHaveAttribute("aria-describedby");
    });
  });

  describe("slider/invalid-state", () => {
    it("is invalid on every thumb, and only while it's set", async () => {
      const { rerender } = show({ ...price, "aria-invalid": "true" });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toHaveAttribute("aria-invalid", "true");
      }
      expect(root()).not.toHaveAttribute("aria-invalid");
      await rerender({ "aria-invalid": false });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).not.toHaveAttribute("aria-invalid");
      }
    });
  });

  describe("slider/in-a-field", () => {
    it("is named by the Field's label, and takes its hint, error and disabled state", () => {
      const props = { id: "volume", label: "Volume", hint: "For this call", error: "Turn it down", disabled: true };
      render({ render: () => h(Field, props, () => h(Slider, { name: "volume" })) });
      expect(slider("Volume")).toHaveAccessibleDescription("For this call Turn it down");
      expect(slider("Volume")).toHaveAttribute("aria-invalid", "true");
      expect(slider("Volume")).toBeDisabled();
    });

    it("names a range's pair from the Field's label, and describes both thumbs", () => {
      const props = { id: "price", label: "Price", hint: "Before shipping", error: "Pick a wider range", disabled: true };
      render({
        render: () => h(Field, props, () => h(Slider, { range: true, labels: price.labels, "aria-labelledby": "price-label" })),
      });
      const group = within(screen.getByRole("group", { name: "Price" }));
      for (const name of ["Lowest price", "Highest price"]) {
        const input = group.getByRole("slider", { name });
        expect(input).toHaveAccessibleDescription("Before shipping Pick a wider range");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toBeDisabled();
      }
    });
  });

  describe("slider/controllable", () => {
    it("binds one value, and follows a change from the page", async () => {
      const volume = ref(50);
      const onCommit = vi.fn();
      render({
        render: () =>
          h(Slider, { value: volume.value, "onUpdate:value": (value: number) => (volume.value = value), "aria-label": "Volume", onCommit }),
      });
      await drag(slider("Volume"), 60);
      expect(volume.value).toBe(60);
      volume.value = 30;
      await nextTick();
      expect(values()).toEqual([30]);
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.3");
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("binds a range's two ends, and moves both at once", async () => {
      const range = ref({ start: 20, end: 40 });
      render({ render: () => h(Slider, { ...price, ...range.value }) });
      range.value = { start: 60, end: 90 };
      await nextTick();
      expect(values()).toEqual([60, 90]);
    });

    it("keeps its own value when nothing is bound", async () => {
      show({ "aria-label": "Volume" });
      await drag(slider("Volume"), 60);
      expect(values()).toEqual([60]);
      expect(slider("Volume")).toHaveAttribute("aria-valuetext", "60");
    });

    it("goes back to the value the page holds, when the page doesn't take a change", async () => {
      show({ value: 50, "aria-label": "Volume", "onUpdate:value": () => {} });
      await drag(slider("Volume"), 60);
      await nextTick();
      expect(values()).toEqual([50]);
    });

    it("follows a new scale", async () => {
      const { rerender } = show({ value: 80, "aria-label": "Volume" });
      await rerender({ max: 50 });
      expect(values()).toEqual([50]);
      await rerender({ max: 200 });
      expect(values()).toEqual([80]);
      expect(root().style.getPropertyValue("--slider--end")).toBe("0.4");
    });
  });

  describe("slider/form-control", () => {
    it("sends one value, or a range's two under one name with the lowest first", () => {
      const { container } = render({
        render: () => h("form", [h(Slider, { name: "volume", value: 50, "aria-label": "Volume" }), h(Slider, { ...price, name: "price" })]),
      });
      expect(sent(container.querySelector("form")!)).toBe("volume=50&price=20&price=80");
    });

    it("goes back to its first values on a reset, without a commit", async () => {
      const volume = ref(50);
      const onCommit = vi.fn();
      const { container } = render({
        render: () =>
          h("form", [
            h(Slider, {
              name: "volume",
              value: volume.value,
              "onUpdate:value": (value: number) => (volume.value = value),
              "aria-label": "Volume",
              onCommit,
            }),
            h(Slider, { range: true, start: 20, end: 40, name: "price", "aria-label": "Price", onCommit }),
          ]),
      });
      const form = container.querySelector("form")!;
      await drag(slider("Volume"), 60);
      await drag(slider("Maximum"), 90);
      await drag(slider("Minimum"), 70);
      expect(sent(form)).toBe("volume=60&price=70&price=90");

      form.reset();
      await nextTask();
      expect(sent(form)).toBe("volume=50&price=20&price=40");
      expect(volume.value).toBe(50);
      expect(onCommit).not.toHaveBeenCalled();
    });

    it("keeps its values when another form resets, or when the page cancels a reset", async () => {
      const { container } = render({
        render: () => [
          h("form", { onReset: (event: Event) => event.preventDefault() }, [h(Slider, { name: "volume", "aria-label": "Volume" })]),
          h("form"),
        ],
      });
      await drag(slider("Volume"), 60);
      for (const form of container.querySelectorAll("form")) {
        form.reset();
      }
      await nextTask();
      expect(values()).toEqual([60]);
    });
  });

  describe("slider/disabled", () => {
    it("can't be focused, changed or sent", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () =>
          h("form", [
            h(Slider, { name: "volume", value: 50, "aria-label": "Volume", disabled: true, orientation: "vertical" }),
            h(Slider, { ...price, name: "price", disabled: true }),
          ]),
      });
      for (const input of screen.getAllByRole("slider")) {
        expect(input).toBeDisabled();
      }
      await user.tab();
      expect(document.body).toHaveFocus();
      expect(sent(container.querySelector("form")!)).toBe("");
    });

    it("is disabled along with a fieldset around it", () => {
      render({ render: () => h("fieldset", { disabled: true }, [h(Slider, { "aria-label": "Volume" })]) });
      expect(slider("Volume")).toBeDisabled();
    });
  });

  describe("slider/root-attributes", () => {
    it("puts a class, other attributes, listeners and a ref on the root", async () => {
      const onPointerdown = vi.fn();
      const instance = ref<ComponentPublicInstance<{ root: HTMLElement }>>();
      render({
        render: () => h(Slider, { ref: instance, class: "volume", "data-testid": "volume", onPointerdown, id: "volume", "aria-label": "Volume" }),
      });
      expect(screen.getByTestId("volume")).toBe(root());
      expect(root()).toHaveClass("slider", "volume");
      expect(instance.value?.root).toBe(root());
      await fireEvent.pointerDown(slider("Volume"));
      expect(onPointerdown).toHaveBeenCalledTimes(1);
      // The id goes to the input, so a label can point at it.
      expect(slider("Volume")).toHaveAttribute("id", "volume");
      expect(root()).not.toHaveAttribute("id");
    });
  });

  describe("slider/deterministic-dom", () => {
    it("renders the same markup every time, and never replaces an input", async () => {
      const props = { ...price, marks: [{ value: 0, label: "$0" }] };
      const first = show(props).container.innerHTML;
      const { container, rerender } = show(props);
      expect(container.innerHTML).toBe(first);

      const inputs = [...container.querySelectorAll("input")];
      await rerender({ start: 30, disabled: true, "aria-invalid": "true", size: "lg" });
      expect([...container.querySelectorAll("input")]).toEqual(inputs);
    });
  });

  describe("slider/data-attributes", () => {
    // Leaves out the attribute Vue scopes the styles with.
    const data = () => Object.fromEntries(Object.entries(root().dataset).filter(([key]) => !key.startsWith("v-")));

    it("marks its parts, and mirrors its look and state on the root", async () => {
      const { rerender } = show({ "aria-label": "Volume" });
      expect([...root().children].map((part) => part.getAttribute("data-slot"))).toEqual(["control", "track", "thumb"]);
      expect(root().querySelector('[data-slot="track"] > [data-slot="fill"]')).toBeInTheDocument();
      expect(data()).toEqual({ orientation: "horizontal", size: "md", color: "primary" });

      await rerender({ range: true, minGap: 5, orientation: "vertical", size: "lg", color: "info", disabled: true });
      expect(data()).toEqual({ range: "", minGap: "5", orientation: "vertical", size: "lg", color: "info", disabled: "" });
    });
  });

  describe("slider/dev-warnings", () => {
    it.each([
      ["no name", {}, "no name"],
      ["a range with no name", { range: true }, "no name"],
      ["a max that isn't above min", { "aria-label": "Volume", min: 10, max: 10 }, "max"],
      ["a step of 0", { "aria-label": "Volume", step: 0 }, "step"],
      ["a gap wider than the scale", { "aria-label": "Price", range: true, minGap: 101 }, "minGap"],
    ])("warns about %s", (_, props, message) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      show(props);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(message), expect.anything());
    });

    it("stays quiet when nothing is wrong", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render({
        render: () => [
          h("label", { for: "volume" }, "Volume"),
          h(Slider, { id: "volume" }),
          h(Slider, { ...price, minGap: 100 }),
        ],
      });
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
