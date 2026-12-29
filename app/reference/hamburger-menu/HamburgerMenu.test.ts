import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import HamburgerMenu from "./HamburgerMenu.vue";

const button = () => screen.getByRole("button");
const bars = () => button().querySelector(".hamburger-menu-inner");
// Vue adds comments and a scoping attribute of its own, and they aren't part of the contract.
const markup = (html: string) => html.replaceAll(/<!--.*?-->/gs, "").replaceAll(/ data-v-\w+(="")?/g, "");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("HamburgerMenu", () => {
  it("hamburger-menu/three-bars: draws the bars in an element that screen readers skip, open and closed", async () => {
    render(HamburgerMenu);
    expect(bars()).toHaveAttribute("aria-hidden", "true");
    expect(bars()).toBeEmptyDOMElement();

    await userEvent.click(button());
    expect(bars()).toHaveAttribute("aria-hidden", "true");
  });

  it('hamburger-menu/one-name: is named "Menu", the same open and closed', async () => {
    render(HamburgerMenu);
    expect(button()).toHaveAccessibleName("Menu");

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    expect(button()).toHaveAccessibleName("Menu");
  });

  it("hamburger-menu/one-name: takes a name of yours", () => {
    render(HamburgerMenu, { props: { label: "Menü" } });
    expect(button()).toHaveAccessibleName("Menü");
  });

  it("hamburger-menu/label-in-name: is named by the word it shows, with no aria-label beside it", () => {
    render(HamburgerMenu, { props: { label: "Menü", showLabel: true } });
    expect(screen.getByText("Menü")).toBeVisible();
    expect(button()).toHaveAccessibleName("Menü");
    expect(button()).not.toHaveAttribute("aria-label");
  });

  it("hamburger-menu/expanded: is a button that says whether it's open, and never submits a form", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render({ render: () => h("form", { onSubmit }, [h(HamburgerMenu)]) });
    expect(button().tagName).toBe("BUTTON");
    expect(button()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("hamburger-menu/keyboard: Enter and Space press it, and focus stays on it", async () => {
    render(HamburgerMenu);
    await userEvent.tab();
    expect(button()).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(button()).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(button()).toHaveFocus();
  });

  it("hamburger-menu/return-focus: has focus after a press, so what it opens can give it back", () => {
    render(HamburgerMenu);
    // A click that moves no focus, like Safari's.
    button().click();
    expect(button()).toHaveFocus();
  });

  it("hamburger-menu/no-menu-role: promises no menu, open or closed", async () => {
    render(HamburgerMenu);
    expect(button()).not.toHaveAttribute("aria-haspopup");
    expect(button()).not.toHaveAttribute("role");

    await userEvent.click(button());
    expect(button()).not.toHaveAttribute("aria-haspopup");
  });

  it("hamburger-menu/controlled: starts open when told to", () => {
    render(HamburgerMenu, { props: { open: true } });
    expect(button()).toHaveAttribute("aria-expanded", "true");
  });

  it("hamburger-menu/controlled: follows open, and tells the app about each press", async () => {
    const open = ref(false);
    render({
      render: () =>
        h(HamburgerMenu, {
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
        }),
    });

    await userEvent.click(button());
    expect(open.value).toBe(true);

    // What it opens can close in other ways, like Escape.
    open.value = false;
    await vi.waitFor(() => expect(button()).toHaveAttribute("aria-expanded", "false"));
  });

  it("hamburger-menu/controlled: stays as it is when the app says no", async () => {
    render(HamburgerMenu, { props: { open: false, "onUpdate:open": () => {} } });
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });

  it("hamburger-menu/controlled: agrees with a popover that reports its own state after the press", async () => {
    const open = ref(false);
    // The browser opens the popover from `popovertarget`, then fires `toggle` with the new state.
    const onToggle = (newState: "open" | "closed") => (open.value = newState === "open");
    render({
      render: () =>
        h(HamburgerMenu, {
          popovertarget: "list",
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
        }),
    });

    await userEvent.click(button());
    onToggle("open");
    expect(open.value).toBe(true);
    await userEvent.click(button());
    onToggle("closed");
    await vi.waitFor(() => expect(button()).toHaveAttribute("aria-expanded", "false"));
  });

  it("hamburger-menu/controlled: follows open when it's only bound one way, as in a Navigation Menu", async () => {
    const { rerender } = render(HamburgerMenu, { props: { open: false, popovertarget: "list" } });
    await userEvent.click(button());
    await rerender({ open: true });
    expect(button()).toHaveAttribute("aria-expanded", "true");

    // Escape closes the list, and only the Navigation Menu hears about it.
    await rerender({ open: false });
    expect(button()).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button());
    await rerender({ open: true });
    expect(button()).toHaveAttribute("aria-expanded", "true");
  });

  it("hamburger-menu/attributes: passes everything else to the button", async () => {
    const onFocus = vi.fn();
    render(HamburgerMenu, {
      attrs: { "aria-controls": "list", popovertarget: "list", id: "menu", class: "site-menu", disabled: true, onFocus },
    });
    expect(button()).toHaveAttribute("aria-controls", "list");
    expect(button()).toHaveAttribute("popovertarget", "list");
    expect(button()).toHaveAttribute("id", "menu");
    expect(button()).toHaveClass("hamburger-menu", "site-menu");
    expect(button()).toBeDisabled();

    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });

  it("hamburger-menu/attributes: passes aria-haspopup for a Drawer", () => {
    render(HamburgerMenu, { attrs: { "aria-haspopup": "dialog" } });
    expect(button()).toHaveAttribute("aria-haspopup", "dialog");
  });

  it.each([false, true])("hamburger-menu/dev-warnings: warns when its name is empty, with showLabel %s", (showLabel) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(HamburgerMenu, { props: { label: " ", showLabel } });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[HamburgerMenu] has no accessible name"), button());
  });

  it("hamburger-menu/dev-warnings: says nothing when it has a name, from its label or from the page", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(HamburgerMenu);
    render(HamburgerMenu, { props: { showLabel: true } });
    render(HamburgerMenu, { props: { label: "" }, attrs: { "aria-labelledby": "heading" } });
    expect(warn).not.toHaveBeenCalled();
  });

  it("hamburger-menu/deterministic-dom: renders the same markup every time, on the server too", async () => {
    const list = { "aria-controls": "list", popovertarget: "list" };
    const server = () => renderToString(createSSRApp(() => h(HamburgerMenu, list)));
    const html = await server();
    expect(markup(html)).toBe(
      '<button type="button" class="hamburger-menu" aria-label="Menu" aria-expanded="false" data-size="md" data-color="neutral" aria-controls="list" popovertarget="list"><span class="hamburger-menu-inner" aria-hidden="true"></span></button>',
    );
    expect(await server()).toBe(html);

    const { container } = render(HamburgerMenu, { attrs: list });
    expect(markup(container.innerHTML)).toBe(markup(html));
  });

  it("hamburger-menu/data-attributes: marks the word it shows", () => {
    render(HamburgerMenu, { props: { showLabel: true, size: "lg", color: "dark" } });
    expect(screen.getByText("Menu")).toHaveAttribute("data-slot", "label");
    expect(button()).toHaveAttribute("data-size", "lg");
    expect(button()).toHaveAttribute("data-color", "dark");
  });
});
