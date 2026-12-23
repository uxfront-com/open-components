import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import ToggleGroup from "./ToggleGroup.vue";

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "map", label: "Map" },
];
const styles = [
  { value: "bold", label: "Bold" },
  { value: "italic", label: "Italic" },
  { value: "underline", label: "Underline" },
];
const icon = () => h("svg");

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const on = () => screen.getAllByRole<HTMLInputElement>("radio").filter((item) => item.checked).map((item) => item.value);

// A form with a group in it, whose value the app binds, along with every value the app heard.
function renderForm(start: string | undefined, onReset?: (event: Event) => void) {
  const value = ref<string | Array<string> | undefined>(start);
  const heard: Array<unknown> = [];
  render({
    render: () =>
      h("form", { onReset }, [
        h(ToggleGroup, {
          options: views,
          name: "view",
          label: "View",
          modelValue: value.value,
          "onUpdate:modelValue": (next: string | Array<string> | undefined) => {
            heard.push(next);
            value.value = next;
          },
        }),
        h("button", { type: "reset" }, "Reset"),
      ]),
  });
  const form = document.querySelector("form")!;
  return { value, heard, form, sent: () => new FormData(form).get("view") };
}

// A reset is over once the browser has put the values back, which is after its event.
const settled = () =>
  new Promise((resolve) => {
    setTimeout(resolve);
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ToggleGroup", () => {
  it("toggle-group/one-on: is a radiogroup of native radios that share a name", () => {
    render(ToggleGroup, { props: { options: views, name: "view", label: "View", modelValue: "list" } });

    const group = screen.getByRole("radiogroup", { name: "View" });
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((item) => [item.tagName, item.type, item.name])).toEqual(views.map(() => ["INPUT", "radio", "view"]));
    expect(on()).toEqual(["list"]);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("toggle-group/one-on: makes up a name of its own without one, so two groups never share their radios", async () => {
    const user = userEvent.setup();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View" }),
        h(ToggleGroup, { options: [{ value: "day", label: "Day" }], label: "Range" }),
      ],
    });

    await user.click(radio("Board"));
    await user.click(radio("Day"));
    expect(radio("Board")).toBeChecked();
    expect(radio("Day")).toBeChecked();
    expect(radio("Board").name).toBeTruthy();
    expect(radio("Board").name).not.toBe(radio("Day").name);
  });

  it("toggle-group/several-on: is a group of buttons with aria-pressed, which never submit a form", () => {
    render(ToggleGroup, { props: { options: styles, multiple: true, label: "Text style", modelValue: ["bold"] } });

    const group = screen.getByRole("group", { name: "Text style" });
    const buttons = within(group).getAllByRole<HTMLButtonElement>("button");
    expect(buttons.map((item) => [item.tagName, item.type, item.getAttribute("aria-pressed")])).toEqual([
      ["BUTTON", "button", "true"],
      ["BUTTON", "button", "false"],
      ["BUTTON", "button", "false"],
    ]);
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("toggle-group/label-stays: keeps an item's label the same on and off", async () => {
    const user = userEvent.setup();
    render(ToggleGroup, { props: { options: styles, multiple: true, label: "Text style" } });

    const bold = button("Bold");
    await user.click(bold);
    expect(bold).toHaveAttribute("aria-pressed", "true");
    expect(bold).toHaveAccessibleName("Bold");
    expect(bold).toHaveTextContent(/^Bold$/);
  });

  it("toggle-group/group-name: takes its name from a label or from visible text, and its description from an ID", () => {
    render({
      render: () => [
        h("h2", { id: "view-heading" }, "How to show your tasks"),
        h("p", { id: "view-hint" }, "Only you see this"),
        h(ToggleGroup, { options: views, ariaLabelledby: "view-heading", ariaDescribedby: "view-hint" }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style" }),
      ],
    });

    const group = screen.getByRole("radiogroup", { name: "How to show your tasks" });
    expect(group).toHaveAccessibleDescription("Only you see this");
    expect(group).not.toHaveAttribute("aria-label");
    expect(screen.getByRole("group", { name: "Text style" })).not.toHaveAttribute("aria-labelledby");
  });

  it("toggle-group/item-name: names every item by its label, icon-only too", () => {
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", iconOnly: true }, { leading: icon }),
        h(ToggleGroup, { options: styles, label: "Text style", multiple: true, iconOnly: true }, { leading: icon }),
      ],
    });

    for (const { label } of views) {
      expect(radio(label)).toBeInTheDocument();
    }
    for (const { label } of styles) {
      expect(button(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("radiogroup")).toHaveAttribute("data-icon-only", "");
  });

  it("toggle-group/icons-hidden: hides icons from assistive technologies, and hands each one its option", () => {
    const { container } = render(ToggleGroup, {
      props: { options: views, label: "View" },
      slots: { leading: ({ option }: { option: { value: string } }) => h("svg", { "data-icon": option.value }) },
    });

    const icons = [...container.querySelectorAll('[data-slot="leading"]')];
    expect(icons.map((item) => item.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    expect(icons.map((item) => item.firstElementChild!.getAttribute("data-icon"))).toEqual(["list", "board", "map"]);
  });

  it("toggle-group/keeps-one-on: leaves the item that's on as it is when it's pressed again, and says nothing", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(ToggleGroup, { props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate } });

    await user.click(radio("List"));
    await user.keyboard(" ");
    expect(on()).toEqual(["list"]);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("toggle-group/all-can-be-off: turns the last one off with multiple", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(ToggleGroup, {
      props: { options: styles, multiple: true, label: "Text style", modelValue: ["bold"], "onUpdate:modelValue": onUpdate },
    });

    await user.click(button("Bold"));
    expect(onUpdate.mock.calls).toEqual([[[]]]);
  });

  it("toggle-group/disabled-inert: never focuses, presses or sends a disabled item", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render({
      render: () => [
        h("form", { "aria-label": "One" }, [
          h(ToggleGroup, {
            options: views.map((option) => ({ ...option, disabled: option.value === "board" })),
            name: "view",
            label: "View",
            modelValue: "board",
            "onUpdate:modelValue": onUpdate,
          }),
        ]),
        h(ToggleGroup, {
          options: styles.map((option) => ({ ...option, disabled: option.value === "italic" })),
          multiple: true,
          label: "Text style",
          "onUpdate:modelValue": onUpdate,
        }),
      ],
    });

    expect(radio("Board")).toBeDisabled();
    expect(new FormData(screen.getByRole<HTMLFormElement>("form")).has("view")).toBe(false);
    await user.click(screen.getByText("Board"));
    await user.click(button("Italic"));
    expect(onUpdate).not.toHaveBeenCalled();
    button("Bold").focus();
    await user.tab();
    expect(button("Underline")).toHaveFocus();
  });

  it("toggle-group/disabled-inert: disables every item while the group is", async () => {
    const user = userEvent.setup();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", modelValue: "list", disabled: true }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style", disabled: true }),
      ],
    });

    for (const item of [...screen.getAllByRole("radio"), ...screen.getAllByRole("button")]) {
      expect(item).toBeDisabled();
    }
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("toggle-group/form-value: sends the value that's on under its name, and nothing with multiple", async () => {
    const user = userEvent.setup();
    const { container } = render({
      render: () =>
        h("form", [
          h(ToggleGroup, { options: views, name: "view", label: "View" }),
          h(ToggleGroup, { options: styles, name: "style", multiple: true, label: "Text style", modelValue: ["bold"] }),
        ]),
    });
    const sent = () => [...new FormData(container.querySelector("form")!).entries()];

    expect(sent()).toEqual([]);
    await user.click(radio("Map"));
    expect(sent()).toEqual([["view", "map"]]);
  });

  describe("toggle-group/form-reset", () => {
    it("goes back to its first value, and the app hears it once, every time", async () => {
      const user = userEvent.setup();
      const { value, heard, sent } = renderForm("list");

      for (const pick of ["Board", "Map"]) {
        await user.click(radio(pick));
        heard.length = 0;
        await user.click(screen.getByRole("button", { name: "Reset" }));
        await settled();
        expect(on()).toEqual(["list"]);
        expect(sent()).toBe("list");
        expect(value.value).toBe("list");
        expect(heard).toEqual(["list"]);
      }
    });

    it("goes back to none when it started with none", async () => {
      const user = userEvent.setup();
      const { value, sent, form } = renderForm(undefined);

      await user.click(radio("Board"));
      form.reset();
      await settled();
      expect(on()).toEqual([]);
      expect(sent()).toBeNull();
      expect(value.value).toBeUndefined();
    });

    it("says nothing when nothing changed", async () => {
      const { heard, form } = renderForm("list");

      form.reset();
      await settled();
      expect(on()).toEqual(["list"]);
      expect(heard).toEqual([]);
    });

    it("changes nothing when the page cancels the reset", async () => {
      const user = userEvent.setup();
      const { value, heard, form } = renderForm("list", (event) => event.preventDefault());

      await user.click(radio("Board"));
      heard.length = 0;
      form.reset();
      await settled();
      expect(on()).toEqual(["board"]);
      expect(value.value).toBe("board");
      expect(heard).toEqual([]);
    });

    it("works without a binding, and leaves a group with multiple as it is", async () => {
      const user = userEvent.setup();
      const { container } = render({
        render: () =>
          h("form", [
            h(ToggleGroup, { options: views, label: "View" }),
            h(ToggleGroup, { options: styles, multiple: true, label: "Text style" }),
          ]),
      });

      await user.click(radio("Board"));
      await user.click(button("Bold"));
      container.querySelector("form")!.reset();
      await settled();
      expect(on()).toEqual([]);
      expect(button("Bold")).toHaveAttribute("aria-pressed", "true");
      await user.click(radio("Board"));
      expect(on()).toEqual(["board"]);
    });
  });

  it("toggle-group/one-event: fires once for each change, with the new value", async () => {
    const user = userEvent.setup();
    const one = vi.fn();
    const several = vi.fn();
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", "onUpdate:modelValue": one }),
        h(ToggleGroup, { options: styles, multiple: true, label: "Text style", "onUpdate:modelValue": several }),
      ],
    });

    await user.click(screen.getByText("Board"));
    await user.keyboard("{ArrowDown}");
    expect(one.mock.calls).toEqual([["board"], ["map"]]);

    await user.click(button("Underline"));
    await user.click(button("Bold"));
    await user.click(button("Underline"));
    expect(several.mock.calls).toEqual([[["underline"]], [["underline", "bold"]], [["bold"]]]);
  });

  it("toggle-group/one-event: says nothing when the app sets the value", async () => {
    const onUpdate = vi.fn();
    const { rerender } = render(ToggleGroup, {
      props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate },
    });

    await rerender({ modelValue: "map" });
    expect(on()).toEqual(["map"]);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("toggle-group/value-shape: is a string, or an array with multiple, and never changes the array it was given", async () => {
    const user = userEvent.setup();
    const view = ref<string | Array<string> | undefined>("list");
    const style = ref<string | Array<string> | undefined>(["bold"]);
    const given = style.value;
    render({
      render: () => [
        h(ToggleGroup, { options: views, label: "View", modelValue: view.value, "onUpdate:modelValue": (next) => (view.value = next) }),
        h(ToggleGroup, {
          options: styles,
          multiple: true,
          label: "Text style",
          modelValue: style.value,
          "onUpdate:modelValue": (next) => (style.value = next),
        }),
      ],
    });

    await user.click(radio("Map"));
    await user.click(button("Italic"));
    expect(view.value).toBe("map");
    expect(style.value).toEqual(["bold", "italic"]);
    expect(given).toEqual(["bold"]);
  });

  it("toggle-group/value-shape: shows the value the app holds, even when the app refuses a change", async () => {
    const user = userEvent.setup();
    render(ToggleGroup, { props: { options: views, label: "View", modelValue: "list", "onUpdate:modelValue": () => {} } });

    await user.click(radio("Board"));
    await nextTick();
    expect(on()).toEqual(["list"]);
  });

  it("toggle-group/root-attributes: puts attributes, classes and listeners on the group", async () => {
    const user = userEvent.setup();
    const onFocusin = vi.fn();
    render(ToggleGroup, {
      props: { options: views, label: "View" },
      attrs: { id: "view", class: "toolbar", dir: "rtl", "data-testid": "view", onFocusin },
    });

    const group = screen.getByRole("radiogroup");
    expect(group).toHaveClass("toggle-group", "toolbar");
    expect(group).toHaveAttribute("id", "view");
    expect(group).toHaveAttribute("dir", "rtl");
    expect(group).toHaveAttribute("data-testid", "view");
    await user.tab();
    expect(onFocusin).toHaveBeenCalledTimes(1);
  });

  it("toggle-group/first-render: has what's on in the server's markup", async () => {
    const one = await renderToString(createSSRApp({ render: () => h(ToggleGroup, { options: views, label: "View", modelValue: "board" }) }));
    const several = await renderToString(
      createSSRApp({ render: () => h(ToggleGroup, { options: styles, multiple: true, label: "Text style", modelValue: ["bold", "underline"] }) }),
    );

    expect([...one.matchAll(/<input[^>]*>/g)].map(([tag]) => /\schecked/.test(tag))).toEqual([false, true, false]);
    expect([...several.matchAll(/aria-pressed="(\w+)"/g)].map(([, pressed]) => pressed)).toEqual(["true", "false", "true"]);
  });

  it("toggle-group/works-without-script: keeps what people picked before the script loaded, and tells the app", async () => {
    const onUpdate = vi.fn();
    const app = () => createSSRApp({ render: () => h(ToggleGroup, { options: views, name: "view", label: "View", modelValue: "list", "onUpdate:modelValue": onUpdate }) });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = await renderToString(app());

    radio("Map").checked = true;
    const client = app();
    client.mount(container);
    await nextTick();
    expect(onUpdate.mock.calls).toEqual([["map"]]);
    expect(warn).not.toHaveBeenCalled();
    client.unmount();
    container.remove();
  });

  it("toggle-group/deterministic-dom: renders the same markup for the same props, with its parts in a fixed order", async () => {
    const props = { options: views, name: "view", label: "View", modelValue: "list" };
    const options = { props, slots: { leading: icon } };
    const { container, rerender } = render(ToggleGroup, options);
    expect(render(ToggleGroup, options).container.innerHTML).toBe(container.innerHTML);

    const root = container.firstElementChild!;
    const slots = () => [...root.children].map((item) => [...item.children].map((part) => part.getAttribute("data-slot")));
    expect(slots()).toEqual(views.map(() => ["control", "leading", "label"]));
    const items = [...root.children];
    await rerender({ modelValue: "map", disabled: true });
    expect([...root.children]).toEqual(items);
  });

  it("toggle-group/data-attributes: mirrors its orientation and its size, and marks its parts", async () => {
    const { container, rerender } = render(ToggleGroup, { props: { options: views, label: "View" } });

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).not.toHaveAttribute("data-icon-only");
    expect(root).not.toHaveAttribute("aria-orientation");
    expect([...root.children].map((item) => item.getAttribute("data-slot"))).toEqual(["item", "item", "item"]);
    await rerender({ orientation: "vertical", size: "lg" });
    expect(root).toHaveAttribute("data-orientation", "vertical");
    expect(root).toHaveAttribute("data-size", "lg");
  });

  it("toggle-group/dev-warnings: warns about a group with no name, and about iconOnly with no icon", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(ToggleGroup, { props: { options: views, label: " " } });
    expect(warn.mock.calls.map(([message]) => message)).toEqual([expect.stringContaining("no accessible name")]);

    warn.mockClear();
    render(ToggleGroup, { props: { options: views, label: "View", iconOnly: true } });
    expect(warn.mock.calls.map(([message]) => message)).toEqual([expect.stringContaining("no leading slot")]);

    warn.mockClear();
    render(ToggleGroup, { props: { options: views, ariaLabelledby: "heading", iconOnly: true }, slots: { leading: icon } });
    expect(warn).not.toHaveBeenCalled();
  });
});
