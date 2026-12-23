import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h } from "vue";
import type { VNode } from "vue";
import { renderToString } from "vue/server-renderer";
import Button from "../button/Button.vue";
import Input from "../input/Input.vue";
import FieldGroup from "./FieldGroup.vue";

const controls = (): Array<VNode> => [
  h(Input, { "aria-label": "Amount to convert" }),
  h(Button, () => "Convert"),
];

const root = (container: Element) => container.firstElementChild!;

describe("field-group/role-with-name", () => {
  it("is a group named by its label, and its controls keep their own names", () => {
    render(FieldGroup, { props: { label: "Convert money" }, slots: { default: controls } });

    const group = screen.getByRole("group", { name: "Convert money" });
    expect(within(group).getByRole("textbox", { name: "Amount to convert" })).toBeVisible();
    expect(within(group).getByRole("button", { name: "Convert" })).toBeVisible();
  });

  it("takes its name from visible text with ariaLabelledby, which wins over label", () => {
    render({
      render: () => [
        h("h2", { id: "convert" }, "Convert money"),
        h(FieldGroup, { ariaLabelledby: "convert", label: "Something else" }, controls),
      ],
    });

    expect(screen.getByRole("group", { name: "Convert money" })).not.toHaveAttribute("aria-label");
  });

  it("is a group when only visible text names it", () => {
    render({
      render: () => [
        h("h2", { id: "convert" }, "Convert money"),
        h(FieldGroup, { ariaLabelledby: "convert" }, controls),
      ],
    });

    expect(screen.getByRole("group", { name: "Convert money" })).toBeVisible();
  });

  it("has no role without a name, and none with an empty one", async () => {
    const { container, rerender } = render(FieldGroup, { slots: { default: controls } });
    expect(root(container)).not.toHaveAttribute("role");
    expect(root(container)).not.toHaveAttribute("aria-label");

    await rerender({ label: "", ariaLabelledby: "" });
    expect(screen.queryByRole("group")).toBeNull();
    expect(root(container)).not.toHaveAttribute("aria-label");
    expect(root(container)).not.toHaveAttribute("aria-labelledby");
  });

  it("is described by the text ariaDescribedby points at", () => {
    render({
      render: () => [
        h(FieldGroup, { label: "Convert money", ariaDescribedby: "rate" }, controls),
        h("p", { id: "rate" }, "1 euro is 1.08 dollars"),
      ],
    });

    expect(screen.getByRole("group")).toHaveAccessibleDescription("1 euro is 1.08 dollars");
  });
});

describe("field-group/native-keys", () => {
  it("keeps a tab stop for each control, in the order of the code, and leaves the arrow keys alone", async () => {
    const onClick = vi.fn();
    render(FieldGroup, {
      props: { label: "Convert money", orientation: "vertical" },
      slots: { default: () => [h(Input, { "aria-label": "Amount" }), h(Button, { onClick }, () => "Convert"), h(Button, () => "Swap")] },
    });
    const user = userEvent.setup();

    await user.tab();
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("button", { name: "Convert" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
    await user.tab();
    expect(screen.getByRole("button", { name: "Swap" })).toHaveFocus();
  });
});

describe("field-group/native-disabled", () => {
  it("is disabled by a fieldset around it", () => {
    render({ render: () => h("fieldset", { disabled: true }, h(FieldGroup, null, controls)) });

    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

describe("field-group/root-attributes", () => {
  it("puts the attributes, classes and styles it's given on the group", () => {
    const { container } = render(FieldGroup, {
      attrs: { id: "convert", class: "wide", style: "margin: 1px", dir: "rtl", "data-test": "convert" },
      slots: { default: controls },
    });

    expect(root(container)).toHaveAttribute("id", "convert");
    expect(root(container)).toHaveClass("field-group", "wide");
    expect(root(container)).toHaveStyle({ margin: "1px" });
    expect(root(container)).toHaveAttribute("dir", "rtl");
    expect(root(container)).toHaveAttribute("data-test", "convert");
  });
});

describe("field-group/data-attributes", () => {
  it("mirrors its orientation and block as data attributes, which its styles read", async () => {
    const { container, rerender } = render(FieldGroup, { slots: { default: controls } });
    expect(root(container)).toHaveAttribute("data-orientation", "horizontal");
    expect(root(container)).not.toHaveAttribute("data-block");

    await rerender({ orientation: "responsive", block: true });
    expect(root(container)).toHaveAttribute("data-orientation", "responsive");
    expect(root(container)).toHaveAttribute("data-block", "");
  });
});

describe("field-group/deterministic-dom", () => {
  const group = () => h(FieldGroup, { label: "Convert money", orientation: "responsive" }, controls);

  // Each element with its attributes, which the server and the client write in different orders.
  const markup = (element: Element) =>
    [...element.querySelectorAll("*")].map((child) =>
      [child.tagName, ...[...child.attributes].map(({ name, value }) => `${name}="${value}"`).sort()].join(" "),
    );

  it("renders the same markup on the server as on the client, with the name in it and no generated IDs", async () => {
    const server = document.createElement("div");
    server.innerHTML = await renderToString(createSSRApp({ render: group }));
    const { container } = render({ render: group });

    expect(markup(server)).toEqual(markup(container));
    expect(server.querySelector('[role="group"]')).toHaveAttribute("aria-label", "Convert money");
    expect(server.querySelector("[id]")).toBeNull();
  });

  it("adds no element around the controls, and no attribute to them", () => {
    const { container } = render(FieldGroup, { slots: { default: controls } });
    const alone = render({ render: controls });

    expect([...root(container).children].map((child) => child.outerHTML)).toEqual(
      [...alone.container.children].map((child) => child.outerHTML),
    );
  });
});
