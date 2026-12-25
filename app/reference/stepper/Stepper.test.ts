import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import StepperInPlaceExample from "~/components/content/stepper/examples/StepperInPlaceExample.vue";
import Stepper from "./Stepper.vue";
import type { StepperStep } from "./Stepper.vue";
import source from "./Stepper.vue?raw";

// One step in each state: done, failed, current, optional and not done yet.
const STEPS: Array<StepperStep> = [
  { value: "cart", label: "Cart", status: "done" },
  { value: "address", label: "Address", status: "error" },
  { value: "delivery", label: "Delivery", reachable: true },
  { value: "gift", label: "Gift note", optional: true },
  { value: "payment", label: "Payment" },
];
const LINKS = STEPS.map((step) => ({ ...step, href: `/checkout/${step.value}` }));

let warn: MockInstance;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
});

const mount = (props: Record<string, unknown> = {}) =>
  render(Stepper, { props: { steps: STEPS, modelValue: "delivery", ...props } });

const items = () => screen.getAllByRole("listitem");
const control = (index: number) => items()[index]!.querySelector<HTMLElement>('[data-slot="control"]')!;
const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
// What screen readers read: the text, leaving out what's hidden from them.
const heard = (step: HTMLElement) => {
  const copy = step.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
  return copy.textContent!.replaceAll(/\s+/g, " ").trim();
};
const currentSteps = (container: Element) => [...container.querySelectorAll("[aria-current]")];

describe("Stepper", () => {
  describe("stepper/target-size", () => {
    it("draws no mark smaller than 24px in any size, and keeps every step and the line at least that tall", () => {
      // jsdom has no layout, so this reads the styles. A test in the browser measures them.
      const marks = [...source.matchAll(/--stepper--marker--size: ([\d.]+)rem/g)].map(([, rem]) => Number(rem));
      expect(marks).toHaveLength(3);
      expect(Math.min(...marks)).toBeGreaterThanOrEqual(1.5);
      expect(source).toMatch(/\[data-slot="control"\] \{[^}]*min-width: 1\.5rem;[^}]*min-height: 1\.5rem;/);
      expect(source).toMatch(/\[data-slot="trigger"\] \{[^}]*min-height: 1\.5rem;/);
    });
  });

  describe("stepper/nothing-hidden", () => {
    it("has a native line that opens, with the whole list right after it and never inside it", () => {
      const { container } = mount();
      const line = slot(container, "summary");
      expect(line.tagName).toBe("DETAILS");
      expect(line).not.toHaveAttribute("open");
      expect(line.firstElementChild!.tagName).toBe("SUMMARY");
      expect(line.nextElementSibling).toBe(screen.getByRole("list"));
      expect(within(line).queryByRole("list")).toBeNull();
      expect(items()).toHaveLength(STEPS.length);
    });

    it("says the current step's number and whole name in the line, and names each step that needs a fix", () => {
      const { container } = mount();
      expect(heard(slot(container, "trigger"))).toBe("Step 3 of 5 Delivery Address, needs a fix");
    });

    it("stays as people left it when the step changes", async () => {
      const { container } = render(Stepper, { props: { steps: STEPS } });
      const line = slot(container, "summary") as HTMLDetailsElement;
      line.open = true;
      await userEvent.click(control(1));
      expect(line.open).toBe(true);
      expect(heard(slot(container, "trigger"))).toContain("Step 2 of 5 Address");
    });
  });

  describe("stepper/goes-back", () => {
    it.each([
      ["a click", (step: HTMLElement) => userEvent.click(step)],
      ["a tap", (step: HTMLElement) => userEvent.pointer({ keys: "[TouchA]", target: step })],
      ["Enter", (step: HTMLElement) => (step.focus(), userEvent.keyboard("{Enter}"))],
      ["Space", (step: HTMLElement) => (step.focus(), userEvent.keyboard(" "))],
    ])("goes to a step people have reached with %s, and says so once", async (_, press) => {
      const { emitted } = mount();
      await press(control(0));
      expect(emitted("update:modelValue")).toEqual([["cart"]]);
    });

    it("says nothing when people press the step they're on", async () => {
      const { emitted } = mount();
      await userEvent.click(control(2));
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("fires nothing for the first step when no value is set, since it's already the current one", async () => {
      const { emitted } = mount({ modelValue: undefined });
      expect(control(0)).toHaveAttribute("aria-current", "step");
      await userEvent.click(control(0));
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("links a step to its page once people can go there", () => {
      mount({ steps: LINKS });
      expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
        "/checkout/cart",
        "/checkout/address",
        "/checkout/delivery",
      ]);
      expect(screen.queryByRole("button")).toBeNull();
    });
  });

  describe("stepper/not-ahead", () => {
    it("shows a step nobody has reached as plain text, with no tab stop and nothing to press", async () => {
      const { emitted } = mount();
      for (const index of [3, 4]) {
        expect(control(index).tagName).toBe("SPAN");
        expect(control(index)).not.toHaveAttribute("tabindex");
        await userEvent.click(control(index));
      }
      expect(emitted("update:modelValue")).toBeUndefined();

      control(2).focus();
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it("lets reachable win over the status, both ways, and gives a step with an href no link before that", () => {
      mount({
        steps: [
          { value: "a", label: "A", status: "done", reachable: false, href: "/a" },
          { value: "b", label: "B", href: "/b" },
          { value: "c", label: "C", reachable: true, href: "/c" },
        ],
        modelValue: "b",
      });
      expect([0, 1, 2].map((index) => control(index).tagName)).toEqual(["SPAN", "SPAN", "A"]);
      expect(control(0)).not.toHaveAttribute("href");
    });
  });

  describe("stepper/acts-on-release", () => {
    it("does nothing on the press, and goes on the release", async () => {
      const { emitted } = mount();
      const user = userEvent.setup();
      await user.pointer({ keys: "[MouseLeft>]", target: control(0) });
      expect(emitted("update:modelValue")).toBeUndefined();
      await user.pointer({ keys: "[/MouseLeft]", target: control(0) });
      expect(emitted("update:modelValue")).toEqual([["cart"]]);
    });
  });

  describe("stepper/keeps-focus", () => {
    it("keeps the pressed step's element and its focus, when the page hands over new steps too", async () => {
      const value = ref("two");
      render({
        // New objects each time, as an app that works out each status does.
        render: () =>
          h(Stepper, {
            modelValue: value.value,
            "onUpdate:modelValue": (next?: string) => (value.value = next!),
            steps: ["one", "two", "three"].map((name) => ({
              value: name,
              label: name,
              status: name === value.value ? undefined : ("done" as const),
              reachable: true,
            })),
          }),
      });
      const pressed = control(0);
      pressed.focus();
      await userEvent.keyboard("{Enter}");
      expect(pressed).toHaveAttribute("aria-current", "step");
      expect(control(0)).toBe(pressed);
      expect(pressed).toHaveFocus();
    });

    it("leaves focus to the page, which can move it to the new step's heading", async () => {
      render(StepperInPlaceExample);
      await userEvent.type(screen.getByLabelText("Full name"), "Ada Lovelace");
      await userEvent.click(screen.getByRole("button", { name: "Continue" }));
      expect(screen.getByRole("heading", { name: "Address" })).toHaveFocus();
      await userEvent.click(screen.getByRole("button", { name: /Your details/ }));
      expect(screen.getByRole("heading", { name: "Your details" })).toHaveFocus();
      // What people typed is still there, and so is the way forward.
      expect(screen.getByLabelText("Full name")).toHaveValue("Ada Lovelace");
      expect(screen.getByRole("button", { name: /Address/ })).toBeInTheDocument();
    });
  });

  describe("stepper/error-step", () => {
    it("says a step needs a fix in words that show, in the line too, and lets people go to it", () => {
      const { container } = mount();
      expect(screen.getByRole("button", { name: "2 Address, needs a fix" })).toBe(control(1));
      expect(slot(items()[1]!, "note")).toHaveTextContent("needs a fix");
      expect(slot(container, "problem")).toHaveTextContent("Address, needs a fix");
    });
  });

  describe("stepper/before-script", () => {
    it("has every name, every state and working links in the server's markup", async () => {
      const page = document.createElement("div");
      page.innerHTML = await renderToString(createSSRApp(Stepper, { steps: LINKS, modelValue: "delivery" }));
      const steps = [...page.querySelectorAll("li")];
      expect(steps.map(heard)).toEqual([
        "1 Cart, done",
        "2 Address, needs a fix",
        "3 Delivery, current step",
        "4 Gift note, optional, not done yet",
        "5 Payment, not done yet",
      ]);
      expect([...page.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
        "/checkout/cart",
        "/checkout/address",
        "/checkout/delivery",
      ]);
      expect(slot(page, "trigger").tagName).toBe("SUMMARY");
    });
  });

  describe("stepper/controllable", () => {
    it("follows the value the page sets, without an event", async () => {
      const { rerender, emitted } = mount();
      await rerender({ modelValue: "gift" });
      expect(control(3)).toHaveAttribute("aria-current", "step");
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("keeps its own value when it isn't bound, starting on the first step", async () => {
      render(Stepper, { props: { steps: STEPS } });
      expect(control(0)).toHaveAttribute("aria-current", "step");
      await userEvent.click(control(1));
      expect(control(1)).toHaveAttribute("aria-current", "step");
    });
  });

  describe("stepper/app-decides", () => {
    it("never works out that a step is done from where the current one is", () => {
      mount({ steps: STEPS.map(({ value, label }) => ({ value, label })), modelValue: "payment" });
      expect(items().map((step) => step.getAttribute("data-status"))).toEqual(STEPS.map(() => "todo"));
      expect(heard(items()[0]!)).toBe("1 Cart, not done yet");
    });
  });

  describe("stepper/one-current", () => {
    it.each([
      ["the value a step has", STEPS, "delivery", 2],
      ["a value no step has", STEPS, "nope", 0],
      ["no value", STEPS, undefined, 0],
      ["a value two steps share", [STEPS[4]!, STEPS[0]!, STEPS[0]!], "cart", 1],
    ])("marks one step with %s", (_, steps, modelValue, index) => {
      const { container } = render(Stepper, { props: { steps, modelValue } });
      expect(currentSteps(container)).toEqual([control(index)]);
      expect(container.querySelectorAll("[data-current]")).toHaveLength(1);
    });
  });

  describe("stepper/root-element", () => {
    it("puts classes, attributes and listeners on the root, where a router can take a link's click", async () => {
      const visited: Array<string> = [];
      const { container } = mount({
        steps: LINKS,
        id: "checkout",
        class: "mine",
        onClick: (event: MouseEvent) => {
          const link = (event.target as Element).closest("a");
          if (link) {
            event.preventDefault();
            visited.push(link.getAttribute("href")!);
          }
        },
      });
      const root = container.firstElementChild!;
      expect(root).toHaveClass("stepper", "mine");
      expect(root).toHaveAttribute("id", "checkout");
      await userEvent.click(screen.getByRole("link", { name: /Cart/ }));
      expect(visited).toEqual(["/checkout/cart"]);
    });
  });

  describe("stepper/dev-warnings", () => {
    it("warns about a value no step has, two steps with one value, and fewer than two steps", async () => {
      const said = () =>
        warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Stepper]"));
      const { rerender } = mount();
      render(Stepper, { props: { steps: STEPS } });
      expect(said()).toEqual([]);

      await rerender({ modelValue: "nope" });
      expect(said()).toEqual([expect.stringContaining('"nope"')]);
      // New objects with the same mistake don't say it again.
      await rerender({ steps: [...STEPS] });
      expect(said()).toHaveLength(1);
      warn.mockClear();
      mount({ steps: [...STEPS, STEPS[2]] });
      expect(said()).toEqual([expect.stringContaining('"delivery"')]);
      warn.mockClear();
      mount({ steps: [STEPS[2]] });
      expect(said()).toEqual([expect.stringContaining("fewer than two steps")]);
    });
  });

  describe("stepper/named-list", () => {
    it('is an ordered list named "Steps", or by your label', async () => {
      const { rerender } = mount();
      const list = screen.getByRole("list", { name: "Steps" });
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
      await rerender({ label: "Checkout" });
      expect(list).toHaveAccessibleName("Checkout");
    });

    it("takes an aria-label too, on the list and not on the root", () => {
      const { container } = mount({ "aria-label": "Your order" });
      expect(screen.getByRole("list", { name: "Your order" }).tagName).toBe("OL");
      expect(container.querySelector(".stepper")).not.toHaveAttribute("aria-label");
    });

    it("takes its name from a heading on the page", () => {
      const { container } = render({
        render: () => [
          h("h2", { id: "title" }, "Your order"),
          h(Stepper, { steps: STEPS, modelValue: "cart", "aria-labelledby": "title" }),
        ],
      });
      expect(screen.getByRole("list", { name: "Your order" })).not.toHaveAttribute("aria-label");
      expect(container.querySelector(".stepper")).not.toHaveAttribute("aria-labelledby");
    });
  });

  describe("stepper/reading-order", () => {
    it("has the steps in the page in their own order, numbered from 1", () => {
      mount();
      expect(items().map((step) => slot(step, "label").textContent)).toEqual(STEPS.map((step) => step.label));
      expect(items().map((step) => slot(step, "number").textContent)).toEqual(["1", "2", "3", "4", "5"]);
    });
  });

  describe("stepper/current-step", () => {
    it.each([
      ["link", LINKS, "A"],
      ["button", STEPS, "BUTTON"],
      ["text", STEPS.map(({ value, label }) => ({ value, label })), "SPAN"],
    ])("has aria-current on the current step's %s, and never on its list item", (_, steps, tag) => {
      const { container } = mount({ steps });
      expect(currentSteps(container)).toEqual([control(2)]);
      expect(control(2).tagName).toBe(tag);
      expect(control(2)).toHaveAttribute("aria-current", "step");
    });
  });

  describe("stepper/state-look", () => {
    it("draws a check on a done step and an exclamation mark on a failed one, hidden from screen readers", () => {
      // jsdom has no layout, so this tells the icons apart. A test in the browser compares the looks.
      const { container } = mount();
      const icons = items().map((step) => step.querySelector("path")?.getAttribute("d"));
      const [check, exclamation] = ["m3.5 8.5 3 3 6-7", "M8 3v6m0 3v.5"];
      expect(icons).toEqual([check, exclamation, undefined, undefined, undefined]);
      container.querySelectorAll("svg").forEach((icon) => expect(icon).toHaveAttribute("aria-hidden", "true"));
    });
  });

  describe("stepper/state-words", () => {
    it("says each state in words of its own", () => {
      mount();
      expect(items().map(heard)).toEqual([
        "1 Cart, done",
        "2 Address, needs a fix",
        "3 Delivery, current step",
        "4 Gift note, optional, not done yet",
        "5 Payment, not done yet",
      ]);
    });

    it("says both when a step is current and done, or current, failed and optional", () => {
      mount({ modelValue: "cart" });
      expect(heard(items()[0]!)).toBe("1 Cart, done, current step");
      const both = { value: "gift", label: "Gift note", optional: true, status: "error" as const };
      render(Stepper, { props: { steps: [both, STEPS[4]!] } });
      expect(heard(items()[5]!)).toBe("1 Gift note, optional, needs a fix, current step");
    });

    it("says them in your words, and keeps ours for any you leave out", () => {
      const { container } = mount({
        labels: { done: "erledigt", error: "bitte korrigieren", current: undefined, summary: "Schritt {step} von {steps}" },
      });
      expect(items().slice(0, 3).map(heard)).toEqual([
        "1 Cart, erledigt",
        "2 Address, bitte korrigieren",
        "3 Delivery, current step",
      ]);
      expect(heard(slot(container, "trigger"))).toBe("Schritt 3 von 5 Delivery Address, bitte korrigieren");
    });
  });

  describe("stepper/no-tab-roles", () => {
    it("has no tablist, tab or tabpanel", () => {
      const { container } = mount();
      expect(container.querySelector('[role^="tab"]')).toBeNull();
    });
  });

  describe("stepper/role-and-name", () => {
    it("names each native button by its number, its name and its state", () => {
      mount();
      expect(screen.getAllByRole("button").map((button) => button.tagName)).toEqual(["BUTTON", "BUTTON", "BUTTON"]);
      expect(screen.getByRole("button", { name: "1 Cart, done" })).toHaveAttribute("type", "button");
      expect(screen.getByRole("button", { name: "3 Delivery, current step" })).toBeInTheDocument();
    });

    it("names each native link the same way", () => {
      mount({ steps: LINKS });
      expect(screen.getByRole("link", { name: "2 Address, needs a fix" })).toBe(control(1));
    });
  });

  describe("stepper/no-announcement", () => {
    it("has no live region, before and after a step changes", async () => {
      // The Button leaves its empty region in the page, so this starts without it.
      document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
      const { container } = render(Stepper, { props: { steps: STEPS } });
      await userEvent.click(control(1));
      expect(container.querySelector('[aria-live], [role="status"], [role="alert"], output')).toBeNull();
      expect(document.querySelector('[role="status"]')).toBeNull();
    });
  });

  describe("stepper/deterministic-dom", () => {
    it("renders the same markup twice, on the server too, with no generated IDs", async () => {
      const app = () => createSSRApp(Stepper, { steps: LINKS, modelValue: "delivery" });
      const html = await renderToString(app());
      expect(await renderToString(app())).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });

    it("takes over the server's markup without changing an element", async () => {
      const app = () => createSSRApp(Stepper, { steps: STEPS, modelValue: "delivery" });
      const page = document.createElement("div");
      page.innerHTML = await renderToString(app());
      const before = [...page.querySelectorAll("*")];
      app().mount(page);
      await nextTick();
      expect([...page.querySelectorAll("*")]).toEqual(before);
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("stepper/data-attributes", () => {
    it("mirrors its direction and size on the root, and each step's status on the step", async () => {
      const { container, rerender } = mount();
      const root = container.firstElementChild!;
      expect(root).toHaveAttribute("data-orientation", "horizontal");
      expect(root).toHaveAttribute("data-size", "md");
      await rerender({ orientation: "vertical", size: "lg" });
      expect(root).toHaveAttribute("data-orientation", "vertical");
      expect(root).toHaveAttribute("data-size", "lg");
      expect(items().map((step) => step.getAttribute("data-status"))).toEqual(["done", "error", "todo", "todo", "todo"]);
      expect(items().findIndex((step) => step.hasAttribute("data-current"))).toBe(2);
      expect(items().findIndex((step) => step.hasAttribute("data-optional"))).toBe(3);
    });

    it("marks its parts with data-slot, in order", () => {
      const { container } = mount();
      const parts = [...container.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));
      expect([...new Set(parts)]).toEqual([
        "summary",
        "trigger",
        "count",
        "name",
        "problem",
        "list",
        "step",
        "control",
        "content",
        "marker",
        "number",
        "label",
        "state",
        "note",
      ]);
    });
  });
});
