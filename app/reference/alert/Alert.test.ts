import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick, ref } from "vue";
import Button from "../button/Button.vue";
import Alert from "./Alert.vue";
import type { AlertProps, AlertType } from "./Alert.vue";

const TYPES: Array<AlertType> = ["info", "success", "warning", "error"];

// The page shares one live region, so each test starts without it, and with the clock in its hands.
beforeEach(() => {
  document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // The clock starts at 0, where every region looks new. A page has been open for a while.
  vi.advanceTimersByTime(10_000);
});

afterEach(() => {
  vi.useRealTimers();
});

// What screen readers hear politely, once the region has been there long enough.
function heard() {
  vi.advanceTimersByTime(100);
  return [...document.querySelectorAll('[role="status"] > *')].map((node) => node.textContent);
}

const root = (container: Element) => container.querySelector<HTMLElement>(".alert")!;
const slots = (container: Element) =>
  // The parts inside a Button are its own business.
  [...root(container).querySelectorAll("[data-slot]:not(button *)")].map((part) => part.getAttribute("data-slot"));

describe("Alert", () => {
  describe("alert/type-not-color", () => {
    it("draws a different icon shape for each type, hidden from screen readers", () => {
      const shapes = TYPES.map((type) => {
        const { container } = render(Alert, { props: { type }, slots: { default: () => "Message" } });
        const icon = container.querySelector('[data-slot="icon"]')!;
        expect(icon).toHaveAttribute("aria-hidden", "true");
        return icon.innerHTML;
      });
      expect(new Set(shapes).size).toBe(TYPES.length);
    });
  });

  describe("alert/type-said", () => {
    it("says every type but info before the text", () => {
      const text = TYPES.map((type) => {
        const { container } = render(Alert, { props: { type, heading: "Heading" } });
        return container.querySelector('[data-slot="content"]')!.textContent;
      });
      expect(text).toEqual(["Heading", "Success: Heading", "Warning: Heading", "Error: Heading"]);
    });

    it("takes the types' words in other languages, and keeps the rest", () => {
      const typeLabels = { error: "خطأ" };
      const { container } = render({
        render: () => [
          h(Alert, { type: "error", heading: "فشل الدفع", typeLabels }),
          h(Alert, { type: "warning", heading: "Heading", typeLabels }),
        ],
      });
      const said = [...container.querySelectorAll('[data-slot="type"]')].map((type) => type.textContent);
      expect(said).toEqual(["خطأ: ", "Warning: "]);
    });
  });

  describe("alert/quiet-by-default", () => {
    it.each(TYPES)("announces nothing and has no role, as %s", (type) => {
      const { container } = render(Alert, {
        props: { type, heading: "Payment failed", closable: true },
        slots: { default: () => "Your bank declined the card." },
      });

      expect(heard()).toEqual([]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(root(container)).not.toHaveAttribute("role");
      expect(container.querySelector("[aria-live], [role]")).toBeNull();
    });
  });

  describe("alert/announce-polite", () => {
    it("says the type, the heading and the message once, as sentences", async () => {
      const heading = ref("Payment received");
      render({
        render: () =>
          h(Alert, { type: "success", heading: heading.value, announce: "polite" }, () => "Your plan is active."),
      });

      expect(heard()).toEqual(["Success: Payment received. Your plan is active."]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      // A change to one that's showing isn't announced: a new message is a new alert.
      heading.value = "Payment confirmed";
      await nextTick();
      expect(heard()).toHaveLength(1);
    });

    it("says the type in the word it's given", () => {
      render(Alert, {
        props: { type: "error", heading: "فشل الدفع", announce: "polite", typeLabels: { error: "خطأ" } },
      });

      expect(heard()).toEqual(["خطأ: فشل الدفع."]);
    });

    it("never says its actions or its close button", () => {
      render(Alert, {
        props: { heading: "A new version is ready", announce: "polite", closable: true },
        slots: { actions: () => h(Button, null, () => "Update") },
      });

      expect(heard()).toEqual(["A new version is ready."]);
    });

    it("waits for the region its own buttons just added, so it's heard", () => {
      render(Alert, { props: { heading: "Payment received", announce: "polite", closable: true } });

      const region = document.querySelector('[role="status"]')!;
      expect(region).toBeEmptyDOMElement();
      vi.advanceTimersByTime(99);
      expect(region).toBeEmptyDOMElement();
      vi.advanceTimersByTime(1);
      expect(region).toHaveTextContent("Payment received");
    });

    it("says two alerts that show at once, in order", () => {
      render({
        render: () => [
          h(Alert, { announce: "polite", heading: "Payment received" }),
          h(Alert, { announce: "polite", heading: "3 files uploaded" }),
        ],
      });

      expect(heard()).toEqual(["Payment received.", "3 files uploaded."]);
    });

    it("reads each paragraph, list item and line as a sentence, and inline text as part of one", () => {
      render(Alert, {
        props: { announce: "polite", type: "error", heading: "Couldn't import 2 files" },
        slots: {
          default: () => [
            h("p", ["Fix ", h("strong", "these"), " files:"]),
            h("ul", [h("li", "report.csv"), h("li", [h("a", { href: "#" }, "notes.txt")])]),
            h("p", ["Or skip them?", h("br"), "It's   up\n to you"]),
            h("span", { "aria-hidden": "true" }, "→"),
            h("p", { style: "display: none" }, "Hidden"),
          ],
        },
      });

      expect(heard()).toEqual([
        "Error: Couldn't import 2 files. Fix these files: report.csv. notes.txt. Or skip them? It's up to you.",
      ]);
    });

    it("reads an image's alt, and leaves out what's there but not visible", () => {
      render(Alert, {
        props: { announce: "polite" },
        slots: {
          default: () => [
            "Pay with ",
            h("img", { alt: "Visa" }),
            h("img", { alt: "" }),
            " now",
            h("span", { style: "visibility: hidden" }, [
              " or later",
              h("img", { alt: "Mastercard" }),
              h("span", { style: "visibility: visible" }, " to finish"),
            ]),
          ],
        },
      });

      expect(heard()).toEqual(["Pay with Visa now to finish."]);
    });
  });

  describe("alert/announce-assertive", () => {
    it("puts role=alert on its text, and leaves its buttons out of it", () => {
      const { container } = render(Alert, {
        props: { type: "error", heading: "Connection lost", announce: "assertive", closable: true },
        slots: { default: () => "Your changes aren't saved.", actions: () => h(Button, null, () => "Retry") },
      });

      const alert = screen.getByRole("alert");
      expect(alert).toHaveAttribute("data-slot", "content");
      expect(alert).toHaveTextContent("Error: Connection lost");
      expect(alert).toHaveTextContent("Your changes aren't saved.");
      expect(within(alert).queryByRole("button")).not.toBeInTheDocument();
      expect(root(container)).not.toHaveAttribute("role");
      // Said by its role, so not a second time through the polite region.
      expect(heard()).toEqual([]);
    });
  });

  describe("alert/no-focus", () => {
    it("leaves focus where it was as it appears, however it's announced", async () => {
      const shown = ref(false);
      render({
        render: () => [
          h("button", { type: "button" }, "Save"),
          shown.value &&
            (["polite", "assertive"] as const).map((announce) =>
              h(Alert, { announce, closable: true, heading: "Payment failed" }),
            ),
        ],
      });
      const save = screen.getByRole("button", { name: "Save" });
      save.focus();

      shown.value = true;
      await nextTick();
      heard();
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(save).toHaveFocus();
    });
  });

  describe("alert/no-timeout", () => {
    it.each(TYPES)("never closes on its own, as %s", (type) => {
      const onClose = vi.fn();
      const { container } = render(Alert, {
        props: { type, heading: "Heading", announce: "polite", closable: true, onClose },
      });

      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
      expect(onClose).not.toHaveBeenCalled();
      expect(root(container)).toBeInTheDocument();
    });
  });

  describe("alert/heading-optional", () => {
    it("has no heading without one, a paragraph with one, and a real heading at the level it's given", () => {
      const { container } = render({
        render: () => [
          h(Alert, null, () => "Message"),
          h(Alert, { heading: "Payment received" }),
          h(Alert, { heading: "There's a problem", headingLevel: 2 }),
        ],
      });

      const [none, plain] = [...container.querySelectorAll(".alert")];
      expect(none!.querySelector('[data-slot="heading"]')).toBeNull();
      expect(plain!.querySelector('[data-slot="heading"]')!.tagName).toBe("P");
      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(screen.getByRole("heading", { name: "There's a problem", level: 2 })).toBeInTheDocument();
    });
  });

  describe("alert/close-button", () => {
    it("has none by default", () => {
      render(Alert, { props: { heading: "Heading" } });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("comes last, after the actions, and closes with Enter and Space", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onClose = vi.fn();
      render(Alert, {
        props: { heading: "Storage is almost full", closable: true, onClose },
        slots: { actions: () => h(Button, null, () => "Upgrade") },
      });

      await user.tab();
      expect(screen.getByRole("button", { name: "Upgrade" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(onClose).toHaveBeenCalledTimes(2);
    });
  });

  describe("alert/stateless", () => {
    it("stays in the page after Close and Escape, until the app removes it", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onClose = vi.fn();
      const { container } = render(Alert, { props: { heading: "Heading", closable: true, onClose } });

      await user.click(screen.getByRole("button", { name: "Close" }));
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(root(container)).toBeInTheDocument();

      await user.keyboard("{Escape}");
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("alert/native-attributes", () => {
    it("puts attributes, classes, listeners and refs on its root", async () => {
      const onFocus = vi.fn();
      const alert = ref<{ $el: HTMLElement }>();
      render({
        render: () =>
          h(Alert, {
            ref: alert,
            id: "errors",
            class: "summary",
            role: "group",
            "aria-label": "Errors",
            tabindex: -1,
            type: "error",
            heading: "There's a problem",
            onFocus,
          }),
      });

      const group = screen.getByRole("group", { name: "Errors" });
      expect(group).toHaveAttribute("id", "errors");
      expect(group).toHaveClass("alert", "summary");
      expect(alert.value?.$el).toBe(group);
      group.focus();
      expect(group).toHaveFocus();
      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe("alert/role-and-name", () => {
    it("has native buttons, named by their labels, that never submit a form", () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      render({
        render: () =>
          h("form", { onSubmit }, [
            h(
              Alert,
              { heading: "Storage is almost full", closable: true, closeLabel: "Close storage warning" },
              { actions: () => h(Button, null, () => "Upgrade") },
            ),
          ]),
      });

      screen.getByRole("button", { name: "Upgrade" }).click();
      screen.getByRole("button", { name: "Close storage warning" }).click();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe("alert/deterministic-dom", () => {
    it("renders the same markup every time, with its parts in a fixed order", () => {
      const options = {
        props: { type: "error", heading: "Payment failed", closable: true } satisfies AlertProps,
        slots: { default: () => "Your bank declined the card.", actions: () => h(Button, null, () => "Retry") },
      };
      const first = render(Alert, options).container.innerHTML;
      const { container } = render(Alert, options);
      expect(container.innerHTML).toBe(first);
      expect(slots(container)).toEqual(["icon", "content", "type", "heading", "body", "actions", "close"]);
      expect(container.innerHTML).not.toMatch(/\bid=/);
    });

    it("only renders the parts it's given", () => {
      const message = render(Alert, { slots: { default: () => "Message" } });
      expect(slots(message.container)).toEqual(["icon", "content", "body"]);

      const heading = render(Alert, { props: { heading: "Heading" } });
      expect(slots(heading.container)).toEqual(["icon", "content", "heading"]);
    });
  });

  describe("alert/data-attributes", () => {
    it("mirrors its type as data-type, info by default, and marks its parts with data-slot", () => {
      const { container } = render({
        render: () => [h(Alert, { heading: "Heading" }), h(Alert, { type: "error", heading: "Heading" })],
      });
      const types = [...container.querySelectorAll(".alert")].map((alert) => alert.getAttribute("data-type"));
      expect(types).toEqual(["info", "error"]);
      expect(container.querySelectorAll('[data-slot="content"] > [data-slot="heading"]')).toHaveLength(2);
    });
  });

  describe("alert/dev-warnings", () => {
    it("warns in development when it has nothing to say, and stays silent", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(Alert, { props: { type: "error", announce: "polite", closable: true }, slots: { default: () => " " } });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("no heading and no message"), expect.anything());
      expect(heard()).toEqual([]);

      warn.mockClear();
      render(Alert, { props: { heading: "Payment failed" } });
      render(Alert, { slots: { default: () => "Your bank declined the card." } });
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });
});
