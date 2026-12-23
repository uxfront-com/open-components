import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import type { ComponentPublicInstance } from "vue";
import { renderToString } from "vue/server-renderer";
import OtpInput from "./OtpInput.vue";

const NAME = "Security code";
const label = () => h("label", { for: "code" }, NAME);
/** An OTP Input with its label, and any props, attributes and listeners. */
const field = (props: Record<string, unknown> = {}) => [label(), h(OtpInput, { id: "code", name: "code", ...props })];
const renderField = (props: Record<string, unknown> = {}) => render({ render: () => field(props) });

const control = () => screen.getByRole<HTMLInputElement>("textbox", { name: NAME });
const cells = () => [...document.querySelectorAll(".otp-input > [data-slot='cell']")];

/** Puts the caret at a place in the code, or selects a part of it. */
function select(start: number, end = start) {
  control().focus();
  control().setSelectionRange(start, end);
}

// jsdom has no layout, no undo and no autofill, so the checklist checks where the characters
// sit, the browser's own editing keys and a real autofill in a browser instead.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("OtpInput", () => {
  it("otp-input/one-input: holds the whole code in one native input, whatever the number of cells", async () => {
    const { container } = renderField({ length: 8 });

    expect(container.querySelectorAll("input")).toHaveLength(1);
    expect(cells()).toHaveLength(8);
    await userEvent.type(control(), "12345678");
    expect(control()).toHaveValue("12345678");
  });

  it("otp-input/role-and-name: is a textbox, named by its label, and the only field there", () => {
    renderField({ groupSize: 3 });

    expect(control().tagName).toBe("INPUT");
    expect(screen.getAllByRole("textbox")).toEqual([control()]);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("otp-input/cells-hidden: hides every cell from assistive technologies, with the dash that's drawn in it", () => {
    renderField({ groupSize: 3 });

    expect(cells()).toHaveLength(6);
    for (const cell of cells()) {
      expect(cell).toHaveAttribute("aria-hidden", "true");
      expect(cell).toBeEmptyDOMElement();
    }
  });

  it("otp-input/one-time-code: asks for a one-time code, unless the app turns it off", async () => {
    const { rerender } = render(OtpInput, { attrs: { "aria-label": NAME } });
    expect(control()).toHaveAttribute("autocomplete", "one-time-code");

    await rerender({ autocomplete: "off" });
    expect(control()).toHaveAttribute("autocomplete", "off");
  });

  it("otp-input/fitting-keyboard: is a text input that brings up digits, or letters for a code that has them", async () => {
    const { rerender } = render(OtpInput, { attrs: { "aria-label": NAME } });
    expect(control()).toHaveAttribute("type", "text");
    expect(control()).toHaveAttribute("inputmode", "numeric");
    expect(control()).toHaveAttribute("autocapitalize", "off");
    expect(control()).toHaveAttribute("spellcheck", "false");

    await rerender({ characters: "letters-and-digits" });
    expect(control()).toHaveAttribute("type", "text");
    expect(control()).toHaveAttribute("inputmode", "text");
    expect(control()).toHaveAttribute("autocapitalize", "characters");
  });

  it("otp-input/no-maxlength: has no maxlength, which would cut a code before it's cleaned", () => {
    renderField();
    expect(control()).not.toHaveAttribute("maxlength");
  });

  it("otp-input/left-to-right: runs left to right on a right-to-left page", () => {
    render({ render: () => h("div", { dir: "rtl" }, field()) });
    expect(control()).toHaveAttribute("dir", "ltr");
  });

  describe("otp-input/allow-paste", () => {
    it("takes a pasted code, and leaves the paste to the browser", async () => {
      const onPaste = vi.fn();
      renderField({ onPaste });

      await userEvent.click(control());
      await userEvent.paste("123456");
      expect(control()).toHaveValue("123456");
      expect(onPaste.mock.calls[0]![0].defaultPrevented).toBe(false);
    });

    it("takes a code that a browser or a password manager sets all at once", async () => {
      const code = ref("");
      renderField({ "onUpdate:modelValue": (value: string) => (code.value = value) });

      await fireEvent.update(control(), "123 456");
      expect(control()).toHaveValue("123456");
      expect(code.value).toBe("123456");
    });
  });

  describe("otp-input/cleans-code", () => {
    it.each([
      ["a space", "123 456"],
      ["a dash", "123-456"],
      ["a prefix", "G-123456"],
      ["spaces around it, and a digit too many", " 1234567 "],
      ["the message it came in", "Your code is 123456."],
      ["Arabic-Indic digits", "١٢٣٤٥٦"],
      ["Devanagari digits", "१२३४५६"],
      ["full-width digits", "１２３４５６"],
    ])("takes 123456 from a paste with %s", async (_, pasted) => {
      const code = ref("");
      renderField({ "onUpdate:modelValue": (value: string) => (code.value = value) });

      await userEvent.click(control());
      await userEvent.paste(pasted);
      expect(control()).toHaveValue("123456");
      expect(code.value).toBe("123456");
    });

    it("leaves out what a code can't hold as people type, and keeps the caret and the selection", async () => {
      renderField({ value: "1234" });

      select(2);
      await userEvent.keyboard("x");
      expect(control()).toHaveValue("1234");
      expect(control().selectionStart).toBe(2);

      select(1, 3);
      await userEvent.keyboard("-");
      expect(control()).toHaveValue("1234");
      expect([control().selectionStart, control().selectionEnd]).toEqual([1, 3]);
    });

    it("keeps letters as they were typed when a code has them", async () => {
      renderField({ length: 8, characters: "letters-and-digits" });

      await userEvent.click(control());
      await userEvent.paste("wM4k-ｚ7qé!A");
      expect(control()).toHaveValue("wM4kz7qA");
    });

    it("waits for the end of a composition when there's something to clean", async () => {
      renderField();

      select(0);
      await fireEvent.compositionStart(control());
      control().value = "１２";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      expect(control()).toHaveValue("１２");
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("12");
    });
  });

  describe("otp-input/replaces-whole", () => {
    it.each([0, 1, 3])("replaces what's there with a whole pasted code, with the caret at %i", async (caret) => {
      renderField({ value: "999" });

      select(caret);
      await userEvent.paste("123-456");
      expect(control()).toHaveValue("123456");
      expect(control().selectionStart).toBe(6);
    });

    it("replaces what's there with a paste that's too long, and cuts the end", async () => {
      renderField({ value: "999" });

      select(1);
      await userEvent.paste("1234567");
      expect(control()).toHaveValue("123456");
    });

    it("replaces a typed digit with a whole code that a phone's keyboard puts in after it", async () => {
      renderField({ value: "1" });

      select(1);
      await fireEvent(control(), new InputEvent("beforeinput", { inputType: "insertText", data: "123456" }));
      control().value = "1123456";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertText", data: "123456" }));
      expect(control()).toHaveValue("123456");
    });

    it("replaces a typed digit with a whole code that a phone's keyboard composes after it", async () => {
      renderField({ value: "1" });

      select(1);
      await fireEvent.compositionStart(control());
      for (const composed of ["1", "12", "123", "1234", "12345", "123456"]) {
        control().value = `1${composed}`;
        await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      }
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("123456");
    });

    it("puts a part of a code in at the caret, and cuts what doesn't fit", async () => {
      renderField({ value: "1256" });

      select(2);
      await userEvent.paste("3-4");
      expect(control()).toHaveValue("123456");
      expect(control().selectionStart).toBe(4);

      select(0);
      await userEvent.paste("00");
      expect(control()).toHaveValue("001234");
    });
  });

  it("otp-input/cleans-code: cuts a value that's too long as it starts, and one the app sets", async () => {
    const code = ref("1234567");
    render({ render: () => field({ modelValue: code.value }) });
    expect(control()).toHaveValue("123456");

    code.value = "7654321";
    await nextTick();
    expect(control()).toHaveValue("765432");
  });

  describe("otp-input/types-over", () => {
    it("replaces the character after the caret, and moves past it", async () => {
      renderField({ value: "123456" });

      select(2);
      await userEvent.keyboard("9");
      expect(control()).toHaveValue("129456");
      expect(control().selectionStart).toBe(3);
    });

    it("replaces it in a browser that ignores a selection set in beforeinput, like Safari", async () => {
      renderField({ value: "123456" });

      select(2);
      await fireEvent(control(), new InputEvent("beforeinput", { inputType: "insertText", data: "9" }));
      control().value = "1293456";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertText", data: "9" }));
      expect(control()).toHaveValue("129456");
      expect(control().selectionStart).toBe(3);
    });

    it("does nothing past the last cell", async () => {
      renderField({ value: "123456" });

      select(6);
      await userEvent.keyboard("7");
      expect(control()).toHaveValue("123456");
    });

    it("deletes as any text field does, and the rest closes up", async () => {
      renderField({ value: "123456" });

      select(3);
      await userEvent.keyboard("{Backspace}");
      expect(control()).toHaveValue("12456");
      expect(control().selectionStart).toBe(2);
    });
  });

  describe("otp-input/complete-event", () => {
    it("fires once with the clean code as its last character goes in, after the value is updated", async () => {
      const calls: Array<string> = [];
      renderField({
        "onUpdate:modelValue": (value: string) => calls.push(`value ${value}`),
        onComplete: (code: string) => calls.push(`complete ${code}`),
      });

      await userEvent.type(control(), "1234-567");
      expect(calls.slice(-2)).toEqual(["value 123456", "complete 123456"]);
      expect(calls.filter((call) => call.startsWith("complete"))).toHaveLength(1);
    });

    it("fires again for a different code, and not for the same one", async () => {
      const onComplete = vi.fn();
      renderField({ value: "123456", onComplete });

      select(0);
      await userEvent.paste("123 456");
      expect(onComplete).not.toHaveBeenCalled();
      await userEvent.paste("654321");
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("654321");
    });

    it("never fires for a value the app sets", async () => {
      const onComplete = vi.fn();
      const code = ref("");
      render({ render: () => field({ modelValue: code.value, onComplete }) });

      code.value = "123-456";
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onComplete).not.toHaveBeenCalled();
    });

    it("fires while a phone's keyboard is still composing, once there's nothing to clean", async () => {
      const onComplete = vi.fn();
      renderField({ length: 4, characters: "letters-and-digits", onComplete });

      select(0);
      await fireEvent.compositionStart(control());
      control().value = "AB12";
      await fireEvent(control(), new InputEvent("input", { inputType: "insertCompositionText", isComposing: true }));
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("AB12");
      await fireEvent.compositionEnd(control());
      expect(control()).toHaveValue("AB12");
      expect(onComplete).toHaveBeenCalledOnce();
    });
  });

  const form = (props: Record<string, unknown>, onSubmit: (event: Event) => void) =>
    render({ render: () => h("form", { onSubmit }, [...field(props), h("button", "Continue")]) });

  it("otp-input/never-submits: doesn't submit or move focus as the last character goes in", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form({}, onSubmit);

    await userEvent.type(control(), "123456");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(control()).toHaveFocus();
  });

  it("otp-input/enter-submits: submits its form on Enter", async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form({}, onSubmit);

    await userEvent.type(control(), "123456{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("otp-input/form-control: sends the code under its name, bound or not, and leaves it out while disabled", async () => {
    const { container } = render({
      render: () =>
        h("form", [
          h(OtpInput, { "aria-label": "Bound", name: "bound", modelValue: "123456" }),
          h(OtpInput, { "aria-label": "Unbound", name: "unbound" }),
          h(OtpInput, { "aria-label": "Disabled", name: "disabled", value: "123456", disabled: true }),
        ]),
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Unbound" }), "654-321");
    const sent = Object.fromEntries(new FormData(container.querySelector("form")!));
    expect(sent).toEqual({ bound: "123456", unbound: "654321" });
  });

  it("otp-input/invalid-state: is invalid only when the app says so, with its message", async () => {
    const invalid = ref(false);
    render({
      render: () => [
        ...field({ "aria-invalid": invalid.value ? "true" : undefined, "aria-describedby": "code-error" }),
        h("p", { id: "code-error" }, "That code isn't right."),
      ],
    });

    await userEvent.type(control(), "12");
    await userEvent.tab();
    expect(control()).not.toHaveAttribute("aria-invalid");

    invalid.value = true;
    await nextTick();
    expect(control()).toBeInvalid();
    expect(control()).toHaveAccessibleDescription("That code isn't right.");
  });

  it("otp-input/keeps-code: keeps the code when an error shows", async () => {
    const invalid = ref(false);
    render({ render: () => field({ "aria-invalid": invalid.value ? "true" : undefined }) });

    await userEvent.type(control(), "123456");
    invalid.value = true;
    await nextTick();
    expect(control()).toHaveValue("123456");
  });

  it("otp-input/drawn-groups: marks the end of each group but the last, and keeps the dash out of the value", async () => {
    renderField({ length: 8, groupSize: 3 });

    expect(cells().map((cell) => cell.hasAttribute("data-group-end"))).toEqual([
      false, false, true, false, false, true, false, false,
    ]);
    await userEvent.type(control(), "12345678");
    expect(control()).toHaveValue("12345678");
  });

  it("otp-input/drawn-groups: draws no dash after a last group that's full", () => {
    renderField({ groupSize: 3 });
    expect(cells().filter((cell) => cell.hasAttribute("data-group-end"))).toEqual([cells()[2]]);
  });

  it("otp-input/control-attributes: puts attributes, listeners and refs on the input, and classes on the root", async () => {
    const onFocus = vi.fn();
    const instance = ref<ComponentPublicInstance<{ input: HTMLInputElement }>>();
    renderField({ ref: instance, class: "wide", required: true, readonly: true, "aria-describedby": "hint", onFocus });

    await userEvent.tab();
    expect(control()).toHaveFocus();
    expect(onFocus).toHaveBeenCalledOnce();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("readonly");
    expect(control()).toHaveAttribute("name", "code");
    expect(control()).toHaveAttribute("aria-describedby", "hint");
    expect(control()).not.toHaveClass("wide");
    expect(control().parentElement).toHaveClass("otp-input", "wide");
    expect(instance.value?.input).toBe(control());
  });

  describe("otp-input/controllable", () => {
    it("follows a bound value, and tells the app what goes in", async () => {
      const code = ref("12");
      render({
        render: () => field({ modelValue: code.value, "onUpdate:modelValue": (value: string) => (code.value = value) }),
      });

      await userEvent.type(control(), "3 4");
      expect(code.value).toBe("1234");
      code.value = "";
      await nextTick();
      expect(control()).toHaveValue("");
    });

    it("shows what the app makes of a value, or goes back to the one it keeps", async () => {
      const code = ref("");
      render({
        render: () => [
          ...field({
            characters: "letters-and-digits",
            modelValue: code.value,
            "onUpdate:modelValue": (value: string) => (code.value = value.toUpperCase()),
          }),
          h(OtpInput, { "aria-label": "Kept", modelValue: "12", "onUpdate:modelValue": () => {} }),
        ],
      });

      await userEvent.type(control(), "ab1");
      expect(control()).toHaveValue("AB1");
      select(0);
      await userEvent.keyboard("c");
      expect(control()).toHaveValue("CB1");
      expect(control().selectionStart).toBe(1);

      const kept = screen.getByRole("textbox", { name: "Kept" });
      await userEvent.type(kept, "3");
      expect(kept).toHaveValue("12");
    });

    it("hands the app's own input listener the clean code", async () => {
      const heard: Array<string> = [];
      renderField({ onInput: (event: Event) => heard.push((event.target as HTMLInputElement).value) });

      await userEvent.click(control());
      await userEvent.paste("123-456");
      expect(heard).toEqual(["123456"]);
    });

    it("starts from a value and keeps its own without a binding", async () => {
      renderField({ value: "12" });

      await userEvent.type(control(), "34");
      expect(control()).toHaveValue("1234");
    });
  });

  describe("otp-input/works-without-script", () => {
    const app = (props: Record<string, unknown> = {}) => createSSRApp({ render: () => h("form", field(props)) });
    /** The page as the server sent it, before any script. */
    async function served(props: Record<string, unknown> = {}) {
      const root = document.createElement("div");
      document.body.append(root);
      root.innerHTML = await renderToString(app(props));
      return root;
    }
    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("shows, takes and sends a code from the server's markup alone", async () => {
      const root = await served({ value: "12" });
      expect(control()).toHaveValue("12");

      await userEvent.clear(control());
      await userEvent.type(control(), "123 456");
      expect(new FormData(root.querySelector("form")!).get("code")).toBe("123 456");
    });

    it("keeps a code that people put in before the script loaded, cleans it and updates the value", async () => {
      const root = await served();
      await userEvent.type(control(), "123 456");

      const onComplete = vi.fn();
      const onUpdate = vi.fn();
      const client = app({ onComplete, "onUpdate:modelValue": onUpdate });
      client.mount(root);
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("123456");
      // The browser may have put it back as people went back, so it could be a code they've used.
      expect(onComplete).not.toHaveBeenCalled();

      select(0);
      await userEvent.keyboard("6");
      expect(onComplete).toHaveBeenCalledExactlyOnceWith("623456");
      client.unmount();
    });

    it("tells the app nothing when it starts from the app's own value", async () => {
      const root = await served({ modelValue: "123456" });

      const onComplete = vi.fn();
      const onUpdate = vi.fn();
      const client = app({ modelValue: "123456", onComplete, "onUpdate:modelValue": onUpdate });
      client.mount(root);
      await nextTick();
      expect(control()).toHaveValue("123456");
      expect(onUpdate).not.toHaveBeenCalled();
      expect(onComplete).not.toHaveBeenCalled();
      client.unmount();
    });
  });

  it("otp-input/deterministic-dom: renders the same markup every time, with no generated ids", () => {
    const first = render(OtpInput, { attrs: { "aria-label": NAME }, props: { groupSize: 3 } }).container.innerHTML;
    const second = render(OtpInput, { attrs: { "aria-label": NAME }, props: { groupSize: 3 } }).container.innerHTML;

    expect(second).toBe(first);
    expect(second).not.toMatch(/\s(id|for)=/);
  });

  it("otp-input/data-attributes: mirrors its length and size, and marks its parts", () => {
    const { container } = renderField({ length: 4, size: "lg" });

    const root = container.querySelector(".otp-input")!;
    expect(root).toHaveAttribute("data-length", "4");
    expect(root).toHaveAttribute("data-size", "lg");
    expect([...root.children].map((part) => part.getAttribute("data-slot"))).toEqual(["cell", "cell", "cell", "cell", "control"]);
  });

  it("otp-input/dev-warnings: warns in development about a field with no name, and only then", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    renderField();
    expect(warn).not.toHaveBeenCalled();

    const { unmount } = render(OtpInput);
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("no accessible name"), expect.any(HTMLInputElement));
    unmount();

    warn.mockClear();
    vi.stubEnv("DEV", false);
    render(OtpInput);
    expect(warn).not.toHaveBeenCalled();
  });
});
