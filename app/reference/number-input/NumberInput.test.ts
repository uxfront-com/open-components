import { createEvent, fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import Field from "../field/Field.vue";
import NumberInput from "./NumberInput.vue";
import { around, readNumber, stepped, writeNumber } from "./parse";

// jsdom captures no pointers, so no button ever holds one.
beforeAll(() => {
  HTMLElement.prototype.hasPointerCapture = () => false;
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const NAME = "Quantity";
type Props = Record<string, unknown>;
type User = ReturnType<typeof userEvent.setup>;

/** A number with its label, in a form. */
const form = (props: Props = {}, slots = {}) =>
  h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
    h("label", { for: "qty" }, NAME),
    h(NumberInput, { id: "qty", name: "qty", ...props }, slots),
    h("button", { type: "submit" }, "Send"),
  ]);

/** Renders one, with the script running, whose app holds the number, and whose props a test can change. */
async function setup(given: Props = {}, first: number | null = null, accept: (next: number | null) => number | null = (next) => next) {
  const value = ref(first);
  const props = reactive(given);
  const changes = vi.fn();
  const commits = vi.fn();
  const app = () =>
    form({
      ...props,
      modelValue: value.value,
      "onUpdate:modelValue": (next: number | null) => {
        changes(next);
        value.value = accept(next);
      },
      onCommit: commits,
    });
  const page = render({ render: app });
  // The native field turns into a text field once the script has started.
  await nextTick();
  return { value, props, changes, commits, user: userEvent.setup(), app, ...page };
}

const input = () => screen.getByRole<HTMLInputElement>("textbox");
const line = () => document.getElementById("qty-message")!;
const plus = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Increase/ });
const minus = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Decrease/ });
const formOf = () => document.querySelector("form")!;
const sent = () => new FormData(formOf()).get("qty");
/** The first number comes back a task after the reset. */
const afterReset = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
/** Types a number in place of the one there, and leaves the field. */
async function enter(user: User, text: string) {
  await user.clear(input());
  if (text) {
    await user.type(input(), text);
  }
  await user.tab();
}
/** Presses a button with a mouse or a finger, without letting go. */
const hold = (button: HTMLElement) => fireEvent.pointerDown(button, { button: 0, pointerId: 1 });
async function release(button: HTMLElement) {
  await fireEvent.pointerUp(button, { pointerId: 1 });
  // A finger leaves the button as it lifts, before the click.
  await fireEvent.pointerLeave(button, { pointerId: 1 });
  await fireEvent.click(button);
}

describe("NumberInput", () => {
  describe("typing", () => {
    it("number-input/typing-works: takes a typed and a pasted number, with no need for the buttons", async () => {
      const { user, value } = await setup({ steppers: false });
      await enter(user, "12");
      expect(value.value).toBe(12);
      await user.clear(input());
      await user.click(input());
      await user.paste("1,300");
      await user.tab();
      expect(value.value).toBe(1300);
    });

    it.each([
      ["en-US", "1,234.5"],
      ["de-DE", "1.234,5"],
      ["fa-IR", "۱٬۲۳۴٫۵"],
      ["ar-EG", "١٬٢٣٤٫٥"],
    ])("number-input/locale-format: reads and writes 1234.5 in %s, typed and pasted", async (locale, text) => {
      const { user, value } = await setup({ locale, step: 0.1 });
      await enter(user, text);
      expect([value.value, input().value, sent()]).toEqual([1234.5, text, "1234.5"]);
      await enter(user, "");
      await user.click(input());
      await user.paste(text);
      await user.tab();
      expect([value.value, input().value, sent()]).toEqual([1234.5, text, "1234.5"]);
    });

    it("number-input/locale-format: reads back what it writes, in 20 languages", () => {
      const locales = "en-US en-IN de-DE de-CH de-AT fr-FR es-ES pl-PL pt-PT sv-SE ar-EG fa-IR hi-IN bn-BD my-MM he-IL ja-JP ru-RU lt-LT sl-SI".split(" ");
      for (const locale of locales) {
        for (const number of [0, 0.1, -0.5, 1234, 1234.5, -1_234_567.89, 999_999_999_999.25, 1e-7]) {
          const texts = [true, false].map((grouping) => writeNumber(number, locale, grouping, 0));
          expect(texts.map((text) => readNumber(text, locale).value)).toEqual([number, number]);
        }
      }
    });

    it("number-input/locale-format: shows the decimals and the groups it's asked for", async () => {
      const { props } = await setup({ decimals: 2, step: 0.01 }, 1234.5);
      expect(input()).toHaveValue("1,234.50");
      Object.assign(props, { decimals: 0, step: 1, grouping: false });
      await nextTick();
      expect(input()).toHaveValue("1234.5");
    });

    it.each([
      ["en-US", "1234.5", 1234.5],
      ["en-US", " 1 234.5 ", 1234.5],
      ["en-US", "$1,234.50", 1234.5],
      ["en-US", "-$5", -5],
      ["en-US", "45%", 45],
      ["en-US", ".5", 0.5],
      ["en-US", "5.", 5],
      ["en-US", "007", 7],
      ["en-US", "+5", 5],
      ["en-US", "−5", -5],
      ["en-US", "–5", -5],
      ["en-US", "-0", 0],
      ["de-DE", "1.234,50 €", 1234.5],
      ["fr-FR", "1\u202F234,5", 1234.5],
      ["de-CH", "1'234.5", 1234.5],
      ["en-IN", "12,34,567", 1_234_567],
      ["fa-IR", "1234.5", 1234.5],
      ["ja-JP", "１２３", 123],
      ["ja-JP", "１，２３４．５", 1234.5],
      ["en-US", "$ -5", -5],
      // The other convention, only where the language can't read the text.
      ["en-US", "1.234,5", 1234.5],
      ["en-US", "1,5", 1.5],
      ["de-DE", "1.5", 1.5],
      ["en-US", "1,234", 1234],
      ["de-DE", "1.234", 1234],
    ])("number-input/forgiving-formats: in %s, reads %s as %d", (locale, text, number) => {
      expect(readNumber(text, locale)).toEqual({ value: number });
    });

    it.each(["two", "12 kg", "1e3", "(5)", "1/2", "--5", "-", ".", "1.2.3", "1,23,4", "1 2", "1$2"])(
      "number-input/never-guesses: %s is an error, and stays as it is",
      async (text) => {
        const { user, value } = await setup({ step: 0.1 });
        await enter(user, text);
        expect([value.value, input().value, line().textContent, sent()]).toEqual([null, text, "Enter a number, like 1", ""]);
      },
    );

    it("number-input/never-guesses: more than 15 digits is an error of its own", async () => {
      const { user, value } = await setup();
      await enter(user, "9007199254740993");
      expect([value.value, input().value, line().textContent]).toEqual([null, "9007199254740993", "Enter at most 15 digits"]);
    });

    it("number-input/never-guesses: takes text of any length without hanging", () => {
      const start = performance.now();
      expect(readNumber(`1${"0".repeat(200_000)}1`, "en-US")).toEqual({ problem: "long" });
      expect(readNumber("x".repeat(200_000), "en-US")).toEqual({ problem: "number" });
      expect(performance.now() - start).toBeLessThan(2000);
    });

    it("number-input/leaves-text-alone: changes nothing while people type", async () => {
      const { user, value } = await setup({ step: 0.01, decimals: 2 });
      await user.type(input(), "1234.5");
      expect(input()).toHaveValue("1234.5");
      expect(value.value).toBe(1234.5);
      expect(input()).toHaveFocus();
      await user.tab();
      expect(input()).toHaveValue("1,234.50");
    });

    it("number-input/leaves-text-alone: an app that turns a number down waits until people are done", async () => {
      const { user, value } = await setup({}, 5, (next) => (next !== null && next > 10 ? 10 : next));
      await user.clear(input());
      await user.type(input(), "200");
      expect(input()).toHaveValue("200");
      await user.tab();
      await nextTick();
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it.each([
      [{ min: 0 }, "numeric"],
      [{ min: 0, step: 0.5 }, "decimal"],
      [{ min: 0.5 }, "decimal"],
      [{ min: -5 }, null],
      [{}, null],
    ])("number-input/fitting-keypad: with %o, it's %s", async (props, inputmode) => {
      await setup(props);
      expect(input().getAttribute("inputmode")).toBe(inputmode);
    });
  });

  describe("limits and errors", () => {
    it.each([
      [{ min: 1, max: 8 }, "12", "Enter 8 or less"],
      [{ min: 1, max: 8 }, "0", "Enter 1 or more"],
      [{ min: 1, max: 8 }, "1.5", "Enter a whole number"],
      [{ step: 5 }, "7", "Enter 5 or 10"],
      [{ min: 1000 }, "7", "Enter 1,000 or more"],
      // Never a number that's refused, where the step puts the highest one under `max`.
      [{ min: 1, max: 8, step: 5 }, "7", "Enter 6 or less"],
      [{ min: 1, max: 8, step: 5 }, "12", "Enter 6 or less"],
      [{ min: 1, max: 8, step: 5 }, "3", "Enter 1 or 6"],
      [{ step: 5 }, "x", "Enter a number, like 5"],
      [{ max: -3 }, "x", "Enter a number, like -3"],
    ])("number-input/never-clamps number-input/error-text: with %o, %s stays, with its error", async (props, text, error) => {
      const { user, value } = await setup(props);
      await enter(user, text);
      expect([value.value, input().value, line().textContent, sent()]).toEqual([null, text, error, ""]);
    });

    it("number-input/validate-late: shows an error once people leave, and takes it away once it's right", async () => {
      const { user } = await setup({ max: 80 });
      await user.type(input(), "812");
      expect(line()).toBeEmptyDOMElement();
      await user.tab();
      expect(line()).toHaveTextContent("Enter 80 or less");
      await user.type(input(), "3");
      expect(line()).toHaveTextContent("Enter 80 or less");
      await user.type(input(), "{Backspace}{Backspace}{Backspace}");
      expect(line()).toBeEmptyDOMElement();
      await user.type(input(), "99");
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/validate-late: Enter that ends a word being composed checks nothing", async () => {
      const { user } = await setup({ max: 8 });
      await user.type(input(), "12");
      await fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/validate-late: Enter shows it, and so does a form's check", async () => {
      const { user } = await setup({ max: 8 });
      await user.type(input(), "12{Enter}");
      expect(line()).toHaveTextContent("Enter 8 or less");
      await user.type(input(), "{Backspace}{Backspace}13");
      expect(line()).toBeEmptyDOMElement();
      formOf().requestSubmit();
      await nextTick();
      expect(line()).toHaveTextContent("Enter 8 or less");
    });

    it("number-input/error-look: an error is in words, beside its color", async () => {
      await setup({ max: 8 }, 12);
      expect(input()).toHaveAttribute("aria-invalid", "true");
      expect(line()).toHaveTextContent("Enter 8 or less");
    });
  });

  describe("steps", () => {
    it.each<[number | null, string, Props, number | null]>([
      [null, "{ArrowUp}", {}, 1],
      [null, "{ArrowDown}", { min: 0 }, 0],
      [null, "{ArrowUp}", { min: 5 }, 5],
      [7, "{ArrowUp}", { step: 5 }, 10],
      [7, "{ArrowDown}", { step: 5 }, 5],
      [8, "{ArrowUp}", { max: 8 }, 8],
      [5, "{ArrowUp}", { min: 0, max: 8, step: 5 }, 5],
      [95, "{PageUp}", { max: 100 }, 100],
      [12, "{ArrowDown}", { min: 1, max: 8 }, 8],
      // Past the limit the app set it to, Up changes nothing, for the app too.
      [12, "{ArrowUp}", { min: 1, max: 8 }, 12],
    ])("number-input/steps-to-allowed: from %s, %s with %o goes to %s", async (first, key, props, next) => {
      const { user, value } = await setup(props, first);
      await user.type(input(), key);
      expect(value.value).toBe(next);
    });

    it("number-input/steps-to-allowed: a step never throws away text that isn't a number", async () => {
      const { user, value } = await setup();
      await user.type(input(), "abc{ArrowUp}");
      expect([value.value, input().value, line().textContent]).toEqual([null, "abc", "Enter a number, like 1"]);
    });

    it("number-input/exact-steps: three steps of 0.1 make 0.3", async () => {
      const { user, value } = await setup({ step: 0.1 }, 0);
      await user.type(input(), "{ArrowUp}{ArrowUp}{ArrowUp}");
      expect([value.value, input().value, sent()]).toEqual([0.3, "0.3", "0.3"]);
    });

    it.each([
      [35.5, 0.1, "35.6", 35.7],
      [0.5, 0.01, "0.57", 0.58],
      [-7, 0.01, "-6.99", -6.98],
      [0.1, 0.3, "0.7", 1],
    ])("number-input/exact-steps: from %d in steps of %d, %s is allowed, and Up goes to %d", async (min, step, text, up) => {
      const { user, value } = await setup({ min, step });
      await enter(user, text);
      expect([value.value, line().textContent, sent()]).toEqual([Number(text), "", text]);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(up);
      await user.type(input(), "{ArrowDown}");
      expect(value.value).toBe(Number(text));
    });

    it("number-input/exact-steps: accepts every allowed number, and nothing between two", () => {
      // Counted in whole numbers and written as text, so what's expected never touches a fraction.
      const asText = (count: number, places: number) => `${count}e-${places}`;
      for (const [min, step, places] of [[355, 1, 1], [50, 1, 2], [-700, 1, 2], [-15, 25, 1], [1, 5, 0], [999_999_999, 1, 3]] as const) {
        const rules = { min: Number(asText(min, places)), step: Number(asText(step, places)) };
        for (let index = 0; index < 500; index += 1) {
          const number = Number(asText(min + index * step, places));
          const next = Number(asText(min + (index + 1) * step, places));
          expect(around(number, rules)).toEqual([number, number]);
          expect(stepped(number, 1, rules.step, rules)).toBe(next);
          expect(stepped(next, -1, rules.step, rules)).toBe(number);
          expect(around(Number(asText((min + index * step) * 10 + 1, places + 1)), rules)).toEqual([number, next]);
        }
      }
    });

    it("number-input/exact-steps: counts an app's own 0.1 + 0.2 as 0.3", async () => {
      const { user, value } = await setup({ step: 0.1 }, 0.1 + 0.2);
      expect([input().value, line().textContent, sent()]).toEqual(["0.3", "", "0.3"]);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(0.4);
    });

    it("number-input/step-keys: Up, Down, Page Up and Page Down step", async () => {
      const { user, value, props } = await setup({}, 50);
      await user.type(input(), "{ArrowUp}");
      expect(value.value).toBe(51);
      await user.type(input(), "{ArrowDown}{ArrowDown}");
      expect(value.value).toBe(49);
      await user.type(input(), "{PageUp}");
      expect(value.value).toBe(59);
      props.largeStep = 25;
      await nextTick();
      await user.type(input(), "{PageDown}");
      expect(value.value).toBe(34);
    });

    it("number-input/caret-keys: every other key, and any with a modifier, stays the browser's", async () => {
      const { value } = await setup({ min: 0, max: 100 }, 50);
      for (const init of [{ key: "Home" }, { key: "End" }, { key: "ArrowLeft" }, { key: "ArrowRight" }, { key: "ArrowUp", shiftKey: true }, { key: "ArrowDown", altKey: true }, { key: "Enter" }]) {
        const event = createEvent.keyDown(input(), init);
        await fireEvent(input(), event);
        expect(event.defaultPrevented).toBe(false);
      }
      expect(value.value).toBe(50);
    });

    it("number-input/ignores-wheel: the wheel is left to the page, and changes nothing", async () => {
      const { value, user } = await setup({}, 5);
      await user.click(input());
      const event = createEvent.wheel(input(), { deltaY: 100 });
      await fireEvent(input(), event);
      expect(event.defaultPrevented).toBe(false);
      expect([value.value, input().value]).toEqual([5, "5"]);
    });

    it("number-input/says-steps: says the new number once stepping pauses, and never what people type", async () => {
      const { user } = await setup({}, 1);
      // The region is new, so it waits a moment before its first message.
      const status = () => [...screen.getByRole("status").children].map((child) => child.textContent);
      vi.useFakeTimers();
      for (let press = 0; press < 3; press += 1) {
        await fireEvent.keyDown(input(), { key: "ArrowDown" });
        vi.advanceTimersByTime(100);
      }
      expect(status()).toEqual([]);
      vi.advanceTimersByTime(400);
      expect(status()).toEqual(["−2"]);
      vi.useRealTimers();
      await enter(user, "9");
      await new Promise((resolve) => {
        setTimeout(resolve, 450);
      });
      expect(status()).toEqual(["−2"]);
    });

    it("number-input/says-steps: says it again at a limit", async () => {
      await setup({ max: 8 }, 8);
      vi.useFakeTimers();
      await fireEvent.keyDown(input(), { key: "ArrowUp" });
      vi.advanceTimersByTime(500);
      expect(screen.getByRole("status")).toHaveTextContent("8");
    });
  });

  describe("buttons", () => {
    it("number-input/acts-on-release: a press counts once it's let go on the button", async () => {
      const { value } = await setup({}, 5);
      await hold(plus());
      expect(value.value).toBe(5);
      await release(plus());
      expect(value.value).toBe(6);
    });

    it("number-input/acts-on-release: a scroll, or leaving the button, calls it off", async () => {
      const { value } = await setup({}, 5);
      await hold(plus());
      await fireEvent.pointerCancel(plus());
      await hold(plus());
      await fireEvent.pointerLeave(plus());
      // Back on the button before letting go, so the browser still sends a click.
      await release(plus());
      expect(value.value).toBe(5);
    });

    it.each([
      ["at once", 0],
      ["after a while", 5000],
    ])("number-input/acts-on-release: coming back %s to a button people left still steps no more", async (_when, wait) => {
      const { value, commits } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(wait);
      await release(plus());
      expect(value.value).toBe(5);
      // The next press is one of its own.
      await hold(plus());
      await release(plus());
      expect(value.value).toBe(6);
      // The same after a hold, which commits once.
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(wait);
      await release(plus());
      expect(value.value).toBe(7);
      expect(commits.mock.calls).toEqual([[6], [7]]);
    });

    it("number-input/acts-on-release: another finger lifting doesn't end a press that left the button", async () => {
      vi.useFakeTimers();
      const { value } = await setup({}, 5);
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await fireEvent.pointerUp(document.body, { pointerId: 2 });
      await vi.advanceTimersByTimeAsync(1000);
      await release(plus());
      expect(value.value).toBe(5);
    });

    it("number-input/acts-on-release: a press let go elsewhere leaves the next click alone", async () => {
      const { value } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await fireEvent.pointerLeave(plus(), { pointerId: 1 });
      await fireEvent.pointerUp(document.body, { pointerId: 1 });
      await vi.advanceTimersByTimeAsync(300);
      await fireEvent.click(plus());
      expect(value.value).toBe(6);
    });

    it("number-input/acts-on-release: leaving the window stops a held button", async () => {
      const { value } = await setup({}, 5);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      await fireEvent.blur(window);
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(6);
    });

    it("number-input/hold-repeats: a long press opens no menu over the button", async () => {
      await setup({}, 5);
      vi.useFakeTimers();
      const menu = async () => {
        const event = createEvent.contextMenu(plus());
        await fireEvent(plus(), event);
        return event.defaultPrevented;
      };
      expect(await menu()).toBe(false);
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500);
      expect(await menu()).toBe(true);
    });

    it("number-input/acts-on-release: works with a click that has no press, as from a screen reader", async () => {
      const { value } = await setup({}, 5);
      await fireEvent.click(minus());
      await fireEvent.click(minus());
      expect(value.value).toBe(3);
    });

    it("number-input/hold-repeats: repeats while it's held, and stops the moment it's let go", async () => {
      const { value } = await setup({}, 0);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(499);
      expect(value.value).toBe(0);
      await vi.advanceTimersByTimeAsync(1 + 75 * 3);
      expect(value.value).toBe(4);
      await release(plus());
      await vi.advanceTimersByTimeAsync(2000);
      // The click that ends the hold is no press of its own.
      expect(value.value).toBe(4);
      await hold(plus());
      await release(plus());
      expect(value.value).toBe(5);
    });

    it("number-input/hold-repeats: stops at a limit, and when the field is disabled", async () => {
      const { value, props } = await setup({ max: 2 }, 0);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(2);
      await release(plus());
      await hold(minus());
      await vi.advanceTimersByTimeAsync(500);
      props.disabled = true;
      await vi.advanceTimersByTimeAsync(3000);
      expect(value.value).toBe(1);
    });

    it("number-input/keeps-focus: a press leaves focus where it was", async () => {
      const { user, value } = await setup({}, 5);
      await user.click(plus());
      expect(value.value).toBe(6);
      expect(document.body).toHaveFocus();
      await user.click(input());
      await user.click(plus());
      expect(input()).toHaveFocus();
    });

    it("number-input/button-names: they follow a label that changes", async () => {
      const { props } = await setup();
      screen.getByText(NAME).textContent = "Boxes";
      props.size = "lg";
      await nextTick();
      await nextTick();
      expect(plus()).toHaveAccessibleName("Increase Boxes");
    });

    it("number-input/button-names: each says what it does, and to which field", async () => {
      await setup();
      expect(plus()).toHaveAccessibleName("Increase Quantity");
      expect(minus()).toHaveAccessibleName("Decrease Quantity");
      render(NumberInput, { props: { id: "b" }, attrs: { "aria-label": "Weight" } });
      await nextTick();
      expect(screen.getByRole("button", { name: "Increase Weight" })).toBeInTheDocument();
    });

    it("number-input/buttons-not-stops: they're native, out of the Tab order, and gone when steppers is off", async () => {
      const { user, props } = await setup();
      for (const button of [plus(), minus()]) {
        expect(button.tagName).toBe("BUTTON");
        expect(button).toHaveAttribute("type", "button");
        expect(button).toHaveAttribute("aria-controls", "qty");
      }
      await user.tab();
      expect(input()).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
      props.steppers = false;
      await nextTick();
      expect(screen.getAllByRole("button")).toHaveLength(1);
    });

    it("number-input/button-at-limit: one that can't go further has aria-disabled, and still isn't disabled", async () => {
      const { value } = await setup({ min: 0, max: 8, step: 5 }, 5);
      expect(plus()).toHaveAttribute("aria-disabled", "true");
      expect(plus()).toBeEnabled();
      expect(minus()).not.toHaveAttribute("aria-disabled");
      value.value = 0;
      await nextTick();
      expect(plus()).not.toHaveAttribute("aria-disabled");
      expect(minus()).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("language", () => {
    it("number-input/language: the error has its language, and labels are the app's", async () => {
      const { user } = await setup({ locale: "de-DE", max: 1000, labels: { increase: "{name} erhöhen", tooHigh: "Höchstens {max}" } });
      await enter(user, "2000");
      expect(line()).toHaveAttribute("lang", "de-DE");
      expect(line()).toHaveTextContent("Höchstens 1.000");
      expect(screen.getByRole("button", { name: "Quantity erhöhen" })).toBeInTheDocument();
    });

    it("number-input/language: a new locale writes the same number again, a refused one too", async () => {
      const { user, props, value, changes } = await setup({ max: 2000, step: 0.1 }, 1234.5);
      props.locale = "de-DE";
      await nextTick();
      expect(input()).toHaveValue("1.234,5");
      expect(changes).not.toHaveBeenCalled();
      await enter(user, "9.999,5");
      props.locale = "en-US";
      await nextTick();
      expect([input().value, value.value, line().textContent]).toEqual(["9,999.5", null, "Enter 2,000 or less"]);
    });

    it("number-input/says-unit: the unit beside the number is hidden, so the label has to say it", async () => {
      render({ render: () => form({}, { leading: () => "$", trailing: () => "USD" }) });
      await nextTick();
      for (const unit of ["$", "USD"]) {
        expect(screen.getByText(unit).closest("[data-slot]")).toHaveAttribute("aria-hidden", "true");
      }
      expect(input()).toHaveAccessibleName(NAME);
    });
  });

  describe("before the script", () => {
    /** The page as the server sent it. */
    async function served(render_: () => ReturnType<typeof h>) {
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(createSSRApp({ render: render_ }));
      return root;
    }
    /** What a page's script does as it starts. */
    async function hydrate(root: HTMLElement, render_: () => ReturnType<typeof h>) {
      const app = createSSRApp({ render: render_ });
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      app.mount(root);
      await nextTick();
      expect(errors).not.toHaveBeenCalled();
      expect(warn.mock.calls.filter(([text]: Array<unknown>) => String(text).includes("Hydration"))).toEqual([]);
      return app;
    }
    const native = () => document.getElementById("qty") as HTMLInputElement;

    it("number-input/before-script: is a native number field, with its limits and its name", async () => {
      await served(() => form({ modelValue: 1234.5, min: 0, max: 2000, step: 0.5, locale: "de-DE", required: true }));
      for (const [name, value] of Object.entries({ type: "number", min: "0", max: "2000", step: "0.5", value: "1234.5" })) {
        expect(native()).toHaveAttribute(name, value);
      }
      expect(native()).toBeRequired();
      expect(screen.getAllByRole("button")).toHaveLength(1);
      expect(line()).toBeEmptyDOMElement();
      expect(sent()).toBe("1234.5");
      await fireEvent.update(native(), "7");
      expect(sent()).toBe("7");
    });

    it("number-input/before-script number-input/empty-not-zero: empty is empty, and 0 is 0", async () => {
      const root = await served(() => form({ modelValue: null }));
      expect(sent()).toBe("");
      root.remove();
      await served(() => form({ modelValue: 0 }));
      expect(sent()).toBe("0");
    });

    it.each([
      [null, "1234.5", 1234.5, "1.234,5", ""],
      [3, "4", 4, "4", ""],
      [3, "", null, "", ""],
      [null, "5000", null, "5.000", "Enter 2.000 or less"],
    ])("number-input/keeps-early-number: over %s, one typed as %s becomes %s, once", async (first, typed, next, shown, problem) => {
      const changes = vi.fn();
      const commits = vi.fn();
      const value = ref(first);
      const onChange = (number: number | null) => {
        changes(number);
        value.value = number;
      };
      const app = () => form({ modelValue: value.value, max: 2000, step: 0.5, locale: "de-DE", "onUpdate:modelValue": onChange, onCommit: commits });
      const root = await served(app);
      const field = native();
      await fireEvent.update(field, typed);
      const client = await hydrate(root, app);
      expect(changes.mock.calls).toEqual(next === first ? [] : [[next]]);
      expect(commits.mock.calls).toEqual(changes.mock.calls);
      expect(native()).toBe(field);
      expect(field).toHaveAttribute("type", "text");
      expect([field.value, line().textContent, sent()]).toEqual([shown, problem, next === null ? "" : String(next)]);
      client.unmount();
    });

    it("number-input/keeps-early-number: focus stays, and people who are still typing see no error yet", async () => {
      const app = () => form({ max: 8 });
      const root = await served(app);
      native().focus();
      await fireEvent.update(native(), "12");
      const client = await hydrate(root, app);
      expect(input()).toHaveFocus();
      expect(line()).toBeEmptyDOMElement();
      await fireEvent.blur(input());
      expect(line()).toHaveTextContent("Enter 8 or less");
      client.unmount();
    });

    it("number-input/keeps-early-number: an untouched field says nothing", async () => {
      const changes = vi.fn();
      const app = () => form({ modelValue: 3, "onUpdate:modelValue": changes });
      const client = await hydrate(await served(app), app);
      expect(changes).not.toHaveBeenCalled();
      expect(input()).toHaveValue("3");
      client.unmount();
    });
  });

  describe("value", () => {
    it("number-input/empty-not-zero: empty is null, and 0 is a number, in the value and in the form", async () => {
      const { user, value } = await setup({ min: 0 });
      expect([value.value, sent()]).toEqual([null, ""]);
      await enter(user, "0");
      expect([value.value, input().value, sent()]).toEqual([0, "0", "0"]);
      await enter(user, "");
      expect([value.value, input().value, sent()]).toEqual([null, "", ""]);
    });

    it("number-input/empty-not-zero: clearing a field with a min leaves it empty, with no error", async () => {
      const { user, value } = await setup({ min: 2 }, 5);
      await enter(user, "");
      expect([value.value, input().value, line().textContent]).toEqual([null, "", ""]);
    });

    it("number-input/controllable: works unbound", async () => {
      const user = userEvent.setup();
      render({ render: () => form() });
      await nextTick();
      await enter(user, "1234");
      expect([input().value, sent()]).toEqual(["1,234", "1234"]);
    });

    it("number-input/controllable: follows the page, and one past a limit stays, with its error at once", async () => {
      const { value, props, changes } = await setup({ max: 8 }, 3);
      value.value = 12;
      await nextTick();
      expect([input().value, line().textContent, sent()]).toEqual(["12", "Enter 8 or less", "12"]);
      props.max = 20;
      await nextTick();
      expect(line()).toBeEmptyDOMElement();
      props.max = 10;
      await nextTick();
      expect([input().value, line().textContent]).toEqual(["12", "Enter 10 or less"]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("number-input/controllable: a number and its limits can change together", async () => {
      const { value, props, changes } = await setup({ max: 8, step: 0.5 }, 2.5);
      Object.assign(props, { max: 100, step: 10, locale: "de-DE", decimals: 1 });
      value.value = 40;
      await nextTick();
      expect([input().value, line().textContent]).toEqual(["40,0", ""]);
      expect(changes).not.toHaveBeenCalled();
    });

    it("number-input/controllable: a limit that lets a typed number in makes it the value", async () => {
      const { user, value, props } = await setup({ max: 8 });
      await enter(user, "12");
      expect(value.value).toBeNull();
      props.max = 20;
      await nextTick();
      expect([value.value, line().textContent]).toEqual([12, ""]);
    });

    it("number-input/controllable: a step the app turns down goes back", async () => {
      const { user, value } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      await user.type(input(), "{ArrowUp}{ArrowUp}{ArrowUp}");
      await nextTick();
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it("number-input/controllable: a held button shows what the app holds, on each step", async () => {
      const { value } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500 + 75 * 4);
      expect([value.value, input().value]).toEqual([10, "10"]);
    });

    it("number-input/controllable: NaN and Infinity are an empty field", async () => {
      const { value } = await setup({}, Number.NaN);
      expect([input().value, sent()]).toEqual(["", ""]);
      value.value = Infinity;
      await nextTick();
      expect([input().value, sent()]).toEqual(["", ""]);
    });

    it("number-input/commits-once: the value follows the typing, and commit waits until people are done", async () => {
      const { user, changes, commits } = await setup();
      await user.type(input(), "12");
      expect(changes.mock.calls).toEqual([[1], [12]]);
      expect(commits).not.toHaveBeenCalled();
      await user.keyboard("{Enter}");
      await user.tab();
      expect(commits.mock.calls).toEqual([[12]]);
    });

    it("number-input/commits-once: once for a held key and for a held button", async () => {
      const { commits, value } = await setup({}, 0);
      for (let press = 0; press < 5; press += 1) {
        await fireEvent.keyDown(input(), { key: "ArrowUp", repeat: press > 0 });
      }
      expect(commits).not.toHaveBeenCalled();
      await fireEvent.keyUp(input(), { key: "ArrowUp" });
      expect(commits.mock.calls).toEqual([[5]]);
      vi.useFakeTimers();
      await hold(plus());
      await vi.advanceTimersByTimeAsync(500 + 75 * 4);
      expect(commits).toHaveBeenCalledTimes(1);
      await release(plus());
      expect(value.value).toBe(10);
      expect(commits.mock.calls).toEqual([[5], [10]]);
    });

    it("number-input/commits-once: commits the number the app holds, when it makes another one of what people typed", async () => {
      const { user, value, commits } = await setup({}, 5, (next) => (next === null ? null : Math.min(10, next)));
      await enter(user, "200");
      expect([value.value, input().value]).toEqual([10, "10"]);
      expect(commits.mock.calls).toEqual([[10]]);
    });

    it("number-input/commits-once: commits the app's own number, when it sets one while people type", async () => {
      const { user, value, commits } = await setup({}, 5);
      await user.clear(input());
      await user.type(input(), "12");
      value.value = 20;
      await user.tab();
      expect([value.value, input().value, commits.mock.calls]).toEqual([20, "20", [[20]]]);
    });

    it("number-input/commits-once: not for a change the app turned down", async () => {
      const { user, value, commits } = await setup({}, 5, (next) => Math.min(5, next ?? 0));
      await user.click(plus());
      await user.type(input(), "{ArrowUp}");
      expect([value.value, input().value]).toEqual([5, "5"]);
      expect(commits).not.toHaveBeenCalled();
    });

    it("number-input/commits-once: commits the app's limit after a step past it", async () => {
      const { user, value, commits } = await setup({}, 9, (next) => Math.min(10, next ?? 0));
      await user.type(input(), "{PageUp}");
      expect([value.value, input().value, commits.mock.calls]).toEqual([10, "10", [[10]]]);
      // One the app sets on its own isn't a change people made.
      value.value = 3;
      await user.tab();
      expect(commits).toHaveBeenCalledTimes(1);
    });

    it("number-input/commits-once: not for a number the app sets, or one that ends where it started", async () => {
      const { user, value, commits } = await setup({}, 5);
      value.value = 8;
      await nextTick();
      await enter(user, "8");
      expect(commits).not.toHaveBeenCalled();
    });
  });

  describe("forms", () => {
    it.each(["en-US", "de-DE", "fa-IR", "ar-EG", "hi-IN"])("number-input/submits-plain: sends 1234.5 in %s", async (locale) => {
      await setup({ locale, step: 0.1 }, 1234.5);
      expect(sent()).toBe("1234.5");
    });

    it("number-input/submits-plain: sends the number when Enter follows the last digit at once", async () => {
      await setup({}, 1);
      let data: unknown;
      formOf().addEventListener("submit", () => (data = sent()));
      input().value = "42";
      input().dispatchEvent(new Event("input", { bubbles: true }));
      formOf().requestSubmit();
      expect(data).toBe("42");
    });

    it("number-input/submits-plain: never sends an exponent, read-only sends, and disabled doesn't", async () => {
      const { props, value } = await setup({ step: 1e-7 }, 1e-7);
      expect(sent()).toBe("0.0000001");
      Object.assign(props, { readonly: true, step: 1 });
      value.value = 1e21;
      await nextTick();
      expect(sent()).toBe("1000000000000000000000");
      props.disabled = true;
      await nextTick();
      expect(sent()).toBeNull();
    });

    it("number-input/form-reset: brings back the first number, and clears refused text and its error", async () => {
      const { user, value, commits } = await setup({ max: 8 }, 3);
      await enter(user, "5");
      await enter(user, "12");
      commits.mockClear();
      formOf().reset();
      await afterReset();
      expect([value.value, input().value, line().textContent, sent()]).toEqual([3, "3", "", "3"]);
      expect(commits).not.toHaveBeenCalled();
      // Nor does going through the field afterwards, since nothing changed.
      await user.click(input());
      await user.tab();
      expect(commits).not.toHaveBeenCalled();
      await enter(user, "abc");
      value.value = 3;
      await nextTick();
      formOf().reset();
      await afterReset();
      expect([input().value, line().textContent, sent()]).toEqual(["3", "", "3"]);
    });

    it("number-input/form-reset: clears text that never was a number", async () => {
      const { user } = await setup();
      await enter(user, "abc");
      formOf().reset();
      await afterReset();
      expect([input().value, line().textContent]).toEqual(["", ""]);
    });

    it("number-input/form-reset: a reset the app stops changes nothing", async () => {
      const { user, value } = await setup({}, 3);
      await enter(user, "5");
      formOf().addEventListener("reset", (event) => event.preventDefault());
      formOf().reset();
      await afterReset();
      expect([value.value, input().value]).toEqual([5, "5"]);
    });

    it("number-input/native-validity: an error is the input's own, on each key, and stops the form", async () => {
      const { user, props } = await setup({ max: 8 });
      await user.type(input(), "12");
      expect(input().validationMessage).toBe("Enter 8 or less");
      expect(formOf().checkValidity()).toBe(false);
      props.readonly = true;
      await nextTick();
      expect(formOf().checkValidity()).toBe(true);
      props.readonly = false;
      await nextTick();
      await enter(user, "8");
      expect(formOf().checkValidity()).toBe(true);
    });

    it("number-input/native-validity: an empty required field stops the form with no words of ours", async () => {
      await setup({ required: true });
      expect(formOf().checkValidity()).toBe(false);
      await nextTick();
      expect(input().validity.valueMissing).toBe(true);
      expect(line()).toBeEmptyDOMElement();
    });
  });

  describe("markup", () => {
    it("number-input/works-in-field: a Field names it, describes it and marks it", async () => {
      render({
        render: () =>
          h(Field, { id: "qty", label: NAME, hint: "From 1 to 8.", error: "Sold out", required: true, size: "lg" }, () =>
            h(NumberInput, { id: "qty", name: "qty", max: 8, modelValue: 12 }),
          ),
      });
      await nextTick();
      const field = screen.getByRole("textbox", { name: NAME });
      expect(field).toHaveAccessibleDescription("From 1 to 8. Sold out Enter 8 or less");
      expect(field).toBeInvalid();
      expect(field).toBeRequired();
      expect(document.querySelector(".number-input")).toHaveAttribute("data-size", "lg");
      expect(screen.getByRole("button", { name: "Increase Quantity" })).toBeInTheDocument();
    });

    it("number-input/root-attributes: classes and attributes land on the root, and id on the input", async () => {
      await setup({ class: "mine", "data-test": "x", title: "Hi" });
      const root = document.querySelector(".number-input")!;
      expect(root).toHaveClass("mine");
      expect(root).toHaveAttribute("data-test", "x");
      expect(root).toHaveAttribute("title", "Hi");
      expect(root).not.toHaveAttribute("id");
      expect(input()).toHaveAttribute("id", "qty");
    });

    it("number-input/dev-warnings: warns about a missing name, limits, steps, decimals and values that can't work", async () => {
      const said = () => warn.mock.calls.map(([text]: Array<unknown>) => String(text)).filter((text: string) => text.startsWith("[NumberInput]"));
      const { unmount } = await setup({ min: 0, max: 5, step: 0.01, decimals: 2 }, 1);
      expect(said()).toEqual([]);
      unmount();
      render(NumberInput, { props: { id: "a", min: 5, max: 1, step: 0 } });
      render(NumberInput, { props: { id: "b", decimals: 2, modelValue: Number.NaN }, attrs: { "aria-label": "Price" } });
      expect(said()).toEqual([
        expect.stringContaining("has no name"),
        expect.stringContaining("has a min, 5, after its max, 1"),
        expect.stringContaining("can't step by 0"),
        expect.stringContaining("shows 2 decimals"),
        expect.stringContaining("can't read its value"),
      ]);
    });

    it("number-input/text-input: is a native text input with no spinbutton role", async () => {
      await setup({ min: 1, max: 8 }, 3);
      expect(input()).toHaveAttribute("type", "text");
      expect(input()).not.toHaveAttribute("role");
      expect(screen.queryByRole("spinbutton")).toBeNull();
      expect(input()).not.toHaveAttribute("aria-valuenow");
    });

    it("number-input/named: takes its label", async () => {
      await setup();
      expect(input()).toHaveAccessibleName(NAME);
    });

    it("number-input/described: the error comes after the app's own description", async () => {
      await setup({ "aria-describedby": "hint", max: 8 }, 12);
      expect(input()).toHaveAttribute("aria-describedby", "hint qty-message");
      expect(input()).toHaveAccessibleDescription("Enter 8 or less");
    });

    it("number-input/invalid-state: is there only while an error shows", async () => {
      const { user, props } = await setup({ max: 8 });
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.type(input(), "12");
      expect(input()).not.toHaveAttribute("aria-invalid");
      await user.tab();
      expect(input()).toHaveAttribute("aria-invalid", "true");
      props.disabled = true;
      await nextTick();
      expect(input()).not.toHaveAttribute("aria-invalid");
      expect(line()).toBeEmptyDOMElement();
    });

    it("number-input/not-live: the error isn't a live region", async () => {
      await setup({ max: 8 }, 12);
      expect(line()).not.toHaveAttribute("role");
      expect(line()).not.toHaveAttribute("aria-live");
    });

    it("number-input/deterministic-dom: renders the same markup, and never replaces the input", async () => {
      const { user, container, unmount } = await setup({ min: 0 }, 3);
      const first = container.innerHTML;
      const field = input();
      await user.type(field, "4{ArrowUp}");
      await user.click(plus());
      expect(input()).toBe(field);
      unmount();
      const again = await setup({ min: 0 }, 3);
      expect(again.container.innerHTML).toBe(first);
    });

    it("number-input/data-attributes: its parts have data-slot, and the root its size", async () => {
      render({ render: () => form({ size: "sm" }, { leading: () => "$", trailing: () => "USD" }) });
      await nextTick();
      const root = document.querySelector(".number-input")!;
      expect(root).toHaveAttribute("data-size", "sm");
      expect([...root.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"))).toEqual([
        "field",
        "decrease",
        "leading",
        "control",
        "trailing",
        "increase",
        "value",
        "message",
      ]);
    });

    it("read-only has no buttons, takes no steps and still sends its number", async () => {
      const { user, value } = await setup({ readonly: true }, 3);
      expect(screen.getAllByRole("button")).toHaveLength(1);
      await user.type(input(), "{ArrowUp}");
      expect([value.value, sent()]).toEqual([3, "3"]);
    });
  });
});
